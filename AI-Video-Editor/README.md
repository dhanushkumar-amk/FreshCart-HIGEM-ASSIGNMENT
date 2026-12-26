# AI Video Editing Workspace

A complete, local, open-source AI video editing & motion graphics workspace built with **Remotion 4**, **React**, **TypeScript**, **FFmpeg**, **FFprobe**, and **Python** (Faster Whisper, PySceneDetect, OpenCV, MoviePy, librosa, soundfile).

Zero paid APIs are required for the core workflow.

## Quick Commands (PowerShell)

```powershell
cd AI-Video-Editor

# Verify environment & installed Python/Node tools
npm run check

# Open Remotion Studio preview
npm run dev

# Analyze a video (metadata, scenes, silence, frames)
.\.venv\Scripts\python.exe scripts/analyze_video.py public/raw/freshcart-demo.mp4 --extract-frames

# Transcribe English or Tamil with Faster Whisper (GPU + CPU fallback)
.\.venv\Scripts\python.exe scripts/transcribe.py public/raw/input.mp4 --model small --language auto

# Remove silent pauses safely (writes to public/processed/, never overwrites originals)
.\.venv\Scripts\python.exe scripts/remove_silence.py public/raw/input.mp4 --output public/processed/clean.mp4

# Render the 20-second CUDA Explainer demo
npm run render:cuda

# Render any composition
powershell -ExecutionPolicy Bypass -File scripts/render.ps1 -Composition InstagramReel -Output output/reel.mp4

# Validate rendered output
.\.venv\Scripts\python.exe scripts/validate_video.py output/cuda-explainer.mp4

# Typecheck & run automated tests
npm run typecheck
npm test
```

## Available Templates

| Composition ID | Resolution | FPS | Purpose |
|---|---|---|---|
| `CudaExplainer` | 1920 × 1080 | 30 | 20s animated CUDA Grid → Block → Thread parallel computing explainer |
| `InstagramReel` | 1080 × 1920 | 30 | Vertical reel with bold captions & progress bar |
| `YouTubeVideo` | 1920 × 1080 | 30 | Landscape video with lower thirds & captions |
| `LinkedInExplainer` | 1080 × 1350 | 30 | Portrait technical explainer |
| `SaasProductDemo` | 1920 × 1080 | 30 | Product showcase & call-to-action |
| `AiEducational` | 1920 × 1080 | 30 | Neural network / GPU / AI architecture explainer |
| `PodcastClip` | 1080 × 1920 | 30 | Vertical podcast clip with animated captions |

## Caption Presets

`minimal` · `professional` · `bold` · `podcast` · `educational` · `word-by-word`

## GPU & CPU Fallback

- **Faster Whisper** tries `cuda` (`float16`) first on your NVIDIA RTX 3050 (8 GB) and automatically falls back to `cpu` (`int8`) if CUDA runtime DLLs are unavailable.
- **Remotion** renders locally via FFmpeg/Chromium with CPU fallback.

## Skills, Rules & Workflows

- Rules: `.agent/rules/video-editor.md`
- Workflows: `.agent/workflows/edit-video.md`, `.agent/workflows/generate-video.md`
- 15 custom skills: `.agent/skills/<name>/SKILL.md` (indexed in `SKILLS.md`)

## Example Natural Language Prompts

- `"Edit public/raw/freshcart-demo.mp4 into a 30-second Instagram Reel with bold animated captions and a progress bar."`
- `"Analyze public/raw/freshcart-demo.mp4 and extract 6 representative frames."`
- `"Transcribe public/raw/input.mp4 in Tamil and English with word-level timestamps."`
- `"Create a 30-second animated explainer showing how transformer self-attention works."`
