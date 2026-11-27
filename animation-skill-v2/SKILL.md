---
name: animation
description: Make a finished animated video (MP4) in the style of the user's reference images. Reads the references, decides which rendering technique can reach that style (procedural drawing, a mesh-warp rig of the user's own artwork, or a hybrid), animates independent elements with organic motion, synthesises music and effects, renders, and proves quality with measured evidence (fidelity, motion maps, close-up strips) before the full film. Use for "/animation", "animate this", "make an animated video", "make an animation about X", "turn this style into a video", "bring this painting to life".
---

# animation (v2): a film in the reference's own style, with proof

Version 2 of this skill comes from an audit of a failed run. The lessons that changed it:

1. **Drawing a painterly reference with canvas shapes cannot match it.** Vector paths plus brush-stroke noise
   give flat "cut paper" figures (measured: hard edges and no painted form). Pick the technique from the
   style, not by habit (step 2).
2. **Cut-out layers with hand masks leave halos, and moving them leaves holes and doubled edges.** A dense
   mesh that *deforms the whole picture* with soft weight maps has neither.
3. **A camera move over a still is not animation.** Measured on the old run: 44 % of pixels never changed
   with the camera locked. Every element that a viewer reads (face, eyes, hair, cloth, ears, tail, light)
   needs its own deformer and its own motion.
4. **Looping sines read as mechanical.** Drive motion with story beats, damped springs (anticipation,
   overshoot, settle) and value noise (turbulence). Integrate speeds, do not multiply time by a changing speed.
5. **Code that runs is not proof of quality.** Every round ends with images and numbers (step 8).

The tools sit next to this file (`SKILL_DIR`):
- `scripts/render.mjs` (video / audio / join), `scripts/sheet.mjs` (contact sheet or still). Both launch
  Chromium with `--allow-file-access-from-files` and SwiftShader WebGL, so WebGL pages can load textures from disk.
- `template.html` (2D canvas seek contract), `template-audio.html` (OfflineAudioContext).
- `examples/living-painting/`: a complete mesh-warp rig of a painting (WebGL2), with `make_rig.py` that builds
  the plate and weight maps, beats driven by springs and noise, snow layers passing behind and in front of the
  figures, and the matching sound page. Start from it whenever the technique is "rig".
- `tools/capture.mjs` (full-size frames at chosen times, with debug queries), `tools/motion.py` (motion audit:
  frozen-pixel share, per-region motion energy over time), `tools/strip.py` (close-up strips of key beats).
  The Python tools need `python3` with `numpy` and `Pillow`.

## 0. Check the machine (once)
`node --version` (18+), `ffmpeg -version`, `python3 -c "import numpy, PIL"`. If `scripts/node_modules` is
missing, run `npm install` in `scripts` (Playwright). If a Playwright is already installed system-wide, link it
instead of downloading another (`ln -s <global>/node_modules/playwright scripts/node_modules/playwright`).
Smoke test: `node scripts/render.mjs video template.html --width 540 --height 960 --out <project>/out/smoke.mp4`.
Check WebGL2 once (`examples/living-painting` renders a frame, or query `UNMASKED_RENDERER_WEBGL`): on machines
without a GPU it is SwiftShader, about 2 frames a second at 1080 x 1920 for a 60k-vertex mesh.

## 1. Brief
References (look at every one), topic, length (default 30 s), format (default 9:16, 1080 x 1920, 30 fps).
Ask whether the user's own artwork may be animated directly (it usually is the point when they hand you a
painting). Project folder: `animation-<slug>/` with `out/`.

## 2. Read the style, then choose the technique (do not skip)
Write `style.md` with numbers: palette (5-8 hex with roles), edge quality, texture (grain, spatter, brush),
light (direction, warmth, rim), depth layers, detail density, motion feel. Then classify and choose:

| Reference looks like | Why | Technique |
|---|---|---|
| Flat vector, cut paper, minimal geometric, pixel art, simple cel shapes | Shapes are the style; code reproduces them exactly | **Procedural** 2D canvas (`template.html`). Build subjects from many parts. |
| Painterly raster: gouache, oil, watercolour, detailed anime key art, photo-real illustration | Thousands of strokes and painted form; code shapes look like cut paper next to it | **Rig** the artwork itself (`examples/living-painting`): mesh warp with weight maps, plus procedural atmosphere (snow, rain, dust, light, fog) drawn in the reference's mark-making. |
| Painterly reference but the story needs new poses, new characters or new places | One image only has one pose and one view | **Hybrid**: rig what exists, add procedural elements in the bible's palette and texture, keep them in light, fog, silhouette or distance where their lower detail does not show. Tell the user this limit up front. |
| Several references of one character in different poses | Poses exist | Rig each pose; cut between them on motion. |

State the choice and the reason to the user in two lines. If the user wants something the technique cannot
do (a painted character walking, a new camera angle on a painted subject), say so before building.

## 3. Shot list with beats (`shots.md`, `timeline.js`)
Shots of 2-5 s. For each: subject, camera, the **beat** (what changes: someone hears, turns, blinks, the wind
hits, the light arrives), handover by motion, sound. Put beat times in `timeline.js`; both the picture and the
sound pages read them. Something beautiful and moving within the first 2 s.

## 4a. Procedural picture (`film.html` from `template.html`)
The v1 rules still hold: seek contract (`window.FILM`, `window.seek(f)`, time only from `f`, seeded randomness,
design units, `window.ready`), closed-form particles, many parts per subject, lit subjects, depth, no fades.

## 4b. Rig picture (`film.html` from `examples/living-painting`)
1. **Plate**: the artwork at 2x (Lanczos) as one texture. If the frame needs more than the artwork has, extend it
   (mirror + blur + strokes sampled from the artwork) and colour-match the seam per column; better, frame the
   shots inside the artwork.
2. **Weight maps** (`make_rig.py`): trace polygons on a coordinate grid image of the artwork (draw the grid,
   look at it, read off points), feather them (4-25 px), and pack them into **RGB** PNGs, never alpha (the browser
   can drop colour under alpha 0). One channel per deformer: cloth, hair, head, ears, tail, bag, body (breath),
   fur, eyes (blinks), figure mask, depth.
3. **Deformers** in the vertex shader on a 6 px grid: rotations about a pivot blended by weight (heads, ears,
   tails, bags: the neck bends instead of breaking), travelling waves that grow toward the free end (cloth),
   noise displacement (hair, fur), scale about the feet (breathing), small depth parallax. Blinks in the fragment
   shader: inside the eye mask sample the lid skin just above.
4. **Controllers** in JS: beats -> `spring()` / `impulse()` (closed form), wind = envelope + `noise1` turbulence,
   phases and distances integrated over sub-frames at load time (deterministic, independent of seek order).
5. **Atmosphere**: particles made from the artwork's own mark-making (gouache dabs, dry-brush dashes), in three
   depths; the far layer is cut by the figure mask (a second render pass) so it passes *behind* the figures.
   Wind is shown by density that follows the gust, not by uniform lines (uniform lines read as ruler-drawn rain).
6. **Texture sampling**: no mipmaps on the 2x plate (measured: mipmaps cut fine detail to ~45 % of the
   reference; linear sampling keeps 83-92 %). Avoid strong full-frame colour grades: they drift saturation away
   from the reference (measured +26 % on the old run).
7. Keep debug queries in every page: `cam=fixed` (locks the camera), `fx=off` (no particles or overlays),
   `rig=off` (no deformation). The audit depends on them.

## 5. Sound (`audio.html` from `template-audio.html`)
Bed changes on beats, wind follows the same gust envelope as the picture, effects on beats, about 12 dB under
the effects, fades at the ends. `node scripts/render.mjs audio audio.html --out out/music.wav`.

## 6. Test scene before the film (required)
Render one 5-10 s scene that contains the hardest beats, at full size, with sound. Do not render the whole
film until this scene passes step 7.

## 7. Prove quality (every round; write the numbers down)
1. **Contact sheet**: `node scripts/sheet.mjs out/test.mp4 --every 0.5 --out out/sheet.png`. Look at it.
2. **Close-up strip of the beats**: `node tools/capture.mjs film.html out/frames/r1 1.0,1.75,4.4 "&cam=fixed"`
   then `python3 tools/strip.py out/frames/r1 out/strip.png` (edit the crop boxes). Look at faces, eyes, hands,
   cloth edges at full size: stretching, smears next to moving cloth, doubled edges, popping.
3. **Motion audit**: render with `?cam=fixed&fx=off`, then
   `python3 tools/motion.py out/fixed.mp4 out/motion.png "title"`. Targets: frozen pixels under ~10 %; every
   readable element has motion energy; the energy curves show the beats (peaks where the story says), not a flat hum.
4. **Fidelity** (rig and hybrid): crop the same region from the reference and a frame at the same scale; compare
   sharpness (Laplacian variance), mean saturation and contrast. Targets: sharpness at 80 % or more of the
   reference, saturation and contrast within 10 %.
5. Write a defect list with times, fix, re-render the test scene, repeat. Stop when the list is empty or after
   three rounds, and tell the user what is still weak.

## 8. Render the film and deliver
Render shot by shot (`--start/--end`), join with the sound, run step 7 once more on the full film, export
`out/<topic>.mp4` (H.264, yuv420p, AAC, faststart). Give the path, length, the sheet and the evidence images, the
remaining weaknesses, and offer one round of changes.

## Known limits (say them when they apply)
- No generative image model: a rigged painting can bend, breathe, blink, sway and catch light, but cannot turn
  around, walk, or show a new angle. New poses must be procedural (lower detail) or come from more references.
- One reference = one composition; extending the frame beyond the artwork is synthetic and must stay out of focus.
- Hand-traced masks are approximate; automatic segmentation (for example rembg / a U2-Net ONNX model) is far more
  precise but needs a model download that may be blocked by policy. Ask before installing anything.
- CPU WebGL (SwiftShader) renders a 30 s 1080 x 1920 rig in about 7-8 minutes on 4 cores.

## Troubleshooting
- `SecurityError ... texImage2D ... cross-origin`: the page loads images from disk into WebGL; use this version
  of the scripts (flag) or embed the images as data URLs in a script.
- Halos or dark fringes around cut-outs: alpha resized against black; keep colour under transparent pixels, or
  use the rig (no cut-outs).
- Frames differ between renders: something reads the clock or unseeded randomness.
