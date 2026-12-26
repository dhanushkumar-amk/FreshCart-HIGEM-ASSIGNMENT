---
description: Natural language workflow to edit existing footage into a polished video with captions, silence removal, zooms, and transitions.
---

# Natural Language Video Editing Workflow

When given a prompt like:
> "Edit the video in `public/raw/input.mp4` into a 30-second Instagram reel with animated captions, silence removal, smooth zooms and professional transitions."

Execute these steps in order:

1. **Locate source media** inside `public/raw/` and confirm it exists.
2. **Analyze metadata** using `.\.venv\Scripts\python.exe scripts/analyze_video.py <input>` (saves to `metadata/`).
3. **Extract & process audio** if audio stream exists (`scripts/process_audio.py`).
4. **Transcribe** using `.\.venv\Scripts\python.exe scripts/transcribe.py <input>` (saves JSON/SRT/VTT to `transcripts/`).
5. **Identify candidate highlights** from the actual transcript text and detected scenes (`scripts/detect_scenes.py`). Never guess highlights without inspecting the transcript and representative frames (`scripts/extract_frames.py`).
6. **Create an editing plan** (cuts, silence removals, template, captions preset, target resolution/FPS).
7. **Select template** from `src/templates/` (InstagramReel, YouTubeVideo, LinkedInExplainer, SaasProductDemo, AiEducational, PodcastClip).
8. **Process media** into `public/processed/` (never overwrite `public/raw/`).
9. **Generate/configure Remotion composition** in `src/compositions/` and register in `src/Root.tsx`.
10. **Synchronize captions** using updated timestamps after any silence removal or trimming.
11. **Apply frame-based animations** (`interpolate`, `spring`, `@remotion/transitions`).
12. **Preview** via `npm run dev` (Remotion Studio).
13. **Render** via `.\scripts\render.ps1 -Composition <Id> -Output output/<name>.mp4`.
14. **Validate** via `.\.venv\Scripts\python.exe scripts/validate_video.py output/<name>.mp4`.
15. **Report** the verified output path, duration, resolution, file size, and any limitations.
