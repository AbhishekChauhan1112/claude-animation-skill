# The Wheelbarrows | Depth and line study

The revised film keeps the recording and 615-frame edit. The comparison starts with the prior unsharpened render, pass 10. Mastering copies the video and processes only the audio. The table measurements use the decoded film at 1080 × 1920. No sharpening or edge enhancement filter was applied.

## Thin outlines

The reference clips show **selective dark contours** on props and constructed surfaces. The pedestal trim in `ZDy3xXA2iHk` at frame 291 has a two-pixel dark core at column 523. The shelf divider in `DEe0iKH4KIw` at frame 274 spans three pixels on row 723. The diagonal ship structure in `Mz72MuPgnGY` at frame 0 spans seven pixels on row 1098. The cap in `_L3b4FICowI` at frame 188 spans 21 pixels at column 625. Hazy tree crowns in `QlDPMzGmYac` and the distant roofs in `VS1Z_Q-Klt8` show much less distinct edges.

[Native scan examples](Outline-evidence.png) and [RGB samples](Line-profiles.csv) show the evidence. These are contiguous runs with OpenCV grayscale below 64, along a single column or row. Their widths depend on viewing angle, projection, antialiasing and compression. They cannot establish a single original stroke setting or identify a shader.

## What changed

- **Actors** — The head and torso now use independent curved meshes, with animated relief, recalculated normals and directional bands of light. Shoulder grips and leg roots follow the pose. The character art remains drawn on the surfaces. Side and rear views would require additional modeling.
- **Focus** — The camera depth buffer drives a variable disk blur. Samples closer to camera than the background tap are suppressed at silhouettes. Focus moves from the tool toward the inspector before the reaction. Wide views preserve more of the location.
- **Line work and materials** — The renderer finds discontinuities in geometry depth, places a narrow dark line on the near surface and reduces its strength out of focus. The cart has worn enamel, small rim chips, tread blocks, handle collars and a contrasting hub. The sand, sieve and magnet retain their own material responses.
- **Camera** — The opening move holds on the guard. The checkpoint opens wider, the walk tracks across the road, the insert lingers on the wheel, and the pour drops faster toward the landing. The shop reaction and final push hold the faces in frame.

The physical values in the editable project are calibration choices. The sources do not uniquely determine the real lens, lighting, mesh dimensions or material roughness.

## Why pass 12 was selected

Pass 11 added curved surfaces and selective focus. The upper part of the frame lost too much texture, particularly around the gauges and loading bay. Pass 12 reduced blur outside the reaction shots, added relief to the hat brims, moustache, belt and spectacle lenses, and gave the road a finer aggregate texture. The wheel starts moving through the frame sooner, the boss enters with more lateral travel and the closing camera move settles before the last frame.

The new short-run count is closer to the references, but the center and sides still have lower local contrast. The ratio between those regions now exceeds the pooled window median. Patch travel is closer at the median, while the median of the frame-level 90th percentiles moved farther away. The pour and worker tracking shot have lower median travel than their selected reference footage. Those shots follow different objects, so trying to match travel alone would not guarantee matching composition.

## Measured comparisons

### Contour scans and spatial detail

| Measure | Pass 10 | Pass 11 | Pass 12 | Reference |
|---|---:|---:|---:|---:|
| Dark runs of 1–3 px | 206.00 | 554.00 | 1,258.00 | 1,707.00 |
| Dark runs of 4–7 px | 454.00 | 378.00 | 543.00 | 801.00 |
| Dark runs of 8–18 px | 815.00 | 733.00 | 961.00 | 769.50 |
| Center Laplacian variance | 415.35 | 518.41 | 620.40 | 993.52 |
| Side Laplacian variance | 380.19 | 290.91 | 351.68 | 737.96 |
| Center to sides ratio | 0.98 | 1.37 | 1.55 | 1.37 |

Medians over each version and the 12,300 continuous-window frames. Both scan directions are counted. The automatic detector requires adjacent gray values of at least 96 on both sides. Seams, lettering and cast shadows can also qualify. The center uses columns 270–809 and rows 480–1279. The sides use the other columns at those rows. This ratio describes spatial contrast distribution. It does not measure optical depth of field directly.

### Action comparisons

| Measure | Pass 10 | Pass 11 | Pass 12 | Reference |
|---|---:|---:|---:|---:|
| Transitions with usable tracks | 595.00 | 595.00 | 595.00 | 591.00 |
| Median travel, px | 4.00 | 3.61 | 4.12 | 4.47 |
| P90 travel, px | 10.29 | 11.86 | 12.86 | 8.37 |
| Active pixels, % | 12.76 | 10.59 | 12.77 | 12.02 |

These are medians from the 20 action segments in the side-by-side movie. Travel is the displacement of 48 × 48 image patches on a 120-pixel grid, searched within 80 pixels. Weak and ambiguous matches stay blank, as do segment starts. Both subject and camera motion affect those values. Active pixels change by at least 20 grayscale levels.

### All reference frames

| Measure | Pass 10 | Pass 11 | Pass 12 | Reference |
|---|---:|---:|---:|---:|
| Mean gray | 102.24 | 101.44 | 104.88 | 107.96 |
| Saturation | 127.06 | 126.67 | 127.27 | 119.90 |
| Interframe gray change | 9.08 | 8.28 | 10.25 | 9.92 |
| Tracked image shift, px | 1.68 | 1.13 | 1.41 | 0.78 |
| Absolute scale change, % | 0.19 | 0.26 | 0.27 | 0.14 |
| Middle third Laplacian variance | 371.04 | 414.55 | 524.07 | 1,006.29 |

The reference column here pools all 38,110 frames. Motion uses valid transitions, including cuts. Global motion comes from an affine fit to tracked features. Laplacian variance includes texture, captions and compression. A high value alone is not evidence of quality.

## Action alignment and camera differences

| Film frames | Clip and source start | Beat | Prior travel | New travel | Reference travel |
|---|---|---|---:|---:|---:|
| 0–24 | `_L3b4FICowI` 188 | guard | 6.06 | 6.46 | 4.47 |
| 25–47 | `GM9UKnZ6JFw` 755 | close look | 3.58 | 3.08 | 4.87 |
| 48–72 | `VS1Z_Q-Klt8` 414 | scale | 5.15 | 5.79 | 14.04 |
| 73–98 | `7dGWuCeZ8Ic` 378 | checkpoint | 2.83 | 3.16 | 5.00 |
| 99–126 | `QlDPMzGmYac` 0 | worker | 5.83 | 5.50 | 7.00 |
| 127–149 | `7xS87iActkU` 414 | inspection | 5.96 | 4.56 | 25.91 |
| 150–173 | `fRiuArwaa5E` 405 | wheel | 1.00 | 6.71 | 4.47 |
| 174–196 | `lnYLIWP2l-I` 1476 | material | 13.98 | 11.67 | 12.91 |
| 197–225 | `hdhggSABEws` 506 | handled device | 8.40 | 8.42 | 4.12 |
| 226–249 | `DEe0iKH4KIw` 274 | held object | 1.00 | 1.21 | 0.00 |
| 250–283 | `VKsamN3Fk4U` 80 | reaction | 2.00 | 4.00 | 3.00 |
| 284–319 | `R-mWVMM-LAs` 844 | pointing down | 2.24 | 1.71 | 0.00 |
| 320–352 | `ZDy3xXA2iHk` 291 | colored object | 5.00 | 5.19 | 7.72 |
| 353–382 | `NpRAk-5VKlo` 817 | reaction close | 3.61 | 2.83 | 2.83 |
| 383–415 | `uvpU0esVoKc` 525 | two figures | 3.61 | 2.24 | 0.00 |
| 416–461 | `Mz72MuPgnGY` 0 | pour | 10.20 | 16.29 | 28.23 |
| 462–499 | `HxqtHI62otM` 670 | entrance | 5.39 | 7.14 | 9.85 |
| 500–556 | `e9NoHjAXYIY` 215 | gesture | 3.04 | 5.10 | 6.16 |
| 557–584 | `cNRBsCDpFzY` 347 | light and timber | 2.00 | 1.21 | 1.00 |
| 585–614 | `t3OXkhlI6NQ` 2250 | final look | 9.06 | 7.94 | 5.10 |

## Review files and limitations

- [Before and after](Before-and-after.jpg) shows six examples. [Native details](Native-details.png) compares full-resolution crops. Each crop uses identical screen coordinates across versions, so framing changes can move the subject.
- Each archived all20.csv.gz under history/pass10 through history/pass12 holds 615 × 20 comparisons. A continuous window starts at the action anchor minus the corresponding film index, clamped to the first and last legal starts. The new contour and regional comparisons for those same pairs are in **detail.csv.gz**. All 12,300 window frames were decoded sequentially per source and their CRCs checked against the original frame tables.
- **full-timeline.csv.gz** compares all 38,110 previously measured source frames to film positions. Source frame i of N maps to floor((i + 0.5) × 615 / N). Motion was measured before alignment. This correspondence tracks relative progress, not object identity. [Frame-check.csv](Frame-check.csv) flags the film against the middle half of the 20 simultaneous window values.
- Visual review used action grids and selected native crops. Full-window and full-timeline comparisons were numerical. These checks cannot certify visual identity across shots with different staging.
