# The Hidden Spire, look pictures

Five approved look pictures of a film about New York in 1929, environment `skyline`. Read [the materials guide](../../engine-v2/MATERIALS.md) first.

![The approved pictures](../../engine-v2/skyline.jpg)

`tools/look.py` writes them: the ledge with the eagle, the needle over the city, the rival's roof, the workshop inside the crown, and the cast. Draw them in a fresh job. Silent audio is enough.

```bash
python "$M/scripts/episode.py" init "$JOB" --seconds 60 --environment skyline
(cd "$JOB" && npm install) && cp -r "$M/assets/examples/the-spire/." "$JOB/"
ffmpeg -f lavfi -i anullsrc=r=48000:cl=mono -t 5 -c:a pcm_s16le "$JOB/public/voice.wav" && cp "$JOB/public/voice.wav" "$JOB/public/foley.wav"
(cd "$JOB" && python tools/look.py)
python "$M/scripts/episode.py" compile "$JOB"
python "$M/scripts/stills.py" "$JOB" "$JOB/round1" 5,15,25,35,45
```

- **One size for everything.** One unit is 3.85 feet. Lid, flagpole and needle stand at 925, 927 and 1,046 feet, and a test checks it.
- **Known by its signs.** Stepped sunbursts, triangular windows, eagles at the corners.
- **Each picture has its own height.** Ledge, high above, rooftop, inside, eye level.

Do not reuse this story. Reuse the way it is built.
