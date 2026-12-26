---
name: audio-processing
description: Extract audio, normalize loudness, detect clipping, and apply fades using FFmpeg and librosa.
---

# audio-processing

## Description
Extract audio, normalize loudness, detect clipping, and apply fades using FFmpeg and librosa.

## Activation Conditions
Activate when the user asks for tasks involving **audio processing**.

## Required Tools
FFmpeg, Python (.venv), librosa, soundfile

## Execution Instructions
```powershell
.venv\Scripts\python.exe scripts/process_audio.py public/raw/input.mp4 --normalize
```

## Input Requirements
Video or audio file

## Output Requirements
Processed audio in public/audio/ and metrics JSON in metadata/

## Error Handling
Report clearly if source has no audio track; prevent peak clipping above 0 dBFS.

## Usage Example
> "Normalize voiceover loudness and check for clipping"
