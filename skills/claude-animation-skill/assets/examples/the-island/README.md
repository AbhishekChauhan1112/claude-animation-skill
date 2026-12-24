# The Island That Wasn't There Yesterday

A finished film to learn from: 60 seconds, 45 shots, environment `island`. Sea, sky, a disguised warship, a floatplane and a printed chart, all drawn in code. Read [the materials guide](../../engine-v2/MATERIALS.md) first.

![Frames from the finished film](../../engine-v2/island.jpg)

| File | What it shows |
|---|---|
| script.txt | 209 words. A hook you can count on screen, a funny accident that becomes evidence, a wrong explanation, the reveal, and a last line that changes who won |
| beats.md | Shots, clues and when each may be seen |
| scene.json | The compiled scene of the delivered film |
| tools/scene.py | How that scene was written. The opening was staged for a draft voice, then `M` moves every cue to the final voice. The rest is written in final frames |
| tools/foley.py | Every sound is synthesised: radial engine, wind, surf, chain, ship engine, five aircraft slightly out of tune |
| voice/map.json | Draft frames against final frames. The recording itself is not included |

Draw it in a fresh job. Silent audio is enough for stills.

```bash
python "$M/scripts/episode.py" init "$JOB" --seconds 60 --environment island
(cd "$JOB" && npm install) && cp -r "$M/assets/examples/the-island/." "$JOB/"
ffmpeg -f lavfi -i anullsrc=r=48000:cl=mono -t 5 -c:a pcm_s16le "$JOB/public/voice.wav" && cp "$JOB/public/voice.wav" "$JOB/public/foley.wav"
python "$M/scripts/episode.py" compile "$JOB"
python "$M/scripts/stills.py" "$JOB" "$JOB/look" 6,118,258,345,384,940,1112,1190,1350,1540,1580,1722
```

## What made it work

- **One prop carries the story.** The red scarf is the only red thing before the chart is marked. It is lost by accident, proves the island moved, and ends on somebody else.
- **The clue is a picture, not a sentence.** Every true island has a beach and a turquoise shelf. The extra one has neither, from the first frame. The chart shows only deep soundings where he draws it.
- **The viewer can check the count.** `ISLES` in rig.mjs places the islands once. The sea, the shallows, the chart and the pencil numbers all read it.
- **The spectacle has silence.** 2.8 seconds without words while the island leaves, in three shots: across the moon, past his plane, away from above.

The ship and its disguise follow the escape of the Dutch minesweeper Abraham Crijnssen in 1942. The pilot, the scarf and the chart are invented, and no flags or insignia are shown.

Do not reuse this story. Reuse the way it is built.
