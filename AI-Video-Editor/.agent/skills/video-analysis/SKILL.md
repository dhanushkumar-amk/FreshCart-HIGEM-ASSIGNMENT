---
name: video-analysis
description: Analyze input videos with FFprobe, FFmpeg, OpenCV, and PySceneDetect to extract metadata, scenes, silence, audio levels, and frames.
---

# video-analysis

## Description
Analyze input videos with FFprobe, FFmpeg, OpenCV, and PySceneDetect to extract metadata, scenes, silence, audio levels, and frames.

## Activation Conditions
Activate when the user asks for tasks involving **video analysis**.

## Required Tools
FFprobe, FFmpeg, Python (.venv), OpenCV, PySceneDetect

## Execution Instructions
```powershell
.venv\Scripts\python.exe scripts/analyze_video.py public/raw/input.mp4
```

## Input Requirements
Video file path in public/raw/

## Output Requirements
metadata/<name>.analysis.json and representative frames in temp/frames/<name>/

## Error Handling
Verify input exists and FFprobe is on PATH; gracefully skip audio metrics if no audio track.

## Usage Example
> "Analyze public/raw/freshcart-demo.mp4"
