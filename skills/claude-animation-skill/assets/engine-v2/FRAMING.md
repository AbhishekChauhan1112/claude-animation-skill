# V2.3 • Slim figures and visible settings

![Matched Harbor frames, V2.2 above V2.3](framing.jpg)

From left to right the columns show a standing portrait, two people at the quay, the drilling action and a concealed observer. Each pair uses the same scene input and frame number. The preview combines reduced copies of native 1080 × 1920 renders. No sharpening was applied.

## Reference observations

The Raised Hands project reported a median projected head width of 21.55% and a 90th percentile of 26.24% across 1,489 positive readings. See WORKFLOW.md for the example shots. The following original reference frames also show how the artists vary the visible leg length, coat width and room for props. Inspect the guard in _L3b4FICowI at 188, the red hat in QlDPMzGmYac at 0, the bowler in 7xS87iActkU at 414, the yellow coat in DEe0iKH4KIw at 274, the vest in R-mWVMM-LAs at 844 and the green shirt in e9NoHjAXYIY at 215. These are selected visual examples. No exact skeleton or lens values can be recovered from them.

## Engine settings chosen for this release

The head retains the V2.2 contour at uniform scale 0.53. The coat scales by (0.49, 0.98, 0.68). Its center is 1.52 units above the standing origin and 1.01 for seated work. Shoulder and hip half spacing are 0.173 and 0.112. Resting ankle half spacing is 0.156. Keep hands on the tool, account for actor scale when planting a foot and check the belt at native size.

The camera moves back along its viewing axis by a fixed distance per shot. The closest point along the interpolated eye-to-aim vector determines the offset. Minimum distances are 4.18 at the bank, 4.42 on the boat and 3.05 for its smile. Elsewhere wide shots use 5.00 and portraits 4.85. Inserts retain their authored path. Check the full motion for unwanted cropping or obstructions.

## Matched checks

Each entry is a percentage of frame width rounded to two decimals. The probe divides nominal shell diameter times actor scale by horizontal frustum width at shell-center depth. Values are maxima across the cast for each frame. Hair, hats, limbs, tilt, occlusion and perspective across the shell can change the visible silhouette.

| Frame | Head V2.2 | Head V2.3 | Coat V2.2 | Coat V2.3 |
| --- | ---: | ---: | ---: | ---: |
| Portrait 476 | 70.71 | 24.68 | 56.06 | 18.50 |
| Quay 225 | 45.63 | 23.74 | 36.64 | 17.75 |
| Boat 0 | 50.32 | 23.82 | 39.86 | 17.71 |
| Smile 449 | 86.43 | 43.95 | 68.45 | 32.40 |

Frames 0–469 use ferryman.json. The extra portrait starts at 470 with the woman alone on the quay, idle and focused, with a static portrait camera [0,1.72,3.21,0,1.37,0]. The bank example in the grid is frame 310.

In physics.csv, headWidth and coatWidth are fractions. pullback is in scene units. reviewFraming flags non-inserts above 0.2624 head width for visual review. For example, frame 449 deliberately moves in to show the captain’s smile. Keep such exceptions motivated and documented. Check unflagged shots too. Make sure the viewer can see the story object, hands, setting and shoes in full-body views. Check that reeds or other foreground objects do not hide a critical expression. Reblock or move the camera back when they do.

This is a framing regression study on selected frames in both packs. It does not certify a complete film.

![District walking and workshop checks, V2.2 above V2.3](framing-district.jpg)
