# The Train That Never Came Out

A finished film to learn from: 52.7 seconds, 43 shots, environment `railway`. Read [the materials guide](../../engine-v2/MATERIALS.md) first.

| File | What it shows |
|---|---|
| script.txt | 211 words. Hook, two witnesses, a false answer, four tests, the reveal, a last line that turns danger on the detective |
| beats.md | Shots, clues and when each may be seen |
| scene.json | The compiled scene of the delivered film |
| tools/scene.py | How that scene was written: small helpers, one block per shot, poses as offsets from the hip |
| tools/foley.py | Every sound is synthesised and placed by frame, with footsteps from the motion code |
| voice/ | map.json fits the opening to the final voice, warp.json re-times the film. The recording itself is not included |

Draw it in a fresh job. Silent audio is enough for stills.

```bash
python "$M/scripts/episode.py" init "$JOB" --seconds 75.6333 --environment railway
(cd "$JOB" && npm install) && cp -r "$M/assets/examples/never-came-out/." "$JOB/"
ffmpeg -f lavfi -i anullsrc=r=48000:cl=mono -t 5 -c:a pcm_s16le "$JOB/public/voice.wav" && cp "$JOB/public/voice.wav" "$JOB/public/foley.wav"
python "$M/scripts/episode.py" compile "$JOB"
python "$M/scripts/stills.py" "$JOB" "$JOB/look" 5,30,60,100,175,640,1085,1366,1500
```

The scene has 2269 frames because it still holds the first opening. `state.cutin` plays the later one first, and `state.warp` turns the result into 1580 frames. A new film needs neither.

Do not reuse this story. Reuse the way it is built.
