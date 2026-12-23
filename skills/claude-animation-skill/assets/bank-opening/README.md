# Approved opening study

This is the original bank sample, frames 0 through 149 at 30 fps. Open 018.png for the glance, 066.png for foot placement, architecture and silhouette, and 123.png for folded paper, grip and surface detail. These are native render frames. The full bank film changed rendering technique after this opening. Only the opening is a craft example.

Use this code as an alternate source within the same toolkit. After init, copy src/* here into JOB/src when starting from this example. Keep the initialized index.tsx, generated voice.json, words.json, local voice.wav, foley.wav and Lato. Use the same pass 12 setting. Adapt the example before rendering a new story. Its shot changes at 47 and 87, gesture timings, bank geometry, wardrobe and spacing are specific to that story.

- Acting.ts leads the head with a glance. Art.tsx paints the shaded character and thin drawn limbs.
- Walk.tsx and stride.mjs keep support positions in world coordinates. Recompute them on boats, moving platforms or stairs.
- Kraft.tsx and Bank.tsx show layered surfaces and physical folds. Inspect the handle or fold against the hand at the camera extremes.
- Lens.tsx uses depth-aware gathering. Check silhouettes for bleeding at the viewer's actual scale.
