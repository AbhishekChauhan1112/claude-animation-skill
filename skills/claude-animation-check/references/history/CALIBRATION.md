# The Wheelbarrows · Rebuild review

The opening now shows a guard lifting the barrier as the narrator accuses him of helping a thief. Three weekday tests remove the sand as an explanation. At frame 557 the final noun coincides with a cut to the worker’s shed. Five empty carts establish what happened to the missing equipment.

## What the measurements say

These are medians across frames. The source column pools 38,110 measurements. The original has 570 frames and the three fresh versions have 615 each. These columns compare distributions. The after-edit timeline differs from the original. Full-precision results are in Pass-comparison.csv.

|Frame statistic|20 sources|Original|Rebuild 1|Rebuild 2|Rebuild 3 raw|Delivered|
|---|---:|---:|---:|---:|---:|---:|
|Mean gray|107.96|135.32|79.45|100.88|102.72|102.63|
|HSV saturation|119.90|69.97|124.04|113.12|114.98|115.55|
|Gray standard deviation|53.67|54.90|52.00|50.50|50.80|51.57|
|Bottom gray|91.67|137.60|65.78|97.69|97.23|97.14|
|Middle detail variance|1,006.29|318.74|219.10|258.63|310.17|720.00|
|Full detail variance|668.39|345.83|192.55|245.64|269.64|621.66|
|Edge pixels|85,848.50|107,917.00|60,515.00|75,757.00|82,165.00|89,972.00|
|Change from previous frame|9.92|7.39|7.02|7.98|8.42|9.24|
|Residual motion P95|12.07|12.46|13.17|11.17|10.69|10.79|

## What changed between passes

1. Rebuild 1, stored as pass4, replaced the opening narration, lengthened the legs, reduced the worker’s head, added denim stitching, put the poles near the load, rebuilt the sieve and hollowed the cart. Inspection caught the barrier crossing the guard at 36–42 and the booth covering the cargo at 184. The yard was too dark.
2. Rebuild 2, stored as pass5, relocated both obstructions, adjusted fill and the road material, added rim lines and fasteners and widened the framing. The final line gained “all”. Native crops at 135 and 321 exposed arm ends below the sleeve marks. The boss's glasses crowded his eyebrows.
3. Rebuild 3, stored as pass6, ties the arm ends to the transforms used for the sleeves. The card silhouettes cast shadows, the sand has a seeded surface, the eyes track across the magnet test and the boss has a smaller eye inside each lens. The worker glances, raises a hand and winks as the camera returns toward him. The two shed lights provide a warm counterpoint to the cool wall. A fixed 3 × 3 luma sharpening pass at 0.85 follows the Remotion render. The raw and finished metrics are reported separately because sharpening can raise the edge statistic without adding drawn information.

## Independent check

The 20 calibration windows provide one comparison for each output frame. They illustrate different stories and are matched by function. The separate check shifts each source interval by half its film length, wraps at the last valid start and advances past overlaps with the original or new comparison windows. It uses the same 20 videos, with different frames. The independent comparison is numerical. It measures generalization to different scenes and cannot establish perceived similarity. In each set, excluding all 20 starts leaves 595 possible transitions.

|Delivered statistic|Mean absolute difference in selected windows|Mean absolute difference in unused windows|
|---|---:|---:|
|Mean gray|27.10|31.03|
|HSV saturation|24.79|27.04|
|Gray standard deviation|12.84|11.56|
|Bottom gray|32.08|40.89|
|Middle detail variance|737.51|848.15|
|Full detail variance|404.09|534.12|
|Edge pixels|47,796.55|39,654.35|
|Change from previous frame|7.62|8.47|
|Residual motion P95|11.51|14.61|

## How to inspect the evidence

In Calibration-evidence.zip each grid reads across, then down. Every tile has the reference on the left and the render on the right. Six grids per version cover frames 0–614. Empty positions after 614 are padding. The native pairs named check are unscaled. The frame checks compare decoded BGR CRC32s with the stored render and reference tables. The grid images are for browsing only. comparison.csv and independent.csv retain actual measurements and signed differences. The final side-by-side video is a viewing encode.

## Remaining visual limits

The yard still repeats the foundry frontage. The arms use articulated rods and round grips, with limited finger acting. The face is a painted plane, so its shading cannot reproduce changing reflected light. The contact shade is a single soft patch. The running feet have no full 3D contact solver. The sand uses timed particles and a separate shrinking shape rather than particle mass conservation. The mouth uses voice energy and rest gates, with no phoneme classifier. Frame statistics include the words on screen, motion inside each scene and compression. No claim of an exact source match or verified audience response follows from these tests.
