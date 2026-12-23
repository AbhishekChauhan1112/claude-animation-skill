# Visual recipe | Reference evidence and pass 12

## What the references support

The recurring visual idea is a simple, readable face against a world with depth. The object under investigation often sits closer to the camera than the speaker. A change of viewpoint exposes the explanation. Use a foreground prop to control what the viewer can see, keep the face clear during the reaction, and let the final wide shot explain the earlier close-up.

This reading draws on 20 reference ledgers. The tables pool full-resolution frames, so longer clips contribute more observations. Each row gives percentiles across frames, with linear interpolation between ranks. The underlying CSV retains means, extrema, sample sizes and per-video results. No contact-sheet pixels enter these statistics.

## Light and color

In cNRBsCDpFzY compare the gold room at frame 0 with blue at 54 and relighting by 228. In _L3b4FICowI the change to night affects the floor as well as the walls. In 7dGWuCeZ8Ic at 378, the shadows point toward the viewer. Preserve the bright face against a changing surround. Gray is an 8-bit image value. Dark area includes ink and background. It does not isolate cast shadows.

|Measurement|Valid frames|P10|Median|P90|
|---|---:|---:|---:|---:|
|R|38110|60.9074430941358|118.9299307966821|171.28596127507717|
|G|38110|61.456039930555555|101.91664809992284|151.04395138888887|
|B|38110|68.89459220679012|110.00989462770062|160.8778587962963|
|S|38110|72.30541719714506|119.89763623649691|161.3165323109568|
|V|38110|95.4410451871142|146.54126808449075|191.81746807484566|
|gray|38110|65.88993031442901|107.96055145640432|152.7210875771605|
|gray_sd|38110|39.25897923670328|53.67431455873243|71.29212012863468|
|p05|38110|8.0|30.0|57.0|
|p50|38110|48.0|100.0|160.0|
|p95|38110|159.0|212.0|247.0|
|dark_percent|38110|1.6292390046296297|10.078462577160494|40.144854359567894|
|ge240|38110|8056.0|29459.0|162933.59999999998|
|top_gray|38110|53.45506293402777|109.27994212962962|176.11758955439814|
|middle_gray|38110|75.99081669560185|117.17037832754629|160.4151134259259|
|bottom_gray|38110|45.40497497106481|91.66996310763889|152.73998032407405|

## Camera and foreground

The tower drop in hdhggSABEws moves from the edge at 0 to an overhead plunge by 24 and a face filling the image by 210. In uvpU0esVoKc the descent at 822 reveals the bunker. Stage the route in depth. Center displacement and scale come from sparse image tracks. Residuals mix independent movement, occlusion, parallax and tracking error. Each clip’s first frame has no predecessor. Cuts remain in the distribution.

|Measurement|Valid frames|P10|Median|P90|
|---|---:|---:|---:|---:|
|mad|38090|2.703131221064815|9.91874180169753|23.515384934413575|
|changed_gt30|38090|32297.7|172418.0|481514.2|
|shift_px|38090|0.10375111703559789|0.7786961546659972|5.262992868197998|
|scale|38090|0.9972877092188586|1.0004686115888484|1.0058696970519305|
|radians|38090|-0.0011691993074327296|2.9849571018762568e-06|0.0012373819542511356|
|residual50|38090|0.17447496551774122|1.4280149562995705|8.257006199188565|
|residual95|38090|1.5943424202403869|12.068704003017675|38.640521621175004|
|tracked|38090|256.0|449.0|450.0|
|inliers|38090|62.90000000000009|202.0|419.0|

## Edges, ground and focus

Compare the rails and ballast in 7xS87iActkU at 414 with the tree bark at uvpU0esVoKc 612 and the hull plates at lnYLIWP2l-I 1476. Ground lines communicate perspective while texture gives a moving camera something to reveal. Lower-third gradients include captions. Laplacian variance is affected by texture, contrast, compression and blur. It cannot yield a lens aperture or focus distance.

|Measurement|Valid frames|P10|Median|P90|
|---|---:|---:|---:|---:|
|thin_dark_px|38110|9128.9|29604.0|66718.29999999999|
|edge_percent|38110|1.9036795910493827|4.140070408950617|8.426649305555554|
|lap_var|38110|261.8809376533482|668.3884134306758|1589.7036459752255|
|top_lap|38110|12.392479116800358|307.4505722303749|1167.206445345259|
|middle_lap|38110|319.8162779825658|1006.2925297085378|2663.2739436433944|
|bottom_lap|38110|183.24225930015822|485.6949968669614|1412.3219323468957|
|lower_horizontal|38110|5492.700000000001|21038.0|74122.1|
|lower_vertical|38110|5098.9|17380.0|49710.1|

## Acting and editorial timing

In 7dGWuCeZ8Ic the cellmate's mouth flattens at 729, shows tongue at 730, goes dark at 731 and shows teeth at 732. At 394–397 the lids narrow, close and open. In t3OXkhlI6NQ compare 403, 405 and 408. In _L3b4FICowI the yawn at 803–804 resolves to a smile by 832. Animate eyes, brows, pupils and mouth on separate tracks. Use the actual line to choose the changes. These examples cannot establish a universal blink period.

The museum guard changes behind a crate and the lighthouse turns its interval of darkness into a signal. Time the reveal to the return of a visible clue. See the sibling claude-animation-script/references/SCRIPT_FORMULA.md for timing distributions, individual examples and transcript limitations.

## Evidence map

Under the sibling claude-animation-check/references directory see data/frames, data/ledgers and events. Raw ASR lives under claude-animation-script/references/transcripts. One native frame per ID is included in assets/reference_frames. Tile counts refer to the original study. In each event index, the frame is zero-based. A change crop places the preceding frame on the left. Count each tagged frame once even when several tags apply.

|Reference|CFR frames|5 fps tiles|Event candidates|Frames with a selected region|
|---|---:|---:|---:|---:|
|7dGWuCeZ8Ic|1660|277|451|1202|
|7xS87iActkU|1955|326|333|1193|
|DEe0iKH4KIw|1899|317|378|1168|
|GM9UKnZ6JFw|1786|298|362|907|
|HxqtHI62otM|1958|327|416|1232|
|Mz72MuPgnGY|1938|323|294|1200|
|NpRAk-5VKlo|1836|306|301|1042|
|QlDPMzGmYac|1895|316|352|1093|
|R-mWVMM-LAs|1772|296|311|1392|
|VKsamN3Fk4U|1733|289|336|1193|
|VS1Z_Q-Klt8|1946|325|278|917|
|ZDy3xXA2iHk|1966|328|362|828|
|_L3b4FICowI|2298|383|257|1624|
|cNRBsCDpFzY|2355|393|504|1664|
|e9NoHjAXYIY|1868|312|390|1501|
|fRiuArwaa5E|1806|301|478|1280|
|hdhggSABEws|1200|200|301|873|
|lnYLIWP2l-I|1905|318|278|767|
|t3OXkhlI6NQ|2334|389|316|707|
|uvpU0esVoKc|2000|334|368|1070|

The frame tables cover 38,110 indices with no gaps. Eleven consecutive pairs have equal decoded BGR checksums. The review used 6,358 numbered tiles and native event excerpts. The 7,066 indexed frames include false positives such as clock digits, signs and wheels. Region boxes can miss a second face or a brief expression. Ledger anchors group observations, and most boundaries have not been localized to the first frame of a cut. This evidence cannot certify every expression or reconstruct hidden scene geometry.

## Pass 12 implementation and calibrated choices

These values reproduce the editable Wheelbarrows example. They are authored settings. Rendered pixels alone cannot identify source scene units, focal length, light power or rig dimensions. Use the source modules linked below for every coefficient, material color, curve, trigger frame and shape coordinate. Keep project-specific edits in the episode.

|Control|Calibrated example|Edit when adapting|
|---|---|---|
|Composition|1080 × 1920, 30 fps, 615 frames, pass 12|Set the new count before staging. Use a deterministic frame clock.|
|[Camera and cuts](../assets/film/src/Gatehouse.tsx)|Perspective FOV 49°, near 0.04, far 65. Shot starts 0, 48, 99, 150, 197, 250, 284, 353, 383, 416, 462, 500, 557.|Rebuild each move around the visible discovery. Ease using t²(3−2t) on a clamped interval. Separate pan, tilt, distance, roll and focus.|
|[Acting](../assets/film/src/Acting.ts)|The opening guard turns over frames 12–17 and 28–32. The worker walk uses a 13-frame half cycle. The boss enters with an 8-frame half cycle.|Lead a head turn with the eyes. Stagger lean, lift, squint, bob and shoulder motion. Attach hands to the prop during contact.|
|[Character surfaces](../assets/film/src/Art.tsx)|Independent curved head and torso planes, 1.84 × 2.2, 138 × 165 subdivisions, 920 × 1100 canvas with 1.5× head resolution.|Recompute normals after deformation. Preserve relief on brows, hats, lenses and seams. Model additional sides before showing profile or rear views.|
|[Exterior](../assets/film/src/World.tsx)|Hemisphere #d7eaff / #b3849f, 1.48. Key #fff5e8 at (−4,7,3.5), 2.66. Shadow map 2048², extents ±5, normal bias 0.018.|Ground feet with contact shadows and vary aggregate size. Separate foreground silhouettes, middle-distance structures and [foliage](../assets/film/src/Grove.tsx).|
|[Workshop](../assets/film/src/Workshop.tsx)|Gatehouse sets background #153347, hemisphere 1.38, key 2.46 at (−4,6,3), shadow map 1536², normal bias 0.015.|Make lamps affect nearby materials. The hideout uses hemisphere 1.61, key 3.03, shadow map 1024² and a warm point light at (0,2.15,−1.36), intensity 4, distance 3.|
|[Prop construction](../assets/film/src/Props.tsx)|Wheel tread, rim chips, hub, paint, sand grains, sieve and magnet use separate geometry or surface treatment.|Choose wear around contact points. Check scale and legibility at the closest shot.|
|[Lens and depth](../assets/film/src/Lens.tsx)|4× MSAA, NoToneMapping. Focus = hypot(pan, up, D−focusZ). Aperture by shot in order is 3.5, 1.3, 2.3, 3.7, 2.6→4.6, 6.8, 2.4→4.4, 6, 1.5, 3.7, 2, 4.8, 1.5→6.2.|Retarget to the subject. Keep the depth conversion synchronized with the clip planes. Near blur reaches 2.5. Disk sampling begins above radius 0.4 with 7 taps below 2.7 and 15 otherwise. Reject nearer layers to control halos.|
|Contours|Four depth neighbors at 1.55 px. Relative jump smoothstep 0.013–0.057. Ink fades with blur radius 0.6–3.4. Mix RGB (0.007,0.004,0.012) at 0.977 × ink.|Use selective geometry boundaries. Never sharpen, apply edge contrast or blur the finished frame globally.|
|Captions|Lato Black 900, 79 px, white fill, 14 px #120d16 stroke, 2 px by 6 px shadow, top positions 1320, 1420, 1480 or 1530. Scale 1 + 0.07 exp(−0.55 × elapsed frames). Hold up to 5 extra frames until replaced.|Move captions clear of faces and important hand actions. Verify spoken text and frame alignment.|
|Delivery|SwANGLE, PNG frame format, CRF 11, concurrency 3. Two-pass loudnorm targets −14 LUFS, −1.95 dBTP, LRA 7, AAC 256 kb/s, 48 kHz.|Copy the rendered video stream. Master 1600 samples per frame and measure the result. Targets are settings, not guaranteed readings.|

## What improved and what still differs

The [line study](../../claude-animation-check/references/depth/Review.md) found dark cores of 2 px on a pedestal, 3 px on a shelf, 7 px on a ship structure and 21 px on a cap. These include projection and compression effects. Median counts of short 1–3 px runs rose from 206 to 554 to 1,258 in passes 10–12, against 1,707 in the continuous reference windows. Center and side contrast still lagged. Median tracked patch travel went from 4.00 to 3.61 to 4.12 px against 4.47 px in selected action footage. P90 travel reached 12.86 against 8.37 px. Check fast motion separately from the median.

Reproduce the comparisons with the [archived passes](../../claude-animation-check/references/history) and the [study tables](../../claude-animation-check/references/depth). Use the active film source for current rendering. For each new story, log baseline, changes and regression checks separately. Do not claim visual identity or infer viewer retention from these numbers.
