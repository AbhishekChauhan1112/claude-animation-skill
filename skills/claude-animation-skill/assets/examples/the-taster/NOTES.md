# The Emperor's Taster

A finished film to learn from: 60 seconds, 40 shots, environment `palace`. A throne hall, a feast, a prison cell and a drop of mercury, all drawn in code. Read [the materials guide](../../engine-v2/MATERIALS.md) first.

![Frames from the finished film](../../engine-v2/palace.jpg)

| File | What it shows |
|---|---|
| script.txt | 204 words. A hook that contradicts itself, three tests that each remove one explanation, one better question, and an ending that repeats the opening |
| beats.md | Shots, clues and when each may be seen |
| scene.json | The compiled scene of the delivered film |
| tools/opening.py | The approved opening, written against the draft voice |
| tools/scene.py | Moves the opening to the final voice with `M`, then writes the rest in final frames. Run it to rebuild scene.json and cuts.json |
| tools/foley.py | Every sound is synthesised: chopsticks, chewing, a falling crown, halberds, a cell door, a glassy roll for the mercury |
| voice/map.json | Draft frames against final frames. The recording itself is not included |

Draw it in a fresh job. Silent audio is enough for stills.

```bash
python "$M/scripts/episode.py" init "$JOB" --seconds 60 --environment palace
(cd "$JOB" && npm install) && cp -r "$M/assets/examples/the-taster/." "$JOB/"
ffmpeg -f lavfi -i anullsrc=r=48000:cl=mono -t 5 -c:a pcm_s16le "$JOB/public/voice.wav" && cp "$JOB/public/voice.wav" "$JOB/public/foley.wav"
python "$M/scripts/episode.py" compile "$JOB"
python "$M/scripts/stills.py" "$JOB" "$JOB/look" 14,63,180,222,300,372,520,775,933,1054,1140,1226,1395,1770
```

## What made it work

- **The clue is on the table from the first frame.** The box stands beside the cup. The chopsticks taste everything and pass over it.
- **Each test is one gesture.** Offer a bowl, stir with silver, drain a cup. The taster's appetite is the running joke and the proof.
- **The test and the answer are the same metal.** Silver chopsticks find nothing. Liquid silver was the poison.
- **The ending is the opening.** Same line, same camera, same dishes, another man in the chair. Only the taster knows.
- **The spectacle has silence.** The drop rolls for over two seconds without a word, and one small obstacle gives it something to do.
- **Death stays light.** He topples out of sight behind the table and his crown lands on the duck. The execution is a march, never an act.

## True and invented

Several Tang emperors are recorded as dying from elixirs of immortality made with mercury. Muzong executed the alchemists blamed for his father's death, then took elixirs himself and died of them. Silver was trusted to show poison, though it misses most of them. The taster, the tests and the single night are invented, and no emperor is named.

Do not reuse this story. Reuse the way it is built.
