---
name: video-trimming
description: Trim, split, and merge video clips safely using FFmpeg without overwriting originals.
---

# video-trimming

## Description
Trim, split, and merge video clips safely using FFmpeg without overwriting originals.

## Activation Conditions
Activate when the user asks for tasks involving **video trimming**.

## Required Tools
FFmpeg, FFprobe

## Execution Instructions
```powershell
ffmpeg -y -ss 00:00:05 -to 00:00:35 -i public/raw/input.mp4 -c:v libx264 -c:a aac public/processed/trimmed.mp4
```

## Input Requirements
Source video path, start/end timestamps

## Output Requirements
Processed clip in public/processed/

## Error Handling
Check timestamps against ffprobe duration; never write to input path.

## Usage Example
> "Trim public/raw/input.mp4 from 0:05 to 0:35"
