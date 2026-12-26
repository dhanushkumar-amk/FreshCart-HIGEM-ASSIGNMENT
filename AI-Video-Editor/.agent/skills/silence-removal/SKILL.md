---
name: silence-removal
description: Detect and remove silent intervals while maintaining A/V sync and updating caption timestamps.
---

# silence-removal

## Description
Detect and remove silent intervals while maintaining A/V sync and updating caption timestamps.

## Activation Conditions
Activate when the user asks for tasks involving **silence removal**.

## Required Tools
FFmpeg, Python (.venv)

## Execution Instructions
```powershell
.venv\Scripts\python.exe scripts/remove_silence.py public/raw/input.mp4 --output public/processed/no-silence.mp4
```

## Input Requirements
Source video with audio track, optional noise threshold and min silence duration

## Output Requirements
Trimmed video in public/processed/ and cut-map JSON in metadata/

## Error Handling
If video has no audio track, abort cleanly and report.

## Usage Example
> "Remove pauses longer than 0.6s from public/raw/talk.mp4"
