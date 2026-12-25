# The Tape on the Door, object samples

Objects from a finished film about Watergate, environment `watergate`. Look here before building money, a television, an aircraft, a famous building, food or paper. Read [the materials guide](../../engine-v2/MATERIALS.md) first.

![Approved objects](../../engine-v2/watergate.jpg)

Code is in `assets/engine-v2/watergate/`. scene.json holds the settings, cameras and lights of the delivered film, so every object can be seen at work in it. Full pictures are in `samples/`.

| Object | Pictures | Code | In a scene |
|---|---|---|---|
| Money | [row](samples/banknotes-row.jpg), [close](samples/banknote-close.jpg) | `note(n)` in Seal.ts, `Bill` in Table.tsx | set table, `show: {bills: 1, deal: [5 frames], marks: [5 frames]}` |
| Television with a broadcast | [screen](samples/television-broadcast.jpg), [whole](samples/television-room.jpg) | `Television` in Motel.tsx, `news(f)` in News.ts | set motel. Channel name and ticker are texts in News.ts |
| President's plane | [ground](samples/presidential-plane-ground.jpg), [flying](samples/presidential-plane-flying.jpg) | `Jet` in Plane.tsx | set field. `fly` puts it in the air with its door shut |
| President's helicopter | [picture](samples/presidential-helicopter.jpg) | `Helicopter` in Lawn.tsx | set lawn, `rotor` turns the blades |
| White House | [night](samples/white-house-night.jpg) | `House`, `Fountain` in House.tsx | set house at night. The lawn shows it by day |
| Oval Office | [picture](samples/oval-office.jpg) | `Oval`, `Desk`, `Standard` in Oval.tsx, `seal`, `eagle`, `flagArt` in Seal.ts | set oval, day or night |
| President's outfit | [picture](samples/president-outfit.jpg) | `president` in Cast.tsx | appearance nixon |
| Cheeseburger | [whole](samples/cheeseburger-whole.jpg), [bitten](samples/cheeseburger-bitten.jpg) | `Burger`, `Crumbs` in Burger.tsx | set diner, `burger: {id, bites: [2 frames], turn}` |
| Telephone, hidden microphone | [picture](samples/telephone-microphone.jpg) | `Phone`, `Handset`, `Coil` in Lobby.tsx, `Bug` in Table.tsx | set table, `show: {bug}`, scene.json at 1130 |
| Address book with a turning page | [picture](samples/address-book.jpg) | `Book` in Lobby.tsx, `Page` in Table.tsx, `addressBook` in Paper.ts | `show: {book: 1, flip: [from, to]}` |
| Handwriting that writes itself | [picture](samples/handwritten-log.jpg) | `logWriting`, `write` in Paper.ts | `show: {log: 1, write: [[frame, 0], [frame, 1]]}` |
| Car, early 1970s | [picture](samples/car-1970s.jpg) | `Car` in Car.tsx | set avenue, `car: {x, lit}` |
| Office with frosted glass | [picture](samples/office-1972.jpg) | `Office`, `Desk` in Office.tsx | set office |
| Stairwell, steel door, clock | [stairs](samples/stairwell.jpg), [door](samples/door-tape-torchlight.jpg), [clock](samples/wall-clock.jpg) | Stairs.tsx, `Leaf`, `Tape` in Garage.tsx, `Clock` in Lobby.tsx | sets stairs, garage, lobby |

Draw the samples again, all or some of the printed frames:

```bash
python "$M/scripts/look.py" start "$JOB" --environment watergate      # add --modules OLD_JOB/node_modules, or run npm install in the job
python "$M/assets/examples/the-tape/tools/samples.py" "$JOB"
python "$M/scripts/episode.py" compile "$JOB"
python "$M/scripts/stills.py" "$JOB" "$JOB/samples" 490,1096,1480
```

## What made them real

The first television, notes, White House and plane were refused as too plain.

- **Money.** Engraved border, portrait oval, two seals, green serial numbers, small print, folds and fibres. The numbers run on from note to note.
- **Television.** Bulged glass with a highlight, scan lines, wooden cabinet, dials, speaker cloth, aerial. The screen shows a real programme with a photograph, a channel name and a ticker, never a drawing.
- **Aircraft.** Outline and paint of the real machine, rows of windows, lettering, seal, engines, wheels, stairs with a rail. The skin reflects the sky.
- **Buildings and rooms.** What people remember: the curved front, the columns, lit windows, the fountain. Inside, the curved wall, gold curtains, panelled desk and the eagle on the rug.
- **Food.** Every layer is modelled. A bite cuts through all of them, shows crumb and torn meat, and drops crumbs.

## Taking one into another pack

1. Copy the file and the files it imports. Merge matter.tsx and kit.tsx with those of the new pack, never overwrite them.
2. Take its set from `SETS` and `LOOK` in Episode.tsx and its sizes from rig.mjs (`JET`, `HELI`, `OVAL`, `DOOR`). `NOTE` is in Table.tsx.
3. Change names, lettering, numbers and colours to the new story.

## Limits

- The notes are props. They say FOR MOTION PICTURE USE ONLY and show an invented face. Keep both.
- The man on the screen is Douglas Edwards of CBS in 1952, a real person. Wikimedia Commons lists the photograph as public domain in the United States, see `anchor-source.txt` beside it in the pack's public folder. Crop and tone it only. Never put invented news beside him.
- Plane, helicopter and car were looked at from the sides in these pictures only. Check every other side before showing it. The White House was only seen from the south lawn.

Do not reuse this story. Reuse the objects and the way they are built.
