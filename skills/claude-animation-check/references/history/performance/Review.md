# The Wheelbarrows | Animation review

The film runs for 615 frames at 30 fps. The four revisions use the existing narration and cut points. Pass 6 is the previous raw render. Passes 7, 8, 9 and 10 are the new revisions. No sharpening was applied to the footage used here. The delivered film copies the pass 10 video stream and masters only the audio. The render check read every decoded frame and matched its CRC to the measured table.

## Why each revision changed

- **7** introduced the inspection bay and separate reaction poses. The moving camera competed with the acting. Patch motion more than doubled against the action comparison.
- **8** shortened the sweeps and added the loading bay, cart plates and timber shed. Median travel aligned closely, but the early wheel move and closing push still outran their individual clips.
- **9** staggered the hands, shifted the wheel move later, opened up the walk and replaced the shed sign with a lamp. The boss now speaks with a downturned mouth. The sky and distant trees were too pale and repetitive.
- **10** replaced the clustered spheres with branching, leafy trees at several depths, repainted the sky, added recessed window strips and adjusted surface colors and light. The final measures below show both gains and remaining gaps.

## What changed on screen

| Film frames | Direction and remaining visual differences |
|---|---|
| 0–47 | The guard studies the worker before raising his arm. His hat turns with the head, his eyes move first and his keys swing. The open gate has less directional light than the warm interior in the opening comparison. |
| 48–98 | The gate lifts, the guard lowers his hand and the worker shifts weight. The two-shot keeps the cart in view. The factory sign and metalwork still compete with the figures. |
| 99–149 | The worker glances back mid-stride. Staggered hand positions and rotating boots clarify the push. A low wall, layers of drawn foliage, poles and distant roofs separate the road from the checkpoint. |
| 150–196 | The lens holds on the wheel before rising to the sand. The hub, fasteners, worn rim and plate give the cart a recurring identity. |
| 197–249 | The guard leans with the sieve. The move settles early to let the mesh and falling grains carry the action. |
| 250–283 | First recoil. The guard throws up his hands, glances sideways and recovers. The dial wall remains more legible than the defocused classroom in the comparison. |
| 284–352 | The hands carry the magnet across the sand. The camera waits before following. The wider frame makes the tool path easier to see. |
| 353–382 | The second recoil settles into a squint. The camera eases back to leave room for the hands. |
| 383–415 | The guard points down and opens his mouth. The worker bends into the lift and clenches his teeth. |
| 416–461 | A downward track follows the sand to a grain-textured pile. The pour comparison keeps the cook visible longer. This insert crops most of the worker. |
| 462–499 | The boss runs toward the lens under the bay lamps. The legs cycle, arms counter-swing and the torso drops into the stop. The window strips and shutter have less depth than the reference corridor. |
| 500–556 | The boss points, stresses “sand” and opens his hands for the question. The mouth uses a downward curve, timed closures and the existing voice envelope. |
| 557–614 | The matching plates pay off the wheel insert. Timber, a hanging lamp and carts at different depths replace the repeated industrial wall. The worker looks across the room, gestures and winks. |

The figures use drawn animation on transparent planes with three-dimensional tools and grip geometry. The artwork can turn within its drawing but does not provide a volumetric profile. The background and character lighting remain more separate than in the strongest reference shots. Material, lens and pose settings are prototype choices. The MP4s cannot determine the original scene parameters uniquely.

## Native frame measurements

Medians over all film or reference frames with valid measurements, including cuts. The reference column pools 38,110 frames. Gray and saturation use OpenCV's 0–255 scales. Center detail is Laplacian variance in the middle third. Higher variance can also come from compression and text.

| Measure | Raw 6 | 7 | 8 | 9 | 10 | References |
|---|---:|---:|---:|---:|---:|---:|
| Mean gray | 102.72 | 104.79 | 106.78 | 111.73 | 102.24 | 107.96 |
| Gray SD | 50.80 | 53.06 | 51.25 | 50.84 | 49.84 | 53.67 |
| Saturation | 114.98 | 114.53 | 105.71 | 101.18 | 127.06 | 119.90 |
| Lower third gray | 97.23 | 97.45 | 101.28 | 93.88 | 85.91 | 91.67 |
| Interframe gray change | 8.42 | 16.00 | 9.84 | 8.91 | 9.08 | 9.92 |
| Affine shift, px | 1.37 | 2.83 | 2.06 | 1.60 | 1.68 | 0.78 |
| Absolute scale change, % | 0.25 | 0.32 | 0.17 | 0.21 | 0.19 | 0.14 |
| Residual p95, px | 10.69 | 28.41 | 16.51 | 15.96 | 15.18 | 12.07 |
| Center detail | 310.17 | 328.86 | 350.89 | 371.77 | 371.04 | 1,006.29 |
| Overall Laplacian variance | 269.64 | 282.34 | 317.70 | 304.44 | 294.12 | 668.39 |
| Edge pixels | 82,165.00 | 95,290.00 | 103,984.00 | 102,412.00 | 102,911.00 | 85,848.50 |

## Local motion and detail

These medians use only the action-aligned sequences from the side-by-side movie. Each frame uses a grid of 48 × 48 patches on a 120 px stride. The search allows up to 80 px in each direction. Low-contrast, boundary and ambiguous matches are excluded. The grid avoids the row centered at 1320 px. Some captions may still contribute. The 20 segment starts have no preceding pair. Missing reliable tracks stay blank. Patch travel and affine motion combine subject and camera movement.

| Measure | Raw 6 | 7 | 8 | 9 | 10 | Action clips |
|---|---:|---:|---:|---:|---:|---:|
| Frames with travel estimates | 595.00 | 595.00 | 595.00 | 595.00 | 595.00 | 591.00 |
| Median patch travel, px | 4.18 | 10.02 | 4.47 | 4.12 | 4.00 | 4.47 |
| P90 travel, px | 9.76 | 19.65 | 9.60 | 10.05 | 10.29 | 8.37 |
| Pixels changing by at least 20, % | 12.02 | 21.62 | 12.61 | 12.09 | 12.76 | 12.02 |
| Center edge pixels | 35,496.00 | 42,326.00 | 40,885.00 | 38,193.00 | 42,089.00 | 45,630.00 |
| Strong center responses, % | 1.95 | 1.97 | 2.05 | 2.15 | 2.35 | 5.41 |
| Low contrast top tiles, % | 26.62 | 21.76 | 18.29 | 19.68 | 19.68 | 52.08 |

## Action-by-action motion

Each row reports the median patch travel in pixels per frame. The clips pair related subjects or actions across different stories. Disagreement is a prompt for visual review. Matching each individual number would sometimes require changing the action.

| Frames | Source | First source frame | Pass 8 | Pass 9 | Pass 10 | Source travel |
|---|---|---:|---:|---:|---:|---:|
| 0–24 | `_L3b4FICowI` | 188 | 5.72 | 6.18 | 6.06 | 4.47 |
| 25–47 | `GM9UKnZ6JFw` | 755 | 3.58 | 3.58 | 3.58 | 4.87 |
| 48–72 | `VS1Z_Q-Klt8` | 414 | 3.16 | 4.24 | 5.15 | 14.04 |
| 73–98 | `7dGWuCeZ8Ic` | 378 | 1.41 | 2.24 | 2.83 | 5.00 |
| 99–126 | `QlDPMzGmYac` | 0 | 3.61 | 4.56 | 5.83 | 7.00 |
| 127–149 | `7xS87iActkU` | 414 | 5.05 | 5.69 | 5.96 | 25.91 |
| 150–173 | `fRiuArwaa5E` | 405 | 22.23 | 1.00 | 1.00 | 4.47 |
| 174–196 | `lnYLIWP2l-I` | 1476 | 3.25 | 13.69 | 13.98 | 12.91 |
| 197–225 | `hdhggSABEws` | 506 | 5.66 | 8.15 | 8.40 | 4.12 |
| 226–249 | `DEe0iKH4KIw` | 274 | 5.39 | 1.00 | 1.00 | 0.00 |
| 250–283 | `VKsamN3Fk4U` | 80 | 1.41 | 2.00 | 2.00 | 3.00 |
| 284–319 | `R-mWVMM-LAs` | 844 | 5.05 | 2.24 | 2.24 | 0.00 |
| 320–352 | `ZDy3xXA2iHk` | 291 | 3.16 | 4.90 | 5.00 | 7.72 |
| 353–382 | `NpRAk-5VKlo` | 817 | 5.39 | 3.61 | 3.61 | 2.83 |
| 383–415 | `uvpU0esVoKc` | 525 | 4.41 | 3.61 | 3.61 | 0.00 |
| 416–461 | `Mz72MuPgnGY` | 0 | 10.20 | 9.35 | 10.20 | 28.23 |
| 462–499 | `HxqtHI62otM` | 670 | 7.28 | 6.40 | 5.39 | 9.85 |
| 500–556 | `e9NoHjAXYIY` | 215 | 6.56 | 5.61 | 3.04 | 6.16 |
| 557–584 | `cNRBsCDpFzY` | 347 | 3.61 | 2.00 | 2.00 | 1.00 |
| 585–614 | `t3OXkhlI6NQ` | 2250 | 12.08 | 9.06 | 9.06 | 5.10 |

## How to inspect the comparisons

- **Side-by-side.mp4** shows 615 frames with an action reference on the left and the new film on the right. Each source contributes one continuous segment. The audit contains numbered grids and six lossless decoded pairs.
- **Frame-review.html** shows all 20 sources together for each of the 615 film frames. Click a tile to select the comparison and use the arrows to step. Keep the Sheets folder beside the HTML file. Display thumbnails are 108 × 192. The measurements use full-resolution frames.
- **all20.csv** contains 12,300 comparisons per version. Each source contributes a continuous window. Start at the action anchor minus its film index, clamped to the legal range. Window alignment can differ from action alignment near source boundaries. Window frame zero has no motion delta. Percentiles use the complete source distribution.
- **full-timeline.csv** covers every one of the 38,110 reference frames from the existing verified measurements. Frame i of an N-frame source maps to floor((i + 0.5) × 615 / N). This compares relative story position. There is no resampling of the original per-frame measurements. Motion is measured in each native 30 fps sequence before pairing. Delta equals film minus source. This mapping makes no claim that corresponding subjects occupy the same pixels.
- **Frame-check.csv** flags values outside the middle half of the 20 simultaneous window observations. These are descriptive ranges. The 20 references themselves differ in content, framing and light. The flags are not pass or fail grades.
- **Distribution.csv**, **Shots.csv** and **Patches.csv** provide the unrounded statistics. Stops in CSV files are exclusive. The audit includes the analysis code as a record of the methods, with paths relative to the original workspace.

Visual review used the action-aligned grids and selected native crops. The all-source window and full-timeline comparisons are numerical. They do not represent a manual sign-off on every source pairing.
