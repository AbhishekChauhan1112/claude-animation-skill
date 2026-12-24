"""Reproduce the V2.2 jaw study from the bundled native frame PNGs."""
import csv
import sys
import zlib
from pathlib import Path

import cv2
import numpy as np
from scipy.optimize import minimize_scalar

SOURCE = Path(__file__).resolve().parents[1] / 'assets/reference_frames'
# Manually chosen centers and search radii in native pixels.
MARKS = {
    'GM9UKnZ6JFw': (485, 769, 191),
    'VS1Z_Q-Klt8': (731, 976, 164),
    'QlDPMzGmYac': (518, 764, 131),
    '7xS87iActkU': (540, 824, 125),
    'DEe0iKH4KIw': (311, 922, 169),
    'VKsamN3Fk4U': (567, 256, 371),
    'R-mWVMM-LAs': (535, 671, 175),
    'NpRAk-5VKlo': (540, 1102, 185),
    'e9NoHjAXYIY': (371, 851, 125),
}
DEPTHS = np.array([.65, .75, .85, .90])


def profile(radius):
    return 1-radius + np.sqrt(radius**2 - np.maximum(0, DEPTHS-1+radius)**2)


def fit(widths):
    def loss(radius):
        return np.sum((profile(radius)-widths)**2)
    return minimize_scalar(loss, bounds=(.5, 1), method='bounded').x


def measure(row):
    x, y, radius = MARKS[row['id']]
    image = cv2.imread(str(SOURCE / row['file']))
    if image is None or zlib.crc32(image) != int(row['bgr_crc32']):
        raise ValueError('Missing or changed reference '+row['id'])
    gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)

    def edge(dx, dy, offset=0):
        start = int(.2*radius) if offset else round(.78*radius)
        for d in range(start, int(1.24*radius)):
            if gray[y+offset+dy*d, x+dx*d] < 98:
                return d
        raise ValueError('Inspect edge '+row['id'])

    left, right, chin = edge(-1, 0), edge(1, 0), edge(0, 1)
    widths = []
    for depth in DEPTHS:
        offset = round(depth*chin)
        widths.append((edge(-1, 0, offset)+edge(1, 0, offset))/(left+right))
    return [row['id'], row['frame'], x, y, left, right, chin, *widths, fit(widths)]


if __name__ == '__main__':
    with (SOURCE/'index.csv').open() as f:
        index = {row['id']: row for row in csv.DictReader(f)}
    rows = [measure(index[k]) for k in MARKS]
    out = csv.writer(sys.stdout, lineterminator='\n')
    out.writerow('id frame cx cy left right chin w65 w75 w85 w90 fitted_radius'.split())
    out.writerows(rows)
    median = np.median([r[7:11] for r in rows], axis=0)
    print('Median widths', median, 'fit', fit(median), file=sys.stderr)
