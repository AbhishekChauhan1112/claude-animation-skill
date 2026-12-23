# Production contract for both hosts

The commands below run from the same job on either host. Set E to the absolute path of this skill's scripts/episode.py. JOB is an absolute path outside the skills tree. Use the same Python interpreter throughout. Keep the three sibling skills at the same revision. Record their resolved paths in PROGRESS.md. No direct render, hand-edited receipt or old PASS line substitutes for the production commands. A successful render is internal until present or deliver succeeds. The checks validate recorded evidence. They cannot prove that someone looked, listened or granted permission.

## Before the sample

Use ENGINE.md. In V2 all creative edits go into scene.json and audio inputs. Engine source changes require a tested release. Preserve the frozen sample shots when extending the film.

1. Confirm duration, idea and language. Finish script, spoken budget, local voice, timing and lint. Listen once with the text hidden. Write down the actual words you hear. Fix ambiguous names, amounts, negations and verbs before calibration. Listen again in the mix. A correct caption cannot repair the wrong spoken meaning.
2. Put the complete editorial plan in beats.md and shot starts in cuts.json. Describe every shot's new information, subject, silhouette, reaction, prop state, eye target, hand or foot anchors, occlusions, camera origin and destination, focus, light source, visible material details, caption-safe area and sound cue. Include the first frame at which the payoff may be legible. Keep future scenes at planning stage until approval.
3. Study the three native bank-opening images and their source. Open the nearest reference actions alongside them. Use the approved bank example for craft and the 20 films for distribution and staging. Use assets/film/src for the rest of the toolkit. Rework the subject, locations and acting for the specific script. Keep one direct ThreeCanvas inside Episode with Lens throughout. Start the opening tag on its own line. Use painted textures on geometry. No fallback to a separate flat canvas renderer, fake shadow painted over every object, sharpening, or transformation of a static shot to simulate a performance.
4. Check blocking at full size before expensive rendering. Select frames before contact, at contact and on release. For a tool, derive wrist and handle positions from the same world transform, include depth and follow the grip around its arc. Verify projected contact at both ends and through rotation. Show force, body response and a lasting effect on the material. For walking, pin the supporting shoe to its actual surface in world space including step height. Log anchor motion relative to the surface across the stance. Separate camera motion from slip. For seated characters, separate thighs, seat edge and soles. Follow eyes with head, torso and a readable hold. Silent listeners need reactions.
5. Give foreground, action plane and distance different silhouettes, shading, scale and parallax. Break repeated house, terrain and water patterns. Add seams, wear, thickness, occlusion, grounding and cast shadows where motivated. Inspect fine dark edges on both props and world elements. Keep subjects and important text clear of rails, reeds, captions and frame edges. Relight subject, environment, water, reflections and practicals together when time changes. Make a hiding character actually concealed from the observed person. Move the camera toward evidence, allow settles, vary framing and keep secondary motion alive. No continuous automatic push on every shot.
6. Make the sample a continuous prefix including a complete action and reaction, contact and a change of shot scale. Include the hardest recurring visual problem. Use public/voice.wav, an audible synced WAV effects track in public, Lato, src/words.json and the production camera. Run compile and inspect physics.csv. A studio still is for internal debugging only.

## Calibration and review

For each pass choose a fresh label. Keep N, the spoken take, cue timing, cut plan and script identical within the series.

```bash
python "$E" compile "$JOB"
python "$E" sample "$JOB" --frames "$N" --label "$LABEL"
# Choose render_frame in every anchors entry of passes/LABEL/qa/inspection.json.
python "$E" compare "$JOB" --label "$LABEL"
# Inspect, edit the evidence files below and record the verdict.
python "$E" seal "$JOB" --label "$LABEL"
```

Follow the check skill on every pass before editing the scene again. Do not bulk-fill observations. Complete each field with what was actually seen or heard.

- Inspect every numbered all and dense sheet. Log observations by filename. Open every native event pair and annotate the note column of events.csv. Investigate missed contacts, blinks, cuts and false detections. Watch the moving movie with audio, then muted. Describe the spoken reading, sync, pronunciation and reveal in audio.
- compare creates 20 native side-by-side PNGs. Inspect all at 1:1, reference left. Record a specific difference for each. Match by visible action. If no equivalent exists, identify the nearest useful comparison and explain its limits. Rebuild pairs if picks change. Numerical timeline alignment cannot substitute for this.
- Use shot-metrics.csv and ranges.csv. For each shot record acting, contact, material and lighting, camera and focus, captions and audio. In change_retest name the affected frames, measured value, cause, edit and retest result. For the first pass record baseline and next change. State exceptions and relevant excursions. Use a source-matched target or document an original design choice. Percentiles describe the corpus. Chasing one aggregate can harm the image.
- In inspection.json set edit to the actual pass change, remaining_blockers to a list of unresolved defects and verdict to REVISE or PASS. Write qa/review.md with coverage, limitations, shot ledger and the identical verdict alone on the last line. REVISE records an inspected internal pass. Incomplete inspection stays PENDING. Never fabricate a review to unlock a command.
- Run at least three distinct visual calibrations. Start with staging and readability, refine grip, weight, expressions and camera, then materials, focus, silhouettes, sound and regression checks. Fix failures and repeat as needed. A renamed export or changed narration alone cannot count. If the plan, script, cues, voice or sample length changes, use --new-series with a fresh label and recalibrate. For pre-V2 jobs initialize a separate V2 directory and transfer story and audio inputs. Old passes remain on disk.

## Show and finish

Run `python "$E" present "$JOB"` and show the exact printed movie, comparisons, script and remaining limits. Wait for explicit approval of that version. Only then run `python "$E" approve "$JOB" --sample-approved`. Preserve the approved cast, materials, lighting logic, camera language and renderer. Keep the opening identical. Add later shots using those modules. Extend foley without moving prior cues. Use the separate consent process in SKILL.md for cloud narration.

Compile the extended scene first. Run `python "$E" full "$JOB" --label "$LABEL"` with a fresh final label. Repeat compare, review and seal for this label. Review every prefix.csv row against the approved movie. Investigate the largest changes and inspect cut boundaries. Codec differences can be nonzero. Any material change requires fresh sample review and approval. Document opening_comparison and style_continuity with actual frames, including the first new shot, every new environment and the ending. Verify the payoff stays hidden until intended. Replay the mastered narration and tail. A REVISE final requires corrections and a new full label. Run `python "$E" deliver "$JOB" --label "$LABEL"` before calling it finished. Return only the movie identified by delivery.json, editable source, licensed assets, script, cues, report and limits. Exclude node_modules, credentials, voice models and source reference media.
