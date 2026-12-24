---
name: claude-animation-check
description: Review an animated Short or sample against 20 measured reference films. Use after every draft, calibration pass and final render, or to diagnose character acting, camera travel, color, contours, depth and surface detail.
---

# Review an animation
For V2.4 films read M/assets/engine-v2/MATERIALS.md. Check surfaces at full size: metal reflects, stone has depth and worn edges, gravel is loose, scenery has no ink lines, costumes keep their colour in every light. Then check physical fit frame by frame where things meet: wheels and rails, hands and props, vehicles and openings. Measure any doubt from rig.mjs instead of judging by eye. Transcribe the finished mix as well as the voice, because effects can cover a word. When a film was retimed, review output frames and every cut again.
For V2.3 read M/assets/engine-v2/FRAMING.md. Inspect each flagged shot at peak headWidth, plus the start, middle and end of every shot. Record why any intentional close-up is needed. Require revision for unintended crops, overlapping faces, hidden evidence or floating feet even if the projection checks pass.
In V2 read ENGINE.md in the production skill. Inspect engine-lock.json and physics.csv alongside the rendered pictures. A near-zero anchor error does not prove visibility or natural movement. For matched timeline regression tests use scripts/regression.py with --identical-audio when preserving narration and effects.
Follow M/WORKFLOW.md for every production pass. Select matching render frames in inspection.json and run compare. Inspect the generated pairs, complete the form and event notes, then seal. Use REVISE for an inspected pass with unresolved defects. Review prefix.csv for the final film. Only present or deliver can mark a movie ready to show.

Use this skill directory as C and sibling claude-animation-skill as M. Read references/metrics.md, references/depth/Review.md and M/references/STYLE_BIBLE.md. History documents are superseded. Never sharpen.

## Run
If episode.py already generated qa/, inspect that output. Otherwise run
`python "$C/scripts/check.py" MOVIE NEW_DIRECTORY EXPECTED_FRAMES --cuts 0 ...`
with actual integer shot starts in the movie. Derive the expected count from the brief. A sample uses its own count. A failure blocks delivery. Preserve prior runs.

## Account for every frame
- Require check.json with missing=0, N rows in frames.csv and features.csv, 20×N by-render pairs and 38,110 by-reference pairs. Confirm the SHA-256 matches the reviewed movie. Compare ranges.csv to each shot, investigating excursions and repeated CRCs. Blank tracking estimates are unknown. Signed deltas are render minus reference at corresponding fractional progress. A sample spans the entire reference timeline in this diagnostic. Compare like actions separately.
- Review every numbered all-* sheet sequentially, then dense-* sheets for rhythm. Inspect every events/*.png previous/current pair at native resolution. Record decisions in events.csv. Scrub the moving film with audio. Verify potential missed events and bad crop locations by opening additional native frames with FFmpeg. Inspect all cuts, blinks, gaze shifts, mouth swaps, contacts, lighting changes and object entrances. A region detector can track text instead of eyes.
- Open M/assets/reference_frames/index.csv and compare each indexed PNG side by side with a matching draft action at native scale. Use references/data/ledgers and references/events for context. One PNG per film is included. For exhaustive visual pairing obtain the source MP4s, verify against references/integrity.csv and the decoded BGR checksums, and inspect aligned pairs one source at a time. Report the actual visual coverage and any missing sources. Never label numerical alignment as visual verification.

## Diagnose and revise
For each shot log the range, source ID and frame, observed defect, measurement, suspected cause, corrective edit and retest. Check silhouettes, head volume and turning, anticipation, holds, pupil aim, mouth closure, planted feet, elbow reach, fingers and prop intersection. Compare subject and background patch motion separately across camera starts, overshoot, stops and rack focus. Watch for jitter, horizon jumps, sliding and occlusion. Examine contact shadows, color separation, sky and ground detail, fine prop contours, missing far edges, depth halos and texture crawl. Check readable caption placement, timing, clipping, intelligible voice, pauses, foley sync and final payoff.

Use depth/Line-profiles.csv and Outline-evidence.png for thin dark runs. Use depth/Patches.csv, Contours.csv, Distribution.csv, Shots.csv and Frame-check.csv for the calibrated example. Separate geometry issues from compression. Fix staging, normals, materials, lights, lens or timing at the source. Recheck regressions after each change.

Write qa/review.md with coverage, ledger, before/after values, unresolved limits and a clear verdict. check.json always leaves human review pending. Never approve on behalf of the user. Block on missing frames, incomplete required review or unresolved serious issues. Return the sample and findings to the main workflow.
## Optional original-footage comparison tool

For each local original run `python "$C/scripts/pairs.py" MOVIE QA_DIRECTORY PATH/ID.mp4 NEW_PAIR_DIRECTORY`. Complete one source review before the next. The script verifies file hashes and each frame CRC, streams the original through the study's 30 fps filter and pairs the longer timeline with the shorter at frame centers. Every index on both sides appears. Inspect every D (draft) and R (reference) sheet. Verify coverage.json and record findings per ID. These numbered sheets are visual navigation aids. Open corresponding native frames for detailed inspection. No footage is uploaded.
