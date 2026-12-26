# Available Skills (15 Core Capabilities)

All custom workspace skills live in `.agent/skills/<name>/SKILL.md`:

1. `video-analysis` — Extract metadata, codecs, aspect ratio, scenes, silence, audio levels, and frames.
2. `video-trimming` — Trim, split, and merge clips safely without overwriting originals.
3. `silence-removal` — Detect and remove silent intervals while resyncing caption timestamps.
4. `auto-transcription` — Faster Whisper transcription (GPU + CPU fallback) for English & Tamil with word timestamps.
5. `animated-captions` — Synchronized Remotion captions with 6 presets and safe-area wrapping.
6. `motion-graphics` — Frame-based kinetic text, diagrams, counters, code blocks, and charts.
7. `video-transitions` — Fade, slide, crossfade, and wipe transitions via `@remotion/transitions`.
8. `audio-processing` — Extraction, loudness normalization, clipping detection, fades, and balancing.
9. `background-music` — Safe mixing of user-provided/licensed background music with voice ducking.
10. `b-roll-integration` — Layering B-roll clips with timing alignment and transitions.
11. `image-animation` — Smooth Ken Burns zoom, pan, and reveal animations for still images.
12. `aspect-ratio-conversion` — Converting between `16:9`, `9:16`, `1:1`, and `4:5` export formats.
13. `technical-explainer` — Generating animated technical explainers (CUDA, ML, architecture) from text.
14. `video-rendering` — Rendering MP4 (H.264 + AAC) at 30/60 FPS with GPU/CPU fallback.
15. `video-validation` — Post-render validation of streams, duration, resolution, black frames, and file integrity.
