# Why The Wheelbarrows looks cheaper
The first place to look is frame 52. In the reference the worker’s eyes squeeze shut, his elbows rise and the tool stretches diagonally above him. Even without the caption you can tell he is exerting force. Our worker smiles at the viewer. His arms seem to start halfway down his shirt. The difference survives a perfect color correction.

The same problem returns at frame 354. A cook tips a pot and a bright stream connects its lip to the bottom of the picture. Our worker lifts a cart and a little mound appears by the axle. You have to listen to the narration to understand what moved. The biggest improvement would come from making the action legible in silence.

## 01   Character design and drawing
- Silhouette. The worker’s cap and cheeks occupy more of his height. His short straight legs leave less room for a bend, a long stride or a shift in weight. The worker, guard and boss share a similar head contour, small rounded body and frontal construction. Hats, hair and glasses carry too much of the identity.
- Contour. The reference worker has a fine light-side edge and a much heavier shadow-side edge. Our outline is close to uniform at the sampled rows. On a broad head this reads as a sticker border. Vary ink by overlap, light and load. Keep the facial marks lighter than the outside silhouette.
- Construction. Compare the builder’s cap seam, button, cloth folds, stitched bib, patch, buckles and hand wrapped around a diagonal tool with the clean gradients, simple pocket and parallel highlights on our coat. A patch following a fold explains volume. Extra speckles would not.
- Guard. The reference brim has a glint and a pin, the moustache has internal marks, and a separate mouth, ears, glove and arm gesture remain readable. Our brim and hair form a dark wedge. During suspicion, sifting and the magnet test the guard drawing has no separate mouth. His biggest acting opportunity is missing.
- Boss. The near-concentric eyes and glasses make the stare harder to direct. The pale hair and bright cheek compete, both arms lift together, and the small hands can disappear behind the head. Test a profile, an uneven shoulder line and one hand pointing toward the empty rack.
- Layering. The people are 920 × 1100 drawings on flat planes. The hands used for the cart and tools are separate 3D rods and spheres. Their ends have no sleeve transition or fingers. At 52 the shoulder ends are flat cuts and the wrist cluster reads as one black shape. Camera changes expose the join.
- Facial timing. The eye group uses fixed local offsets of 25 drawing units for the worker and 7 for the others. There is no moving gaze target for the sand, poles or boss. The same blink list is offset by four frames for the worker and minus three for the boss. A blink changes eyelid height without changing intent.
- Speech. Frames 473–548 use a seven-frame loop with a small oval on two residues and a larger toothed mouth on the rest. It runs through 495–506 between the timed words “sand!” and “Where”. The text can linger after the word ends. Close the lips in the pause, then shape the question from the audio.

## 02   Native pixel evidence
Left is always the reference. Right is the Short. Coordinates below are zero-based within each separate crop, with inclusive endpoints. Use the original PNGs at natural size. Dark runs use decoded grayscale below 70. These examples measure visible contours, including adjacent dark shading. They cannot identify the original brush setting.

- Frame 52 versus QlDPMzGmYac frame 8. Each crop is 425 × 1000. Origins are (205,525) and (10,495). At y 210 the reference face spans x 120–373, or 254 pixels. The dark sides span 120–123 and 359–373, or 4 and 15 pixels. At y 315 our face spans 78–388, or 311 pixels. Its sides span 78–87 and 378–388, or 10 and 11 pixels.
- In those same crops, the cap through chin spans y 83–342 at x 236 on the left and y 73–461 at x 235 on the right. That is 260 versus 389 pixels. Crown to visible left foot spans 799 versus 769 pixels using foot columns 167 and 120. The head takes up much more of a similarly tall figure. The hem to foot coordinate differences are 323 versus 207 pixels, with hems at y 558 and 634. These are pose-specific samples.
- Frame 0 versus 7xS87iActkU frame 414. Crop origins are (315,610) and (40,625). At y 212 the reference face spans 260 pixels with dark sides of 6 and 11 pixels. At y 270 ours spans 295 pixels with 10 on each side. The same imbalance appears in a second drawing.
- Frame 146 versus _L3b4FICowI frame 205. Crop origins are (216,470) and (150,530). Inspect the brim against the forehead, the space under the moustache and the hand silhouette. The reference can communicate authority using all three. Our guard depends on his cap emblem and tilted head.

## 03   Color, light and depth
- Across the complete corpus the median frame’s mean HSV saturation is 119.90 against our 69.97 on a 0–255 scale. Our median falls below all 20 individual medians. 440 of 570 frames fall below the pooled lower quartile. In the direct pairs the Short has lower saturation 442 times. This is a consistent palette problem.
- The paired mean area of saturated cool colors is 26.84% in the references and 16.23% here. Mean red minus blue changes from −3.56 to +11.44. Warm walls, pavement and clothing blend while the dusty blue panes provide little separation. Give the shadow planes a cooler identity and reserve warm accents for hands, the load and the active prop.
- Median frame gray is 135.32 here versus 107.96 across the corpus. The bottom third is 137.60 versus 91.67. In 414 frames the bottom exceeds the pooled upper quartile. The median bottom-minus-top difference reverses from −14.46 to +8.35. The bright ground pulls the eye away from the face and makes the shoes feel less anchored.
- The median within-frame gray standard deviations are close at 54.90 here and 53.67 across the corpus. A global contrast boost risks burning out faces and closing up dark wrists while leaving the wrong objects prominent.
- At 128→129 mean gray drops 88.48 levels and saturation rises 66.04. At 313→314 gray rises 67.91 and saturation falls 46.96. Framing changes contribute. The prototype also applies independent whole-scene brightness and saturation filters per shot before captions. Skin, sky and pavement move together. A familiar yard can look like a different time of day across the edit.
- The painted cheek shade stays attached to the drawing. The unlit character material cannot receive a moving brim shadow or colored bounce from the ground. Soft radial contact patches do not follow each sole or the changing tub angle. The cart and scenery respond to light differently from the people. Use pose-specific painted shade and separate foot contacts under a consistent key.
- The earlier pass fitted ten windows from five sources, including mismatched subjects. Its brightness error was measured against those same targets. The new 20-window mean absolute gray difference is 26.97. Different selections prevent treating these errors as a pass-to-pass trend.

## 04   Detail is concentrated in the wrong places
- In the 570 pairs, mean full-frame edge counts look close at 107,656 here and 107,029 in the references. Split the frame into thirds. From top to bottom our means are 21,197 / 31,335 / 55,124. The references give 15,932 / 50,893 / 40,204. The center loses edges in 460 pairs and the bottom gains them in 443.
- The median middle-band Laplacian variance is 318.74 here versus 1,006.29 across all reference frames. Our median trails every source median. In 526 pairs the middle also has a lower share of strong local changes. The paired mean strong-response area is 2.21% here versus 6.49%. Faces and tools need deliberate small marks and sharper overlaps.
- Median flat-tile share at the bottom is 3.24% here versus 31.48% in the pairs. The paving has many weak marks with very little rest. The ground map repeats nine times on each axis, with 48,000 painted flecks in the tile. Reduce contrast outside the action, interrupt repeated seams and place wear where wheels actually turn.
- The same sign, rectangular panes, walls and regular ground lines keep returning. They identify the location but rarely explain the theft. Replace some repetition with a rack, worn wheel paths, a checkpoint barrier, an open door and a clear route through the gate. Keep distant windows quieter than a near cuff or wheel.
- Depth. The roof sign remains legible over the action while distant window grids intersect hats and limbs. The scene lacks the local focus separation visible in the ending reference. Control distant contrast and sharpness by shot, keeping the hand, working edge and contact surface in the same readable plane.
- The bare cart is a solid extruded body with two opaque top slabs. Removing the sand exposes a lid. There is no recessed interior, wall thickness or interior shadow. The final row looks like repeated benches. Build a hollow tub with a far rim visible behind the near rim.
- The sieve consists of a rim, open cylinder side and mound with no wire mesh. The particles cycle independently of how much sand remains. The magnet oscillates at face height without testing the sand. These props read as symbols for the script instead of working tools.
- The load starts shrinking after 346. The deposited mound grows before airborne particles appear at 349. The stream uses fixed world coordinates and begins with particles distributed along its path. The tub keeps rotating until 359. The last grains vanish at 377 with no distinct bounce or settling. Bind emission to the moving lip, then delay deposition until impact.

## 05   Camera, weight and editing
- The typical tracked movement in the paired windows is 5 pixels per frame on both sides. The difference is in the faster passages. At the 90th percentile our travel is 9.00 versus 22.89 pixels, and at the 95th it is 11.02 versus 27.73. Mean absolute gray change is lower in 433 of 550 transitions. The action lacks brief, decisive changes in framing.
- The opening moves 6.08 versus 17.27 pixels at the median. The days pullback moves 5.00 versus 13.15. The reaction moves 1.41 versus 3.27. The ending moves 3.08 versus 9.71. Conversely the magnet shot moves 5.42 versus 1.00 and the run 8.25 versus 5.33. Hold steady for the test and use the strongest move to reveal its result.
- The full-corpus median fitted center shift is 0.78 pixels against our 0.81. Our absolute roll and scale changes are already higher at the median. Extra shake would hide the grip and gaze problems. Patch movement includes actors, cuts within source footage and parallax. It cannot recover the reference camera path.
- Our camera uses a fixed 49° vertical field of view and targets the z=0 plane. It often tracks a person’s horizontal position while pushing toward the same façade. There is little change of viewing side or foreground occlusion. Put the camera at wheel height for the exit, follow the guard’s eye line into the sieve, then reveal the empty rack from his position.
- The walk uses mirrored sinusoidal foot offsets while the torso advances at a constant rate. There is no planted foot constraint. During 332–359 the worker translates with the tilting handles in a nonwalking pose. His feet slide as a unit. The boss finishes translating at 460 but runs through 461. Lock the supporting sole and rotate hips and shoulders around the load.
- The days insert changes labels without completing three distinct trips. The next spoken day is Friday. A daily pattern is implied by the words, yet the picture supplies little accumulated evidence. Let each crossing remove another cart from the same visible rack.
- Captions use a fixed top of 1300 pixels, 77-pixel type, a 15-pixel stroke and a seven-frame tail. This creates collisions with chins and the action in close-ups. Check 146, 261 and 486. Keep captions in shot-specific clear space and test the longest word at its entrance scale.
- The answer is staged at 508, 19 frames before “wheelbarrows?” starts at 527. Three carts appear beside the people who are looking for them. Their identical spacing and covered tops make the reveal ambiguous. Over the 20 transitions from 549 to 569 the median tracked travel is zero on every transition and an average 98.12% of pixels change by at most two gray levels. There is little final reaction to resolve the joke.

## 06   What to fix first
1. Redraw one complete worker pose and one guard close-up. Check at 52 and 146 with captions hidden. The viewer should identify effort, gaze and grip from the silhouette and face alone.
2. Rebuild the tool interactions. Scrub 187–245, 275–313 and 332–394 without sound. Verify connected wrists, an unobstructed test, a continuous load path, fixed support feet and a visible empty tub.
3. Restage the camera and punchline. Establish the storage rack early, show the loss accumulating and time the reveal to the question. Hold for a new reaction. Test whether a muted viewing explains what was stolen.
4. Relight the yard and separate materials. Compare skin, uniform, sky and paving across the two large cut changes before applying any overall grade. Recheck center versus base detail and cool coverage by shot.
5. Run fresh comparisons on unused windows. Review the movement peaks as well as medians. Keep visibly better compositions even where one scalar differs. No single score certifies a visual match.

## 07   All twenty comparisons
Frame numbers start at zero. Each entry is a window-level judgment. The frame table records the individual measurements and character states.

### 0–43   The exit
Reference `7xS87iActkU` · 414–457

The rail worker bends into his task. Our worker faces the viewer while the cart advances sideways. The first read is his grin and the factory sign. A wheel passing a gate, with a glance back at the guard, would establish the risk.

### 44–88   The grip
Reference `QlDPMzGmYac` · 0–44

The reference builder’s raised arms, squeezed eyes and stitched overalls tell one story. Our arms end abruptly on the shirt, overlap the handles and meet in a dark knot. Separate the grips in depth and draw connected shoulder sockets.

### 89–128   Three days
Reference `VS1Z_Q-Klt8` · 414–453

The pullback in the reference reveals scale through a mass of people. Ours mostly reveals more pavement. MON, TUE and WED occupy 12, 14 and 14 frames in a partly obstructed sign. Repeat the crossing with a changing load or a growing row of spaces.

### 129–157   The guard
Reference `_L3b4FICowI` · 188–216

The reference salute, glove, ears, insignia and hat highlight establish rank. Our close-up cuts off the hat, flattens the cheek and leaves a moustache in place of a speaking or thinking mouth. Give his gaze a destination below frame.

### 158–186   Suspicion
Reference `GM9UKnZ6JFw` · 755–783

Light on the doctor gives the face a near and far side. Our head tilt is held, the pupils stay fixed and the camera advances through the same expression. Let the eyes lead a turn from the man to the load.

### 187–216   The sieve
Reference `hdhggSABEws` · 506–535

Compare the readable object in hand with the heap covering our basket. The solid mound hides the work surface. There is no visible mesh or clear path from the barrow into the sieve.

### 217–245   The search
Reference `DEe0iKH4KIw` · 274–302

The counter offers a surface against which a transfer can be read. Our oscillating bowl never runs down. Show the last grains falling, stop the hands and let the guard look into the empty mesh.

### 246–274   Nothing
Reference `VKsamN3Fk4U` · 80–108

The clerk’s face offers small changes around eyes and cheek. Our guard cuts directly to a held open mouth. At 261 the word crowds the mouth. Leave room below the chin and build a delayed double take.

### 275–294   The second test
Reference `R-mWVMM-LAs` · 844–863

The reference guard directs attention down at the object. Our magnet is already at face height. The viewer misses the decision, pickup and descent to the sand.

### 295–313   The fork
Reference `ZDy3xXA2iHk` · 291–309

The colored object needs separation from the face. At 305 one prong crosses an eye, and the black grips merge with facial lines. Move the test below the chin and let the poles skim the heap.

### 314–340   Reset to wide
Reference `fRiuArwaa5E` · 405–431

The mechanical reference puts the mechanism close enough to read. The sudden bright wide view gives pavement and sign more room than the wheel pivot. Establish the contact point before lifting.

### 341–368   The pour
Reference `Mz72MuPgnGY` · 0–27

The cook’s pot shows a rim, an interior, a hand and an unbroken bright stream. Our load turns with the tub while a small oval appears at the wheel. The rim hides the path between them.

### 369–394   The landing
Reference `uvpU0esVoKc` · 525–550

The pair in the reference are staged around a shared moving mass. Our guard watches without shifting his weight. The worker keeps his hands up after the stream stops. Add settling, lower the handles and let both eyes follow the pile.

### 395–419   The entrance
Reference `HxqtHI62otM` · 670–694

The escort corridor gives the figures successive depth markers. Our boss appears in a familiar flat courtyard, already running. Give him a doorway to emerge through and a foreground post to pass.

### 420–443   The run
Reference `e9NoHjAXYIY` · 215–238

The walk beside the vehicle offers a fixed object against which to judge stride. Our camera follows the boss while his legs cycle freely. The soles slide, and the hands disappear behind the head.

### 444–467   The stop
Reference `cNRBsCDpFzY` · 347–370

The lighthouse shows how directional floor lines and a local light can steer the eye. Our paving, windows and centered sign stay equally insistent as the boss stops. The run cycle continues beyond his forward movement.

### 468–487   The order
Reference `NpRAk-5VKlo` · 817–836

The angry reference pose reads through brows and mouth. Our round glasses surround round eyes, the hair loses contrast against the face and the word “sand!” reaches the chin at 486. Break the symmetry and give the jaw space.

### 488–507   The question
Reference `7dGWuCeZ8Ic` · 1187–1206

The foreground object in the reference anchors the speaker. Our boss addresses the lens with both hands up. His mouth continues its loop through the gap before “Where”. Turn his attention toward the missing property first.

### 508–538   The answer
Reference `lnYLIWP2l-I` · 1620–1650

The machinery reveal introduces information through scale. Our cut immediately shows three identical carts, with flat tops and no empty bays. The question asks where they went while the picture shows them here. Reveal the missing inventory or the worker’s stash.

### 539–569   The hold
Reference `t3OXkhlI6NQ` · 2250–2280

The reference uses different head angles and a band of light to connect two reactions. Our three faces line up above the cart lids. The camera settles at 549 and the boss changes mouth at 550. Give the worker the last look or a quiet exit.

## 08   Scope and measurement
- The final 19-second film has 570 frames at 30 fps. The viewer pairs each with one native 1080 × 1920 reference frame. Twenty continuous windows were chosen by action, composition or dramatic function. They are analogies between different stories. A new reference can start inside a continuous film shot. Direct motion comparisons exclude all 20 window starts, leaving 550 transitions.
- I inspected the 570 pairs on frame grids and examined selected original-size crops. All pair PNG halves were checked against the decoded BGR CRC32 values. Native files are 2160 × 1920, reference left. Only the viewer previews are reduced. There was no manual per-pixel labeling of every subject.
- The separate distribution comparison ranks every film frame against each complete source and all 38,110 source frames pooled. Longer films contribute more frames to the pool. Percentiles count valid values at or below the film value. The full-sequence motion ranks include cuts. No spatial registration or pixel-error score is meaningful between unrelated scenes.
- Frame-measurements.csv uses out minus ref for deltas. Gray is OpenCV grayscale, S and V use 8-bit HSV. Dark is below 40 and bright is at least 240. Bands are 640 rows each. Canny thresholds are 60 and 160. Laplacian variance uses signed 16-bit responses. Strong means absolute response at least 64. Flat is the percentage of 40 × 40 tiles with gray standard deviation below 6. Text, compression and subject size affect these measures. The center band is a location, not a face mask.
- Near-white requires all channels at least 245. Rich requires S at least 128 and V at least 64. Cool uses OpenCV H 85–135, warm 0–30 or 170–179, both with S at least 72 and V at least 55. Chroma bins count 36 × 8 hue and saturation cells with at least 0.1% of image pixels at V of 55 or higher.
- Travel is median Euclidean displacement of accepted 48 × 48 patches on a 120-pixel grid. Caption-row centers at y 1320 are excluded. Search is ±80 pixels with gray standard deviation at least 10, normalized correlation at least 0.8, no boundary peak and a uniqueness margin of 0.04 outside a five-pixel radius square. Fast, obscured or flat areas can fail tracking. Far travel uses the 90th percentile within a frame. MAD is mean absolute gray difference from the previous frame. Still uses change at most 2, active at least 20 and active30 over 30.
- Shift, absolute roll and scale change use the existing sparse optical-flow similarity fit. They are image estimates. No focal length, light power or geometry was recovered from the sources. Values for the prototype come from Art.tsx, Gatehouse.tsx, Props.tsx, World.tsx and words.json. Character state means what was drawn, even when cropped or occluded. These observations do not measure viewer retention.
- Display statistics are rounded. CSV files retain the computed values. The findings apply to this render and these references. The fixes are art-direction judgments.
