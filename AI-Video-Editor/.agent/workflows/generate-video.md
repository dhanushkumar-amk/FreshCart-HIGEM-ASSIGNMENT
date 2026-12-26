---
description: Generate a polished animated explainer video from a text prompt without requiring raw footage or paid APIs.
---

# Text-to-Video Animated Explainer Workflow

When given a prompt like:
> "Create a 30-second animated video explaining how CUDA threads, blocks and grids work."

Execute these steps in order:

1. **Draft script & timing** (scene-by-scene beats mapped to exact frame counts at 30 FPS).
2. **Design storyboard** (visual hierarchy, dark/light technical palette, diagram transitions).
3. **Define typed scene props** in `src/compositions/` or `src/templates/`.
4. **Build deterministic frame-based diagrams** using `src/components/graphics/` and `src/components/animations/`.
5. **Add readable text overlays & kinetic titles** with safe margins.
6. **Optionally mix user-provided voice-over or music** from `public/audio/` or `public/music/`.
7. **Register composition** in `src/Root.tsx`.
8. **Typecheck** (`npm run typecheck`) and preview in Remotion Studio (`npm run dev`).
9. **Render** to `output/<name>.mp4` via `scripts/render.ps1`.
10. **Validate** with `scripts/validate_video.py output/<name>.mp4`.
11. **Report** the final verified file path, duration, resolution, and file size.
