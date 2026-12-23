# Measurement definitions

The source is the full decoded PNG raster in OpenCV BGR order. All means include titles, text and frame edges. Each CSV row has a zero-based CFR index and seconds equal to that index divided by 30.

- B, G and R are channel means. S and V are means of OpenCV 8-bit HSV channels. Gray uses COLOR_BGR2GRAY. The standard deviation uses the population denominator.
- p01 through p99 use nearest ranks from the gray histogram. lt40, lt80 and ge240 count pixels satisfying the named inequalities.
- canny_pixels counts nonzero pixels in Canny with thresholds 60 and 160. lap_var uses the variance of the signed 16-bit default Laplacian. Top, middle and bottom divide rows at integer thirds.
- mad is the mean absolute gray change from the preceding frame. changed_gt30 counts absolute differences greater than 30. Frame zero has no predecessor. CRC32 covers decoded BGR bytes.
- The sparse Lucas–Kanade tracker starts from up to 450 Shi–Tomasi corners, minimum separation 18 pixels, quality 0.01 and block size 5. It uses a 21×21 window at native resolution with no pyramid. RANSAC fits a similarity transform at a 2-pixel reprojection threshold. dx and dy give displacement of the frame center, positive right and down. Rotation is in image-coordinate radians. residual50 and residual95 are percentiles of tracking error in pixels. Empty fields denote unavailable estimates.
- Candidate peaks use within-clip median MAD as prominence and 3 frames minimum separation. These are navigation aids only. Check the entire sequence for additional changes.
- All detector choices above are analysis settings. They are excluded from style targets.

## Native inspection

Run faces.py while the PNG sequence exists, then inspect_regions.py. The first script saves bright-region candidates at their source size. Its CSV includes a blank detection row if nothing qualified on a frame. The second packs selected candidates into numbered panels at 1:1 scale. It suppresses many caption glyphs and small regions. Pale objects, letters and equipment can pass the detector. Occluded, dark and small faces can fail it. Use strip.py to inspect missing intervals and record unknowns explicitly. Treat the detector as an index, never a verified event classifier.

## Additional feature table

combined.py runs both measurement kernels on each full raster. Six bands are equal-height mean gray strips. thin_dark_px counts pixels lost by a 5×5 morphological opening of gray ≤48. lower_horizontal counts lower-third pixels where the larger absolute Sobel derivative is at least 96 and the y derivative dominates. lower_vertical includes ties. They quantify visible surface detail, including any captions and foreground objects.

For each frame the script searches connected white regions with every BGR channel at least 184, finds paired dark components at gray ≤86 and saves the best region when available. x,y refer to the source. Mouth coordinates are local to the selected region. See combined.py for all rejection rules. No subject identity persists between frames. events.py indexes peaks in image change, absolute light change and residual motion using each video's 90th percentile as prominence. It also indexes region entries, switches and changes in relative component sizes. native.png is a native pixel excerpt per event. crops and change files retain the larger context. Individual change files have two adjacent 176×176 patches. The older candidates.csv uses the independent median rule above.

No event tag establishes a cut, expression, subject movement or lighting cause. Edge counts cannot identify lens aperture or mesh dimensions. When a match is absent, keep the fields empty.
