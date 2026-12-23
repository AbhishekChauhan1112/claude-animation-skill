> Historical evidence only. Discard superseded rendering instructions, especially sharpening. Use the main skill’s pass 12 recipe.

# The Wheelbarrows · Style bible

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

The museum guard changes behind a crate and the lighthouse turns its interval of darkness into a signal. Time the reveal to the return of a visible clue. See SCRIPT_FORMULA.md for timing distributions, individual examples and transcript limitations.

## Evidence map

Each ID resolves to data/frames/ID_every_frame.csv, ID_features.csv, ID_coverage.json, data/ledgers/ID_ledger.md, transcripts/ID.json and refs/dense_sheets/ID. Native-review.zip adds refs/events/ID. In each event index, the frame is zero-based. A change crop places the preceding frame on the left. Count each tagged frame once even when several tags apply.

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

## Rebuilt film · tested prototype choices

These numbers describe the example scene and its render. Keep them separate from measured reference distributions. The previous ten-window grade is retired.

|Control|Implementation in the revised project|
|---|---|
|Timeline|Gatehouse, 1080 × 1920, 30 fps, 615 frames. The final spoken noun begins at 557.|
|Camera|49° vertical perspective, near 0.04, far 65. The Camera function in Gatehouse.tsx defines shot-specific positions and targets. Check the barrier, pivot and final reveal in motion.|
|Yard|Hemisphere #e4efff / #cda5a4 at 1.48, directional #fff5e8 at 2.66 from [−4,7,3.5]. Fog #89b9f2 from 5 to 30. The 2048² key shadow has bounds ±5 and normal bias 0.018.|
|Shed|Hemisphere 1.61 and warm directional 3.03 with two local lights at 3.5 each. Separate locations support the change in ownership.|
|Road and props|Seeded 1024² road repeated 3 × 3. The 768 × 384 load texture moves with the cart. A 1.14 radian tip, emission from frame 418 and delayed deposition at 427 keep the lip and landing connected.|
|Drawing|Art.tsx uses 920 × 1100 canvases, a 1.84 × 2.2 plane and #231728 base ink, width 7 drawing pixels. Worker head scale 0.80 × 0.77. Measure screen contours separately at each camera distance.|
|Acting|Speech envelope from 800 samples per frame at 24 kHz. Guard blink list differs from the worker’s. Worker gaze changes over frames 580–586, followed by a wink at 589.|
|Type|Lato Black, 79 px, 14 px stroke, y 1320, 1420 or 1480 according to shot. Captions expire after five extra frames or at the next onset.|
|Delivery|Remotion WebGL2 swangle, concurrency 3, PNG frames, CRF 14 for the original encode. finish.sh applies luma unsharp 3 × 3 at 0.85 and encodes H.264 CRF 13. master.py then levels the audio to the measured reference target and preserves the encoded picture.|

## Verify the result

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

Consult CALIBRATION.md for limitations and the independent check. A median describes the group of frames, never a unique light rig. Check silhouette, intent, hand contact and foreground occlusion at full resolution before accepting a draft.
