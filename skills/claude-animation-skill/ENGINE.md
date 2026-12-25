# Animation engine V2.8

Read the [materials guide](assets/engine-v2/MATERIALS.md) first. It sets the look for new films and explains how to build a pack for another setting.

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

## Self-contained packs

A folder with a pack.json is a pack. It brings its own components, motion and probes, and shares only paint.ts, index.tsx and the file name Lens.tsx with the rest. pack.json lists sets with their lights, appearances, moods, props and state keys, and the compiler checks scenes against it. `python scripts/register.py NAME` records a pack after a tested edit in the repository.

Shots in a pack use keyframed staging instead of named actions. Read `assets/examples/never-came-out/tools/scene.py` for the helpers.

- `python scripts/look.py` plans and checks still pictures against accepted films, see [the Sonnet helper](SONNET.md).
- `python scripts/probe.py JOB` lists every staging fault of a scene in one run. compile stops at the first.
- An actor has a path from, to, a travel window, a step length gait in frames, a size k and keys. Each key gives a frame, a duration d and any of h0, h1 (hands, offsets from the hip), e (elbows), tilt, head, look, down, up, osc, prop, lean, lit and mood. Feet plant and never slide.
- The camera has two endpoints, a move window, two fields of view, two focus points and an aperture. caption is the text height in pixels.
- state holds everything else that changes. In the railway pack: train [frame, z, frame, z], front (the train in the valley), soot, edge, wet [first frame, last frame, from, to], bare, puddle, cloth {ripple, lift, lamps, push}, ribbon, hush, lantern, torch, steam, wisp, sun, far, out and dark.
- cutin [first frame, length, continue at] plays a passage from the end of the scene first. warp is a list with the film frame to draw for every output frame. scripts/retime.py writes it.
- probes.mjs stops a scene with a head over 31 percent of the width, a face cut by the edge, stretched limbs, sliding feet, people on the line or a camera inside the train. crop: true switches the head checks off, so use it only when no face is in the frame.

Railway sets: mouth (day, both tunnel ends), vale (day, the whole train from above), car (dark, inside an armoured coach), bore (dark, the tunnel) and fork (dark, the branch behind the painted wall). Appearances: tec, master, guard, guard2 and driver. The brick arch in fork is smaller than the train. Never show the train passing it.

Island sets: sea and deck (day, dawn, dusk, night), pier (day, dusk), harbour (day, dawn) and lap (day, the chart on a knee). Appearances: pilot, boss, captain, sailor, sailor2, digger and docker. Props: map, draw, branch, paint, sunhat. Its state keys:

- plane is a list of [frame, x, y, z, yaw, pitch, roll], ship a list of [frame, x, z, yaw]. Motion runs smoothly through every key. ride lists who sits in the aircraft, with places given from its middle. mount true lets the camera fly along, its numbers are then distances from the aircraft. wing adds more aircraft, moored parks some, spin stops the propeller, wash adds spray.
- isles lists true islands as [x, z, radius, shape], or "all" for the eleven on the chart. field fills the sea to the horizon.
- speed, shake, chain, veil, spin and gun take one number, or [first frame, from, last frame, to].
- rocky .62 is the daytime skin of the ship, 0 the painted hull. bare opens the jungle from z to z. patch leaves steel unpainted. ports lights the portholes, plank hangs the painters' stage, eyes opens eyes in the leaves.
- scarf names who wears it, unwrap the frame it leaves, loose its flight, palm its angle on the tree and palmAt when it lands.
- lap drives the chart: count [from, to] numbers the islands, draw [from, to] rings the place in at, tap rests a hand on the paper.
- probes.mjs also keeps the aircraft clear of crowns and leaves, and the camera out of the jungle and above the water.

Palace sets: hall and cell, each in night and dawn. Appearances: taster, emperor, prince, heir (the prince in his father's robe), guard, guard2 and alch. Extra moods: chew, sleep and dead. Props: sticks (lit 0 when the food is eaten), clean (bare sticks with a glint, lit sets its strength), leg, cup, bowl, pill, box (lit 0 to 1 opens it), halberd in the right hand and halberdL in the left, where lean 1 shortens the grip for crossing. On an emperor lean 1 takes the crown off, and open[0] from -.55 to .55 sets the length of his beard. Its state keys:

- box is how far the lid is open, a number or [first frame, from, last frame, to]. gone lists the frame at which each of the nine pills disappears.
- pick moves chopsticks in close view: keys [frame, x, y, z, gap] for the tips and food [from, to, duck, fish or bun]. grab does the same for a hand that takes a pill at frame take. stick 1 clears the emperor's own pair from the table.
- pill [x, z, frame] splits a pill. drop is a list of [frame, x, z, radius, gap], a gap opens the mercury into two halves. trail leaves small beads, grains lays rice in its way. Give the camera and the drop one shared path.
- crown [leaves, lands] throws the crown onto the roast duck, coronet [first, last] lowers it onto the heir. aura adds gold smoke at a point, swing moves the lamps.
- bars closes the cell, door [first, last] swings it shut, dawn [first, last] turns moon into morning. shake [frame, size] is a blow that dies within seven frames.
- probes.mjs also keeps people and the camera out of the table.

Skyline sets: air (the towers from outside), ledge (beside the eagles), terrace (the rival's roof), street, race (two towers growing), office, dome (inside the crown) and paper (a front page). air, ledge, terrace and street have day, dawn and night, race and office day and dawn, dome day and night, paper day. Appearances: will, craig, photo, worker, worker2, lady and driver. Extra mood: sly. Props: coupe, plan, flash, wrench, glasses, hanky, phone. One unit is 3.85 feet, the ledge is height 0 and the street -190. Its state keys:

- rise is how far the needle stands above the lid, a number up to 31.5 or a track [[frame, height], ...]. open is the lid, 0 to 1 or [first frame, from, last frame, to]. lid [first frame, frame of the clang] drops it shut.
- stage [x, y, z, half size] is the area with sharp shadows. Put it round the action in every shot. seed moves the clouds, hide leaves out both towers, shake [frame, size] is a short blow.
- terrace: banner, table [x, y, z], camera [x, y, z, turn], nobanner, pole [first frame, from, last frame, to], cork [frame, from, to].
- street: truck and truck2 are tracks [[frame, x], ...]. race: grow {will, craig} lists [frame, floors], a figure rides up with his tower. crane [[frame, height], ...] lifts the camera in any set.
- office: tear is the frame the drawing gives way, both men hold it. dome: stack lists the landing frame of up to five needle sections. paper: land is the frame the page falls, its photograph is public/print.jpg of the job.
- Effects: birds [frame, how many], spark [frame, x, y, z], pop [frame, x, y, z] a flash, party [[frame, x, y], ...] fireworks on the far roof, airship [x, y, z, size, speed along x, speed along z], rule draws the measuring line, scope the binocular view, white a flash over the whole picture.
- probes.mjs also checks that the needle fits its opening.

Watergate sets: garage (a level with the taped door), lobby, motel, avenue, office, table (papers and small things in close view), diner, stairs and house at night, lawn and field by day, oval in day and night. Appearances: frank, hip1, hip2, hip3, watch, nixon, staff and spy1 to spy5. Props: torch, handset, burger, glasses, radio, strip, strips, badge. init also copies the pack's photograph to public/anchor.jpg of the job. Its state keys take a number, [first frame, from, last frame, to] or a track [[frame, value], ...]:

- garage: open is the door angle in radians. tape {mode side or up, peel 0 to 1, hand [who, 0 or 1], drift, at, off, loose}. beam {id, hand, o, to} is a torch in a hand, spot [[frame, x, y, z, power], ...] its light on the door. glove brings in a gloved hand, toss throws a strip, level names another floor, second is the frame the second strip goes up. flick [[frame, power], ...] makes the lamps flicker, also in the motel.
- office: dark is how strongly the ceiling lights burn, from just above 0 to 1. frost clouds the glass, palm presses a hand against it, lampPower is the strength of the torches, dim darkens the figures, peek lifts a ceiling tile. lamps [[who or a point, [[frame, x, y, z], ...]], ...] aims torches in office and stairs. shade darkens people by name.
- table and lobby: show holds bills with deal and marks (five frames each), book with flip [from, to], turn, finger [[frame, x, y, z], ...] and spot [[frame, x, z, power], ...], bug, log with write, and off for the lifted telephone.
- diner: burger {id, bites, turn, up, size} sits between both hands of that figure. lit is the frame the window across the street lights up, or 1 in motel and avenue. car {x, z, ry, lit} drives in motel and avenue.
- stairs: first is the lowest floor number. lobby: time is the clock in minutes. lawn: rotor is the turn per frame. field: fly [[frame, x, y, z, pitch], ...] lifts the plane and shuts its door. stage [x, y, z, half size] is the area with sharp shadows.
- reach {who: [hand, [[frame, x, y, z], ...]]} puts a hand on a point of the room. held {who: frame} takes a prop out at that frame, a minus sign puts it away. extras adds people beyond the four of staging. run {who: {path, period, side, fast}} is a run without planted feet, seed moves the clouds, shake [frame, size] is a short blow, tint colours the figures.
- probes.mjs also keeps people out of the wall, the swinging door and the partition, and fingers on the tape.

## Checks and extensions

Run `python -m unittest discover -s tests` from the repository root. Layout, voice licensing, event decisions and visual acceptance still need an actual reviewer. The numeric probes test the shared anchor model including local axial error, tip depth, head origin and stance drift. They do not see occlusion, camera clipping, hand silhouettes, fabric intersections or every possible contact. Inspect these in native frames. Actor shadows use painted contact patches. Spatial depth outlines and focus are in Lens.tsx. No sharpening.

A legacy job needs a fresh V2 directory. Transfer script, locally authorized voice, foley, matching cues, alignment, ASR, voice state, beats and cuts. Keep the new index, config and engine. Do not copy old sample or approval receipts. Update both installed hosts after the repository release. A changed core requires fresh initialization and review.

The release file assets/engine-v2/core.json pins renderer and probe bytes. Compiler checks also cover generated output, plan hash, approved cast and opening. Hashes detect drift, not adversarial modification. To extend support, author and test a new pack in the repository, describe it in pack.json or update the allowed stage and action combinations, include per-frame anchor tests and example JSON, inspect native renders and refresh only the reviewed module hashes. Never regenerate the manifest to excuse job edits.

## Matched regression

See the [Ferryman test results](assets/engine-v2/BENCHMARK.md) for measured changes and limitations.

For equal-duration videos the checker can measure each decoded frame and verify the audio payload. Use --baseline only for a same-engine deterministic reproduction. Differences between artistic revisions are expected.

```bash
python "$M/../claude-animation-check/scripts/regression.py" old.mp4 new.mp4 new-report --identical-audio
```

For the Ferryman engineering benchmark use the existing recipe1 job as input. Keep its narration and effects. Render the example's first 470 frames. Use FFmpeg stream copy of its original audio for the matched test. A normal new film renders and masters its own audio. Keep tests separate from production receipts.
