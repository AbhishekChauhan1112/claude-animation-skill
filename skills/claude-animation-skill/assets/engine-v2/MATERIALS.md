# Real materials, light and moving machines

The standard for every new film since V2.4. It comes from The Train That Never Came Out, which its owner called the best film made with this skill, for its backgrounds and object textures above all.

![Frames from the finished film](materials.jpg)

The first look of the same film was refused as unfinished: rails without metal, an ordinary train, flat walls and stones. Each pair below shows that look on the left and the accepted one on the right. The characters did not change.

![Refused and accepted looks](materials-before-after.jpg)

**The rule in one line:** flat inked characters, inside a world where every surface behaves like the thing it is made of.

## What makes a surface look real

Colour alone never does it. Give every material four things. `railway/matter.tsx` builds all of them in code, with no image files.

1. **Relief.** One height field drives colour, bumps and gloss together, so a crack is dark, deep and dull in the same place. See `field`, `masonry`, `rock`, `timber`. Large walls also move real vertices (`relief`, `vaultRelief`), so their outline is uneven.
2. **Its own response to light.** Stone and wood have no metalness and high roughness. Metals have full metalness and need something to reflect.
3. **Something to reflect.** `Air` paints a small sky or tunnel with a few bright patches and gives it to the scene. Without it, metal turns grey or black. This was the single largest gain.
4. **Variation.** No two bricks, stones, planks or leaves share size, colour and angle. Damp patches are glossy, edges are worn pale, joints are deep.

| Material | Use | What sells it |
|---|---|---|
| Dressed or rough stone | `masonry(key,{rows,cols,joint,wet,rough})`, `relief`, `Blocks` | Bevelled blocks, deep joints, a few cracks, damp gloss |
| Brick | `masonry` with 20 rows and a small bevel | Fired-clay colour range, pale mortar |
| Polished metal | `metal('brass')`, `'chrome'`, `'steel'` in `Part` | Reflections and brushed gloss |
| Painted machine | `metal('enamel')` | Clear coat over saturated paint |
| Iron plate | `metal('iron')` | Dark, half dull, many rivets |
| Rails | `Rails` | True section with foot, web and head, bright worn top, rusty sides, plates and bolts |
| Gravel, leaves, grass | `Ballast` with kind stone, leaf or blade | Thousands of separate pieces with their own colour |
| Water | `Water`, `Puddle` in `Tunnel.tsx` | Moving ripples, mirror gloss, a deep colour. Pale water looks like ice |
| Cloth | `Cloth` in `Tunnel.tsx` | It moves: waves, a curl, light through it |

Build hero objects from many true parts. The engine has a domed door with hinges, handles and clamps, buffers, a coupling chain, lamps with hoods, pipes, rivets and moving rods. A box with a picture on it reads as unfinished however good the picture is.

## Light and lens

`railway/Lens.tsx` adds what a real lens sees: shading in corners and contacts, focus blur, glow around bright light and a soft limit for highlights.

- No ink lines on scenery. Only characters and the things they hold are drawn. The reference films do the same.
- One clear key light with soft shadows, a weak sky fill and warm practical lamps. A lamp that a character carries lights the stones around it.
- Air has depth. Use light haze outside and coloured haze inside.
- Lift colour on the scenery only. Characters mark themselves in alpha (`mark` in `Cast.tsx`), so their costumes stay the same in daylight and in a tunnel. Measure a costume in both places.
- Judge highlights at full size. Lamps and wet metal clip first.

## Characters in this world

Keep the pack's `Cast.tsx` shapes and change only the costume: a lopsided white head, uneven outline that is thin on the left and heavy on the lower right, gumdrop body, line arms that start on the body outline, ball hands. No head wider than 31 percent of the frame. Show whole figures and save close-ups for props.

## Everything must fit physically

Viewers notice these at once, and the owner of this film did each time. Measure them before showing anything.

- **Contact.** Wheels stand on the rails, not beside them. Give both sides of a contact one shared number (`RAIL`) and test it.
- **Clearance.** A vehicle must pass through its opening. The first tunnel was 2.73 high for coaches of 2.87. Write the outline of the moving thing, compute the gap to every opening (`gap`, `MOUTH`, `BORE`, `OUTLINE` in `rig.mjs`) and test it.
- **Touch.** Compute how far a fingertip is from the wall. The first try stopped 9 cm short.
- **Belief.** Ask how it would really be done. Gold does not ride in open wagons. It rides behind armour, and the audience sees it from inside.
- **Continuity.** A changed opening changes in every shot that shows it, including the distant view.
- **Speed.** A large object close to the lens stutters when it crosses the frame in under about ten frames. Slow the object or move the camera back.

`crop: true` on an actor switches the head-size check off. Use it only when no face is in the frame.

## Shape of the film

- The spectacle of the title gets time. The train has seven shots: engine, inside, whole train in the valley, coaches passing, close detail, darkness inside, last coach vanishing.
- Alternate outside and inside, wide and close, daylight and lamplight.
- Plant each clue as decoration first: flags mean opening day, smoke means the first train.
- Give the ending a second meaning for something already seen, and stop on it.
- Around 52 seconds has worked best. Plan the word count for that length. Speeding up a finished film is possible (`scripts/retime.py`), but it pushes the voice above the reference pace.

## Water, leaves and paper

The `island` pack adds an open sea and everything on it. It was made from the railway pack by the steps below.

![Frames from the island film](island.jpg)

| Material | Use | What sells it |
|---|---|---|
| Sea | `Sea` | Reflects the real scene, drawn a second time from below the surface. Shallows turn turquoise over sand, foam at every shore, a wake behind a moving ship |
| Sky and time of day | `Sky`, the table `TIME` | Sun, sky, fog, water and lamps change together for day, dawn, dusk and night |
| Jungle | `Jungle`, `Palm` | About 30,000 separate leaves over a dark core, feathered fronds, some of them dead |
| Painted steel | `Ship` with rocky 0 | Cliff texture as flat paint over rivets and seams, bare steel where the painters have not been |
| Cloth in wind | `Ribbon` | One size everywhere: on a neck, in the air, in a tree |
| Printed paper | `chartSheet` in `Chart.ts` | Soundings, contours, names, degree border, compass, worn folds. A simple cartoon map was refused |

- **Known things need their real detail.** Everybody knows what a map, a paper or a sign looks like. Draw the print, the names, the folds and the wear.
- **Draw a reflection wider than the picture.** Ripples look past the edge, and the last column of pixels turns into bars.
- **Use solid noise for skies.** Noise laid around a cylinder shows a seam where it meets itself.
- **Give one share name to one geometry.** `Part` keeps a shape by its share name. Two shapes under one name showed a propeller without blades.
- **Place a thing once.** A position used by two drawings, such as an island on the sea and on a chart, belongs in `rig.mjs`.

## A film in another setting

The railway pack is a set of parts, not a template for trains only.

1. Work in a clone of the repository. Copy `assets/engine-v2/railway` to a new folder and `railway.json` to a matching file. Set the environment name and cast in the JSON file.
2. Keep `matter.tsx`, `Lens.tsx`, `kit.tsx` and the drawing functions of `Cast.tsx`. Replace the sets, the vehicle and the props. Dress the cast for the story.
3. Describe the pack in `pack.json`: sets with their lights, appearances, moods, props and state keys. The compiler reads it. No change to engine.py is needed.
4. Put physical numbers in `rig.mjs` and assert them in `probes.mjs`. Copy the pattern of `tests/test_railway.py`.
5. Run `python scripts/register.py NAME`, then the tests.
6. Show one still of the main set beside a reference frame and get it accepted before animating anything.

## Tools

```bash
export ANIMATION_GL=angle-egl ANIMATION_TABS=2   # Linux with a GPU. Use angle on macOS. The default swangle works everywhere, slowly.
python "$M/scripts/probe.py" "$JOB"                              # every staging fault at once
python "$M/scripts/stills.py" "$JOB" "$JOB/look" 0,48,120,300     # a numbered sheet in seconds
python "$M/scripts/retime.py" "$JOB" 52.6                          # shorter film, same voice, nothing cut
python "$M/scripts/hires.py" "$JOB" final --width 1440             # 2K, resumable
```

Two GPU tabs were faster than six on a laptop, and six ran out of memory. Keep large working files off a memory-backed /tmp.

The complete scenes, sound scripts and shot plans are in the worked examples: [the train](../examples/never-came-out/README.md) and [the island](../examples/the-island/README.md).
