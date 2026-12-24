# V2.2 face contour

![Matched V2 and V2.2 close-ups](face-comparison.png)

The original painted ellipse had horizontal and vertical radii of 183 and 184 drawing units. The new face uses the same bounds with a rounded rectangle whose corner radii are 90% of those half-axes. This gives a slightly flatter chin and more width through the lower cheeks. The value describes the corner geometry. Head scale, framing, eye and mouth coordinates, beard and body proportions remain unchanged. Both Harbor and District use the same protected [face module](src/face.mjs) for the mask and surface curvature.

## Evidence

I inspected the indexed still from each of 20 films and chose nine readable jawlines. [Scanlines](jaw-scan.jpg) follow [CSV](jaw.csv) order across each row. From the repo root, run `python skills/claude-animation-skill/scripts/measure_jaw.py` to reproduce the measurements. The script verifies each selected frame checksum, then uses manually marked centers and search radii. The first grayscale pixel below 98 within the search band locates each inner cheek edge and the chin. The script divides widths at four depths by the width at the marked cheek line.

| Depth toward chin | Median observed width | Ellipse | V2.2 model |
|---|---:|---:|---:|
| 65% | 80.00% | 75.99% | 81.24% |
| 75% | 72.00% | 66.14% | 72.25% |
| 85% | 59.60% | 52.68% | 59.75% |
| 90% | 50.77% | 43.59% | 51.23% |

Least squares on the median profile gives 0.90735. V2.2 uses 0.90 as an authored setting. Individual fits vary from about 0.87 to 1.00. Pose, hair, ink thickness and the manually chosen center affect the estimates. This is a small visible-jaw study, not a universal percentage or a reconstruction of the original rigs.

## Visual checks

Two matched views per style were rendered at 1080 × 1920, with the same pose and camera in both versions. The [blink comparison](face-blinks.png) checks expression placement. The illustrations are enlarged face studies in a portrait shot. Use the separate slim staging guidance for story shots. The captain's beard masks much of the change. Compare a clean-shaven face when checking the jaw. Preserve the common origin and inspect the headwear and collar transitions during motion. Custom project rigs such as Raised Hands need their own explicit integration.
