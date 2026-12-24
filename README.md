# claude-animation-skill V2.5

![Frames from the island film](skills/claude-animation-skill/assets/engine-v2/island.jpg)

V2.5 adds the island pack: an open sea with real reflections, true islands, a warship disguised as one, a floatplane, a pier, a harbour, a printed sea chart and four times of day. The [island film](skills/claude-animation-skill/assets/examples/the-island/README.md) is a second complete example, and `scripts/probe.py` lists every staging fault of a scene at once.

![Frames from a film made with the V2.4 materials](skills/claude-animation-skill/assets/engine-v2/materials.jpg)

V2.4 adds real materials: stone and brick with relief, metal that reflects, loose gravel, leaves and grass, running water, moving cloth, a lens with soft shading and glow, and a full railway set. Read the [materials guide](skills/claude-animation-skill/assets/engine-v2/MATERIALS.md) and the [worked example](skills/claude-animation-skill/assets/examples/never-came-out/README.md).

[V2.3 framing comparison](skills/claude-animation-skill/assets/engine-v2/FRAMING.md) shows the slimmer standing rig, shot framing and projection checks in fresh jobs.

Three cooperating skills for making original, narrated 1080 × 1920 shorts in Three.js and Remotion. The agent writes and stages each story. The Python tools prepare a project, generate local speech, align words, render, verify every frame and enforce the approval sequence.

## Engine first

[V2.2 face study](skills/claude-animation-skill/assets/engine-v2/FACE.md) covers the shared cheek and chin contour, measurements and visual comparison. The topic picker and scene schema remain unchanged.

[Engine guide](skills/claude-animation-skill/ENGINE.md) · [Ferryman scene data](skills/claude-animation-skill/assets/engine-v2/ferryman.json) · [District example](skills/claude-animation-skill/assets/engine-v2/district.json)

New jobs use protected Three.js components, JSON staging, deterministic frame probes and per-render provenance. Pick an environment with `init --environment railway`, `island`, `harbor` or `district`. New settings are packs described by a pack.json, see the materials guide. Run `compile` after scene edits. The packs support specific environments and mechanics. See the engine guide for limitations and extension tests.

## Required review workflow

Claude and Codex follow the same [production contract](skills/claude-animation-skill/WORKFLOW.md). Study the [approved opening](skills/claude-animation-skill/assets/bank-opening/README.md) and [regression cases](skills/claude-animation-skill/CASEBOOK.md). The workflow now requires three distinct reviewed sample renders, native reference pairs, event decisions, audio and shot observations, the user’s approval and a separately reviewed full export. Checks validate evidence and file identity. Visual judgment and actual consent remain human responsibilities. No tool guarantees identical artistic results.

Legacy approvals do not satisfy this workflow. Preserve old projects and initialize a fresh V2 job. Transfer the approved inputs and run fresh calibrations. The installer copies files, so existing host copies need updating too. Run `python install.py claude --update` or `python install.py codex --update` for an existing complete installation. This preserves the old folders outside the active skills directory. Reconcile local edits from the printed backup and start a fresh session. Never mix versions.

## Install

Use Python 3.11+, FFmpeg and ffprobe, Node 20+, npm, and a WebGL2-capable Chromium runtime. Remotion may download its browser. From the repository root on Linux or macOS run the installer for the host you use.

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
python install.py claude
# For Codex
python install.py codex
```

The installer copies all three sibling directories into ~/.claude/skills or ~/.agents/skills. For project scope append `--root /path/to/project`. Existing skill folders are preserved and installation stops on a collision. Keep the virtual environment available to the agent. Start a new session if necessary.

- [Claude Code](https://code.claude.com/docs/en/skills) — type `/claude-animation-skill`.
- [Codex](https://developers.openai.com/codex/skills/) — type `$claude-animation-skill` or choose it from `/skills`.
- Use claude-animation-script or claude-animation-check directly for writing or independent review.

## Voice setup

Set PIPER_MODEL to an absolute .onnx path with its matching .onnx.json beside it. For example, after checking voice licensing, download a local English voice in a directory outside the repository.

```bash
mkdir -p "$HOME/piper-voices"
python -m piper.download_voices --download-dir "$HOME/piper-voices" en_US-lessac-low
export PIPER_MODEL="$HOME/piper-voices/en_US-lessac-low.onnx"
```

Faster Whisper downloads small.en on first use unless --offline is selected. Alternative local speech inputs are eSpeak NG or a pre-recorded WAV. [ElevenLabs conversion](https://elevenlabs.io/docs/api-reference/text-to-speech/convert) is optional for the final recording only. The command reads ELEVENLABS_API_KEY and ELEVENLABS_VOICE_ID from the environment. It sends the script to ElevenLabs only when explicitly invoked after sample approval with the separate consent flag. Never store credentials here.

## Workflow and evidence

1. [Production](skills/claude-animation-skill/SKILL.md) asks for duration, shows [120 numbered topics](skills/claude-animation-script/scripts/topics.py), waits for a topic and then offers story ideas within that topic. Pick an idea to begin scripting. Custom topics are welcome. It documents every CLI command, sample approval and full delivery.
2. [Writing](skills/claude-animation-script/SKILL.md) uses the [script formula](skills/claude-animation-script/references/SCRIPT_FORMULA.md), word timings and 20 individual script reviews.
3. [Visual recipe](skills/claude-animation-skill/references/STYLE_BIBLE.md) separates measured distributions from choices in the [editable pass 12 film](skills/claude-animation-skill/assets/film/README.md). The [frame index](skills/claude-animation-skill/assets/reference_frames/index.csv) identifies each native PNG.
4. [Review](skills/claude-animation-check/SKILL.md) combines the 38,110-frame dataset, event crops, side-by-side inspection and the [depth and contour study](skills/claude-animation-check/references/depth/Review.md). Historical snapshots under references/history include code from passes 1–12. Gzip tables can be read with pandas.read_csv. Earlier processing instructions are superseded.
5. The agent shows the checked sample. User acceptance unlocks full production. A changed voice requires renewed sample review. The CLI records the agent's attestation of consent. It cannot independently authenticate a chat reply.

`scripts/probe.py` lists staging faults, `scripts/stills.py` draws chosen frames in seconds, `scripts/hires.py` renders an approved film in 2K in resumable pieces, and `scripts/retime.py` shortens a finished film with voice, picture and captions together. Set ANIMATION_GL to angle-egl on Linux with a GPU or angle on macOS. The default swangle needs no GPU and is slow for the new materials.

Run `python -m unittest discover -s tests` from the repository root to check integrity and workflow gates. Use fresh job and pass names. Run `python skills/claude-animation-skill/scripts/episode.py --help` for arguments.

## Distribution

The repository contains reference stills, transcriptions and measurements. Verify redistribution rights before publishing. The original 20 MP4s, voice models, private keys, installed packages and rendered videos are excluded. Full visual comparisons require the source MP4s. The supplied example includes a Lato license. Review the applicable terms for voices, fonts, dependencies and Remotion for your use.
