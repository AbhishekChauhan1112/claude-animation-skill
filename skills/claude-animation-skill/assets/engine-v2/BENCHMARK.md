# Ferryman V2 test

The test holds the original recipe1 script, voice WAV, foley WAV, captions, cuts and mixed soundtrack constant. Script SHA-256 is dff33d165a3c2d56c47e1d2f7f5e4fb7d30b8055430f7e2c7d63358ad78ca1e6. The encoded audio SHA-256 is 339b9a4a93cd6be1b71dcb293214ee5aa2cf2b6f7219b84a7f3cdefc35132e0d on both clips. The scene file is ferryman.json. The source audio and script are local project inputs and are excluded from the skill.

Two 12-frame staging tests preceded one complete 470-frame render. Frames 0–469 at 30 fps cover six shots. The checker found zero missing frames and zero consecutive duplicates. The reference comparison used 9,400 forward pairs across 20 videos and 38,110 reverse matches. These are feature comparisons. They cannot establish equivalent characters or storytelling. Review covered frame and event sheets, reference anchors, selected details and soundtrack playback. Native event sign-off and the three production passes remain separate.

| Median metric | Recipe1 | V2 | Reference |
|---|---:|---:|---:|
| Grayscale brightness | 109.21 | 95.60 | 107.96 |
| Grayscale standard deviation | 47.89 | 55.27 | 53.67 |
| HSV saturation | 151.54 | 142.73 | 119.90 |
| HSV value | 161.67 | 146.15 | 146.54 |
| Laplacian variance | 441.05 | 429.93 | 668.39 |
| Frame difference | 8.09 | 5.12 | 9.92 |
| Estimated image scale | 1.003876 | 1.000712 | 1.000469 |

Estimated scale exceeded the reference 90th percentile on 146 of 469 transitions before and 13 after. This includes object motion. Contrast and median saturation moved closer to the reference, though high saturation excursions rose from 63 to 86 frames. The night sequence is darker. Overall motion and edge variation fell further below reference medians. Test secondary movement and local material variation in the next calibration. Avoid sharpening or indiscriminate camera movement.

## Shot observations

- 0–101. The hat, moustache and working grip read as a single silhouette. Rotation can hide the rear glove.
- 102–187. The insert shows the auger and wood shavings beside the seat. Check caption overlap against the tip.
- 188–257. Villagers react and blink. Their silhouettes crowd each other during the close framing.
- 258–346. Reeds partially hide the boy. The change to blue night separates the observer from the warm village shot.
- 347–414. The working end enters the deck, then spray appears. The rings and droplets read as stylized graphics.
- 415–469. The expression changes from concentration to a closed-eye grin. Preserve the pause before the payoff.

The narration sounds slightly muffled on the opening ferryman. The matched test preserves this audio. Do not substitute a new take in a controlled comparison.
