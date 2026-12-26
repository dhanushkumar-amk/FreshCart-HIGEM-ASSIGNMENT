---
name: background-music
description: Mix user-provided or properly licensed background music with voiceover balancing and fade-in/fade-out.
---

# background-music

## Description
Mix user-provided or properly licensed background music with voiceover balancing and fade-in/fade-out.

## Activation Conditions
Activate when the user asks for tasks involving **background music**.

## Required Tools
FFmpeg, Remotion <Audio>

## Execution Instructions
```powershell
ffmpeg -i voice.wav -i public/music/bg.mp3 -filter_complex "[1:a]volume=0.15[m];[0:a][m]amix=inputs=2:duration=first" out.mp3
```

## Input Requirements
Voice track and licensed music file from public/music/

## Output Requirements
Balanced audio mix in public/audio/

## Error Handling
Never download copyrighted music; duck music volume under speech.

## Usage Example
> "Mix public/music/ambient.mp3 at 15% volume under narration"
