# Animation engine V2.3

See the [V2.3 framing study](assets/engine-v2/FRAMING.md) for rig dimensions, camera offsets and projected width checks.
Use the same commands in Claude and Codex. The production control surface is scene.json. Artwork is generated in Three.js and @remotion/three at 1080 × 1920 and 30 fps. All dimensional, palette and timing parameters in this engine are authored choices. The reference tables measure rendered pixels.

## Start

Set M to this directory and E to its scripts/episode.py. Choose a new JOB path. Install dependencies following the repository README. Examples assume a 60-second brief.

```bash
python "$E" init "$JOB" --seconds 60 --environment harbor
(cd "$JOB" && npm install)
# Follow the script skill, then voice and align. Add beats.md and public/foley.wav.
# Write all cut starts in cuts.json, then edit the prefix in scene.json.
python "$E" compile "$JOB"
python "$E" sample "$JOB" --frames 470 --label draft1
```

Change the length to the compiled prefix. Keep the rest unbuilt. Complete compare, seal and the approval sequence in WORKFLOW.md. Do not mark an engineering comparison as an approved production pass.

## Scene contract

Read the [face study](assets/engine-v2/FACE.md) for the default V2.2 silhouette. Use a fresh job for the updated protected modules. Existing rendered films and custom rigs remain unchanged.

Use [Ferryman](assets/engine-v2/ferryman.json) or [District](assets/engine-v2/district.json) as syntax examples. The job's episode.json fixes the pack and duration. A plan has version 2, title, environment, frames, cast and shots. The compile step checks every shot, writes a normalized copy into src and records engine-lock.json and physics.csv. No expressions, URLs or executable code in scene data.

- An actor has a named style (skipper, scarf, bowler or boy), coat and accent in six-digit hex. Keep actor IDs stable. Facial contours, curved cards, line width and hand positions live in Actor.tsx. The bank opening informed this rig. A single origin drives painted and geometric head placement.
- Each shot contains start, set, actors in draw order, light, action, expression, lens, camera, move, focus and caption. Start is absolute and inclusive. The next shot or the compiled frame count supplies the exclusive end. The starts must equal cuts.json through the prefix.
- Each camera endpoint is [eyeX,eyeY,eyeZ,aimX,aimY,aimZ]. Use two endpoints. move gives absolute first and last travel frames. The camera holds outside the eased movement. Identical endpoints yield a locked shot. Choose portrait, wide or insert by subject. Focus tracks axial distance to face, bit or reveal. Review contact at oblique camera angles. Aperture is an authored lens preset.
- Caption is the top coordinate in delivery pixels. Check actual word width and phone controls. The narrator is off screen. This release does not provide phoneme-driven dialogue.
- Expressions are focused, surprise, doubt and smile. The action determines gesture and expression timing. Watch catchlights, anticipation and blink clearance. Use an action compatible with the intended expression.
- Harbor lighting supports day, dusk and night. Boat uses one seated character and drill, leak or smile. Quay supports one or two characters with idle, walk, run, react or lift. Bank uses hide with a foreground observer and background operator. Water uses animated glints and painted reflections, with separate splash particles. These are stylized effects. The bank and boat have fixed topology.
- District supports road and foundry in day light and workshop and shed with interior lighting. These stages adapt pass 12 scenery to the V2 actors. Use the quay action vocabulary. Walking advances along X. Keep the action short enough for the camera to cover the whole path. The lift gesture alone does not attach a new prop.
- Ferryman uses one continuous drilling timeline across shots 0 and 102. Leak starts a new stroke at its shot start and breaks through 38 frames later. Smile is the held end state. Check that the camera is on the working tip and fingers remain visible. Reusing the mechanism for another interaction needs a tested extension.

## Checks and extensions

Run `python -m unittest discover -s tests` from the repository root. Layout, voice licensing, event decisions and visual acceptance still need an actual reviewer. The numeric probes test the shared anchor model including local axial error, tip depth, head origin and stance drift. They do not see occlusion, camera clipping, hand silhouettes, fabric intersections or every possible contact. Inspect these in native frames. Actor shadows use painted contact patches. Spatial depth outlines and focus are in Lens.tsx. No sharpening.

A legacy job needs a fresh V2 directory. Transfer script, locally authorized voice, foley, matching cues, alignment, ASR, voice state, beats and cuts. Keep the new index, config and engine. Do not copy old sample or approval receipts. Update both installed hosts after the repository release. A changed core requires fresh initialization and review.

The release file assets/engine-v2/core.json pins renderer and probe bytes. Compiler checks also cover generated output, plan hash, approved cast and opening. Hashes detect drift, not adversarial modification. To extend support, author and test a new pack in the repository, update the allowed stage and action combinations, include per-frame anchor tests and example JSON, inspect native renders and refresh only the reviewed module hashes. Never regenerate the manifest to excuse job edits.

## Matched regression

See the [Ferryman test results](assets/engine-v2/BENCHMARK.md) for measured changes and limitations.

For equal-duration videos the checker can measure each decoded frame and verify the audio payload. Use --baseline only for a same-engine deterministic reproduction. Differences between artistic revisions are expected.

```bash
python "$M/../claude-animation-check/scripts/regression.py" old.mp4 new.mp4 new-report --identical-audio
```

For the Ferryman engineering benchmark use the existing recipe1 job as input. Keep its narration and effects. Render the example's first 470 frames. Use FFmpeg stream copy of its original audio for the matched test. A normal new film renders and masters its own audio. Keep tests separate from production receipts.
