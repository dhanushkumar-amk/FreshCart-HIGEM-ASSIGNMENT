---
name: video-validation
description: Validate rendered MP4 files for codec, duration, resolution, frame rate, audio stream, and non-zero size.
---

# video-validation

## Description
Validate rendered MP4 files for codec, duration, resolution, frame rate, audio stream, and non-zero size.

## Activation Conditions
Activate when the user asks for tasks involving **video validation**.

## Required Tools
FFprobe, FFmpeg, Python (.venv)

## Execution Instructions
```powershell
.venv\Scripts\python.exe scripts/validate_video.py output/cuda-explainer.mp4
```

## Input Requirements
Rendered MP4 path and optional expected width/height/min duration

## Output Requirements
Validation JSON report in metadata/ and pass/fail exit code

## Error Handling
Exit non-zero if file is missing, corrupted, or mismatches expected dimensions.

## Usage Example
> "Validate output/cuda-explainer.mp4"
