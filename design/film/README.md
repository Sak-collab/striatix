# The scroll film

The hero and label sections scrub through pre-rendered frames of a 3D tub (`public/film/`).

- `striatix_tub.blend` is the scene (in a scene called **Striatix**). Frames 1-200 are film one
  (drop, lid off, dive into the powder), 201-270 are film two (orbit to the dose panel).
- `label.png` is the tub label, made by `label.py` (needs ffmpeg). If you open the .blend
  and the label is pink, relink the image to `design/film/label.png`.
- Change the label or doses: edit `label.py`, run `python3 design/film/label.py design/film`,
  then re-render.

Render (EEVEE, about 15 s a frame on an M1), then convert to WebP:

```bash
/Applications/Blender.app/Contents/MacOS/Blender -b design/film/striatix_tub.blend -S Striatix -o /tmp/striatix/f_ -a
sh scripts/film-frames.sh /tmp/striatix
```
