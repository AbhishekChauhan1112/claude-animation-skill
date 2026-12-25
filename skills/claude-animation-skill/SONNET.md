# Sonnet helper

Read this if you are Sonnet or Haiku, before MATERIALS.md and before writing any code. Other models may use it too.

The same story was built by Opus and by Sonnet with this skill. Characters, materials and light came out alike, because they are fixed code. The new places did not: Sonnet's tower was squat, its city thin, its eagle a pipe, and the first picture of each shot was called finished as soon as nothing was broken. Three causes, three rules.

1. **Reuse before you build.** Good places are already in the packs. Most of the gap disappears when you take them.
2. **Copy the real thing, not the idea of it.** List the parts first, then build the list.
3. **Working is the start.** One round mends faults, the next round only adds detail.

`python "$M/scripts/look.py"` holds you to them. Do not show a picture before its check says READY TO SHOW. Do not fill its forms without looking. If it stays NOT READY and you cannot see why, show the user the board and say what is weak.

## 1. Set up

```bash
ls ~/.claude/skill-envs/*/bin/python      # use this Python for every script, the system one lacks OpenCV
$PY "$M/scripts/look.py" ready            # prints PY and the graphics settings
$PY "$M/scripts/look.py" start "$JOB" --environment skyline --modules OLD_JOB/node_modules
```

start makes a job that can draw at once: silent sound, no captions. Leave out --modules and run npm install when no earlier job exists.

Never write your own replacement for stills.py because a module is missing. Find the Python that has it.

## 2. Choose the route

Take the first row that fits. Say which one you took.

| The story needs | Route |
|---|---|
| Railway, tunnel, mountain valley, armoured coach | `--environment railway`, no new code |
| Sea, islands, ship, floatplane, pier, harbour | `--environment island`, no new code |
| Throne hall, feast, treasure box, prison cell | `--environment palace`, no new code |
| A big city from above, rooftops, a skyscraper, street with trucks, office, workshop under a roof, newspaper | `--environment skyline`, no new code |
| Washington in the 1970s: White House, Oval Office, presidential plane and helicopter, motel room, diner, stairwell, office, garage | `--environment watergate`, no new code |
| One of these places with another prop or costume | New pack from it, see below. Add only the prop or costume |
| Another place | New pack from the nearest one. Replace one set at a time |

A story can often move to a place that exists. When the user has not fixed the place, offer that first.

### A new pack

Never edit the installed skill. Copy the repository, or this skills folder when there is none, into the work folder and let M point to the copy.

```bash
$PY "$M/scripts/look.py" pack heist --base skyline      # copies, renames, registers, prints the five places to edit
$PY "$M/scripts/look.py" start "$JOB" --environment heist --modules OLD_JOB/node_modules
$PY "$M/scripts/register.py" heist "$JOB" && $PY "$M/scripts/episode.py" compile "$JOB"      # after every edit of the pack
```

### Parts to take instead of writing

Open the file, copy the function with its imports and change its numbers.

| Need | Take |
|---|---|
| A whole city with streets, traffic and water tanks | `City`, `layout`, `builder` in skyline/City.tsx. `clear` keeps room for your own buildings |
| Building fronts with real windows | `front` in skyline/matter.tsx with `wallMat` in City.tsx |
| Any tapering or curved solid: neck, beak, hull, spire, horn | `loft` in skyline/Crown.tsx: rings along a path, never one tube |
| Laid feathers, scales, tiles, shingles | the feather rows in `bird`, skyline/Crown.tsx |
| Arches, rays, rivets, rolled edges | `face` in skyline/Crown.tsx |
| Sky and one table for each time of day | `Sky`, `Light`, `TIME` in skyline/Sky.tsx or island/Sea.tsx |
| Stone, brick, wood, rock, cloth | `masonry`, `rock`, `timber`, `weave` in matter.tsx, with `Blocks` for loose or cut stones |
| Riveted machine, wheels, lamps, doors | railway/Engine.tsx. Truck: skyline/Street.tsx |
| Mirror floor, lacquer, gold, food | `Gloss` and `Table` in palace |
| Sea, foam, palms, jungle | island/Sea.tsx and island/Island.tsx |
| Banknotes, television, aircraft, car, burger, telephone, address book, handwriting | the table in assets/examples/the-tape/NOTES.md |
| Print on paper, signs, banners | `blueprint` in skyline/Office.tsx, `Banner` in Places.tsx, `Paper` in Extras.tsx, `chartSheet` in island |

## 3. Plan each picture

Open these files with the Read tool, all of them, at full size. Not opening them was the largest mistake in the test.

- assets/engine-v2/materials-before-after.jpg, what was refused and what was accepted
- the picture of the nearest pack: materials.jpg, island.jpg, palace.jpg, skyline.jpg or watergate.jpg
- three files of assets/reference_frames

Write scene.json with one shot per picture, then `look.py plan "$JOB"` and fill look/plan.json. For a real building, vehicle, animal or object, look it up when you can and write down:

- **Proportion** as a number. Opus made the steel crown 26 wide and 49.7 high, almost twice as high as wide. Sonnet made it 3.4 wide and 4 high. That one ratio decided whether people know it.
- **Parts**, twelve or more, by their real names.
- **Signs**, three or more things everybody knows it by.
- **Story props** from the script line. A win needs a banner with words, a table, glasses. An empty roof tells nothing.
- **Near, middle and far**, each with its own thing in it.
- **Backdrop**, a name for what fills the background. Two pictures at most may share one. In the second test the same bank front stood behind three of five.

## 4. How much is enough

Counts from the approved skyline pictures, against the first Sonnet version. Treat the left column as the level to reach.

| | Approved | Too little |
|---|---|---|
| Steel crown | 7 arches, 7 to 15 windows in each, glazing bars, seams with rivets, two rolled edges | 5 arches, 5 plain triangles in each |
| Eagle | Body from 8 rings, separate beak from 5, brow, eye ring, 13 rows of up to 20 feathers, plinth with bolts | One tube with a few flat scales |
| City | A street grid of hundreds of blocks to the river, stepped towers, cornices, water tanks, 1,700 vehicles | About 50 boxes |
| Scale | Real sizes in one unit, shared through rig.mjs, view of 900 units | A model a few metres wide, view of 65 units |
| Rooftop | Parapet with openings, pinnacles, banner with print, set table, brick floor | Balusters, a bucket |

- Repeat with variation. Merge the parts or use instances, so hundreds cost little.
- No large part stays a plain box, tube, ball or slab. Give it edges, seams, fixings, wear, a second material.
- Vary the camera: one picture from high above, one low, one close on an object. Three pictures at eye height look like one.
- A figure needs one sign of its own, such as round glasses, a rolled plan, a fur collar.

## 5. Three rounds or more

```bash
$PY "$M/scripts/probe.py" "$JOB" && $PY "$M/scripts/episode.py" compile "$JOB"
$PY "$M/scripts/stills.py" "$JOB" "$JOB/round1" 5,15,25
$PY "$M/scripts/look.py" check "$JOB" "$JOB/round1"
```

1. **Faults.** Open every still at full size, one at a time. A sheet of thumbnails hides floating plates and blank textures. Mend everything that is broken.
2. **Detail.** Change nothing that works. For each picture improve the hero object, the emptiest layer and the props. Aim at the largest difference on the board.
3. **Again,** until the board no longer has one difference that jumps out. Then write the verdict SHOW in review.json.

The check compares fine detail with four accepted films. About one accepted frame in five is below its limits, mostly night, water and close views, so a low number may stay when you can say why. High numbers prove nothing: in the second test they were fine from the first round, while a clock was burnt white and a watch hid the clue. Only your eyes at full size found that.

Every round needs its own answers in review.json before you draw the next one. The form shows what you asked for last time. A round without a review does not count.

When you show the result, name the two weakest things yourself.

## 6. Mistakes already made

| Seen | Cause | Do this |
|---|---|---|
| Black object | `metal()` multiplies by vertex colour, the mesh had none | Build with `Part` or `kit`, or add a colour attribute |
| Empty print or sign | The picture loaded after the canvas had drawn | Load before ThreeCanvas mounts, with delayRender, as `ready` in skyline/Episode.tsx |
| Black corner in the sky | Flat backdrop, turned camera | A sky that goes all round |
| Terrace in the air | Nothing built under it | Build what carries it |
| Plate above its post, cork in the sky | Positions typed by eye | Compute the contact from the sizes of both parts |
| Lid opened into the building | Sign of the rotation | Draw one still half open |
| Subject outside the picture | Placed without the lens | `screen(point,lens(shot,frame))` gives its place, 0 to 1 |
| The payoff could not be seen | Pale object before a pale sky | Look at the picture in grey: the subject must differ from what is behind it |
| People like pegs in a view from above | Two shapes each, all alike | Give the nearest twenty a hat, a coat and a stride, keep the rest far away |
| Same place again and again | One good set, one camera side | Turn round, go inside, look up at the sky |
| Truck like a toy | Four rounded boxes | Take the truck in skyline |

## What this cannot do

Two runs never give the same film, not even with the same model. Packs give the same places, characters and materials. Story, staging, timing and judgement still come from you, so the user's look approval stays the real test.
