---
name: claude-animation-skill
description: Create an original vertical Three.js and Remotion animated short from a duration and idea, with a timed script, local Piper draft, reference QA, explicit sample approval and optional separately authorized ElevenLabs final narration. Use to start or continue an animation project.
---

# Direct a short
Use this SKILL.md's directory as M. S and C are sibling claude-animation-script and claude-animation-check. Read both SKILL.md files at the stages below. Use their instructions directly. Work outside the installed skill tree in a fresh JOB directory. Use the Python environment with the repository requirements. Let E be the absolute path to M/scripts/episode.py. Commands below assume these shell variables have been set.

## Use only what the repository defines
These rules override any looser wording below. Use the code, scripts, assets, fonts, references and dependencies shipped with claude-animation-skill, claude-animation-script and claude-animation-check. Build characters, sets, props, camera, lens and captions by copying and adapting assets/film/src (Art.tsx, Acting.ts, World.tsx, Workshop.tsx, Props.tsx, Grove.tsx, Lens.tsx). Do not write replacement modules, drawing styles, rigs or pipelines from scratch. Do not add other skills, libraries, asset packs, fonts or generation services. New shapes are allowed only for what the story needs and the repository lacks, inside those files and in the same style. Narration tools named below (Piper, eSpeak, a WAV file, ElevenLabs with consent) stay allowed. If the repository cannot do something, stop and ask the user.

## Brief and idea
First ask “How long should the Short be — 30, 45, 60 seconds, or another length?” Skip answered questions. Accept a user topic or propose original ideas following S. Show the visible hook and payoff of each. Wait for the choice unless asked to decide. Record decisions, review status and paths in JOB/PROGRESS.md after initialization. On resume check the conversation and saved evidence before proceeding.

## Script and local audio
1. Run `python "$E" init "$JOB" --seconds 30` with the chosen seconds, then `(cd "$JOB" && npm install)`. The composition uses round(seconds × 30) frames. Follow S through script and beat planning.
2. Run `python "$E" voice "$JOB" --model "$PIPER_MODEL"`. Use a locally licensed Piper voice matching the language. Use --scale for speech length only after auditioning. When Piper is unavailable use --espeak or --wav LOCAL_WAV. Keep drafts local. Revise text or delivery when it exceeds the duration. Plan remaining time for visible action.
3. Run `python "$E" align "$JOB"` with --offline for cached models and --asr for a suitable multilingual model if needed. Compare asr.json to script.txt and listen to the WAV. Correct every word and timing in src/words.json, including zero-length cues. Use [text, first frame, exclusive end]. Resolve differences in pronunciation, digits and abbreviations in the spoken script. Re-record and realign after text changes. Recheck S pacing and complete cuts.json.

## Build and check the sample
Read references/STYLE_BIBLE.md, the matched ledgers and native images. Use assets/film/src as the pass 12 implementation. The newly created src/Episode.tsx is a camera and character smoke test. Replace the starter with original characters, props, shot choreography and locations. Keep the character drawing style of assets/film/src/Art.tsx: thick dark line arms, round dark hands, and the same face construction and shading. Change only costume, head features, props and poses. Do not replace the arms with 3D tube or ball meshes. Adapt Acting.ts and Art.tsx to the actual gaze, blinks, emotion and phonemes. Remove the demonstration's hardcoded performance times. Use the RMS envelope only on speaking characters. Design an opening sample long enough to judge acting, camera travel, prop contact, lighting, focus and captions. Add original synchronized foley with Remotion Audio. Keep the rest of the movie unbuilt until approval.

Run `python "$E" sample "$JOB" --frames N --label draft1` with a prefix shorter than the film. This renders inclusive frames 0 through N−1, masters audio and calls C. Follow C on passes/draft1/qa. Compare at least three calibration passes using distinct labels, documenting edits and regressions. Resolve remaining defects. Never sharpen. Preserve a review.md for each pass and end it with a line containing only PASS when the required review succeeds.

Show the user the actual checked sample movie, key comparisons, remaining limits and script. Ask for explicit sample approval. Wait. If changes are requested, revise and submit a fresh checked sample. Only after approval run `python "$E" approve "$JOB" --sample-approved`. Silence, a passing QA report and idea selection grant no approval.

## Finish
Default to the approved local voice. ElevenLabs requires separate explicit approval to send the final script for the selected voice and incur possible cost. Only with both approvals and configured credentials run `python "$E" voice "$JOB" --elevenlabs --cloud-consent`. Keep secrets in the environment. If unavailable or denied, retain the local take. After replacing audio, realign, retime captions, mouth poses, beats and cuts, and submit the updated checked sample for approval again. Never retry paid synthesis without permission.

Complete all remaining shots using the approved design. Recheck the sample if its content materially changes. Run `python "$E" full "$JOB" --label final1`. Apply C to every frame of the complete movie. Correct and rerender under fresh labels until the full review passes. Deliver the mastered movie.mp4, editable project, script, cues, QA ledger and limits. Report which comparisons were numerical and which were inspected visually. Keep credentials, reference footage, models and dependency caches out of delivery.
