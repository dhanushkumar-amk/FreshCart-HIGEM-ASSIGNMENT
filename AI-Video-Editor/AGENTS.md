# AI-Video-Editor Agent Instructions

Read `.agent/rules/video-editor.md`, `SKILLS.md`, and `WORKFLOWS.md` before editing or rendering videos.

- Keep original media in `public/raw/` untouched.
- Use Remotion (`src/`) for frame-based motion graphics and final composition rendering.
- Use the isolated Python venv (`.venv\Scripts\python.exe`) for analysis, transcription, scene detection, silence removal, audio processing, and output validation.
- Always run `scripts/validate_video.py` after rendering an MP4 and report honest verification results.
