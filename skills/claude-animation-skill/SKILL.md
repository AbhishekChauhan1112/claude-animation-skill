---
name: claude-animation-skill
description: Create an original vertical Three.js and Remotion animated short from a duration and idea, with a timed script, local Piper draft, reference QA, explicit sample approval and optional separately authorized ElevenLabs final narration. Use to start or continue an animation project.
---

# Direct a short
**If you are a Sonnet or Haiku model, read SONNET.md first and follow it for every look, sample and film.** Its look check comes before the user sees any still. Any model may use `scripts/look.py`.

Read WORKFLOW.md and CASEBOOK.md here before planning. Both hosts use the same commands. Treat every render as internal until present or deliver succeeds.
Use this SKILL.md's directory as M. S and C are sibling claude-animation-script and claude-animation-check. Read both SKILL.md files at the stages below. Use their instructions directly. Work outside the installed skill tree in a fresh JOB directory. Use the Python environment with the repository requirements. Let E be the absolute path to M/scripts/episode.py. Commands below assume these shell variables have been set.

## V2.4 real materials, the standard for new films
Read assets/engine-v2/MATERIALS.md before planning any new film and look at both of its pictures. New films use its surfaces, lens and cast: relief and gloss on every surface, metal that reflects, loose stones, soft shading, ink lines on characters only. Use `--environment railway`, `--environment island`, `--environment palace`, `--environment skyline` or `--environment watergate` when the story fits its sets. For another setting build a new pack from those parts as the guide describes. Harbor and district remain for existing work and quick drafts.

1. Show one still of the main set and the cast, beside a reference frame, and wait for the user to accept the look before animating. Use scripts/stills.py.
2. Before showing any still or movie, measure that moving things touch what they should and clear what they pass: wheels on rails, vehicles through openings, fingers on walls. Add a test for each.
3. Check that every prop is how it would really be done, and give the title spectacle several shots. Things people know, such as maps, papers and signs, need their real print, names, folds and wear.
4. Plan for about 52 seconds unless the user asks for another length.
5. When the user is on a phone, send a copy under 30 MB beside the full file.

Study assets/examples/never-came-out, assets/examples/the-island and assets/examples/the-taster for complete scenes, sound scripts and shot plans. Never reuse their stories. The island pack (`--environment island`) brings open sea, islands, a ship, a floatplane, a pier, a harbour and a printed chart in four times of day. The palace pack (`--environment palace`) brings an imperial throne hall with a mirror floor, a feast in close view, a gold box, rolling mercury and a prison cell where night turns to morning. The skyline pack (`--environment skyline`) brings New York in 1929: a whole city from the air, a steel crown with eagles, a rival roof, a street with trucks, an office, a hidden workshop and a front page. Its approved pictures are in assets/examples/the-spire. The watergate pack (`--environment watergate`) brings Washington in the early 1970s: banknotes, a television with a broadcast, the president's plane and helicopter, the White House, the Oval Office, a burger, telephones, papers, a car and offices. Before building any such prop, open assets/examples/the-tape/NOTES.md and start from the sample.

## V2.3 production engine
Read assets/engine-v2/FRAMING.md. Use the shared slim rig for both environments. Stage full figures around the story props and review flagged frames in physics.csv before presenting a sample.
Use the shared face contour in both packs. Check the cheeks and chin against assets/engine-v2/FACE.md in an unobstructed pose. Keep the slim framing guidance separate from face shape.
Read ENGINE.md before proposing a story. Author scene.json. Never rewrite protected rendering modules in a job. Match an idea to supported sets and actions. Missing mechanics require an explicit engine extension in the source repository with tests before selecting them. Use the bank opening and pass 12 film for visual guidance. Keep narration local unless the user separately approves ElevenLabs.

## Duration → topic → idea

1. Ask for duration (30, 45, 60 seconds or a custom length) and wait. Skip questions the user has answered.
2. Once duration is known, if the user has not supplied a topic or story, run `python "$S/scripts/topics.py"`. Display all 120 numbered choices, grouped as printed, directly in chat. If execution is unavailable, read GROUPS from that file and number every item in order. Ask for a number, topic name or custom topic. End this turn before proposing stories. Never shorten the list to examples unless the user asks.
3. Resolve the response against the current menu. For example, 60s followed by 11 means a 60-second film about China. Accept punctuation such as 11. and ask again for an out-of-range number. Keep the chosen duration. If the user explicitly asks you to choose, do so.
4. Only after topic selection, follow the script skill to offer distinct original ideas within that topic. Show the visible hook and payoff for each. Number the ideas starting at 1 and wait for an idea selection. A number now selects an idea. If given a specific premise, proceed directly with that premise. Respect explicit requests to delegate selection.
5. Save duration, topic, chosen idea, language and next step in JOB/PROGRESS.md after initialization. Resume from the last confirmed step.

## Script and local audio
1. Run `python "$E" init "$JOB" --seconds 30 --environment harbor` with the chosen seconds and an environment (railway, island, palace, skyline or watergate for the V2.4 look, or a pack made from them), then `(cd "$JOB" && npm install)`. The composition uses round(seconds × 30) frames. Follow S through script and beat planning.
2. Run `python "$E" voice "$JOB" --model "$PIPER_MODEL"`. Use a locally licensed Piper voice matching the language. Use --scale for speech length only after auditioning. When Piper is unavailable use --espeak or --wav LOCAL_WAV. Keep drafts local. Revise text or delivery when it exceeds the duration. Plan remaining time for visible action.
3. Run `python "$E" align "$JOB"` with --offline for cached models and --asr for a suitable multilingual model if needed. Compare asr.json to script.txt and listen to the WAV. Correct every word and timing in src/words.json, including zero-length cues. Use [text, first frame, exclusive end]. Resolve differences in pronunciation, digits and abbreviations in the spoken script. Re-record and realign after text changes. Recheck S pacing and complete cuts.json.

## Build and check the sample
Read references/STYLE_BIBLE.md and matched ledgers and images. Set scene.json frames to the sample length, add the chosen cast, order the planned shots and create public/foley.wav. Run `python "$E" compile "$JOB"`. Verify the engine lock and probes. Keep future shots in beats.md and cuts.json until the user approves the opening. Recompile after each design edit. Use action-specific staging, focus and lighting. Reject hidden contacts, stiff poses, mistimed reactions and unmotivated pushes. Do not sharpen.

Follow WORKFLOW.md in order. For each sample run sample, select matched frames, run compare, complete the check skill and seal. Keep at least three distinct reviewed calibrations. Run present before showing a candidate. Only after the user approves that candidate run approve --sample-approved. If the user requests changes, review the new version and present it again.

## Finish
For a 2K film run scripts/hires.py after approval, and scripts/retime.py when the user wants a finished film shorter. Default to the approved local voice. ElevenLabs requires separate explicit approval to send the final script for the selected voice and incur possible cost. Only with both approvals and configured credentials run `python "$E" voice "$JOB" --elevenlabs --cloud-consent`. Keep secrets in the environment. If unavailable or denied, retain the local take. After replacing audio, realign, retime captions, mouth poses, beats and cuts, and submit the updated checked sample for approval again. Never retry paid synthesis without permission.

Extend scene.json to the full length, keeping approved shots and actors unchanged. Extend foley and recompile. Recheck the sample if its content materially changes. Run `python "$E" full "$JOB" --label final1`. Apply C to every frame of the complete movie. Correct and rerender under fresh labels until the full review passes. Use compare and seal on the full label, inspect prefix.csv and run deliver per WORKFLOW.md. Deliver the mastered movie.mp4, editable project, script, cues, QA ledger and limits. Report which comparisons were numerical and which were inspected visually. Keep credentials, reference footage, models and dependency caches out of delivery.
