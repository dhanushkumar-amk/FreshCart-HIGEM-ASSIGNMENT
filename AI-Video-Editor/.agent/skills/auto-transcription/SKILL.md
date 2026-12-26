---
name: auto-transcription
description: Transcribe English or Tamil audio locally using Faster Whisper with word-level timestamps and GPU/CPU fallback.
---

# auto-transcription

## Description
Transcribe English or Tamil audio locally using Faster Whisper with word-level timestamps and GPU/CPU fallback.

## Activation Conditions
Activate when the user asks for tasks involving **auto transcription**.

## Required Tools
Python (.venv), faster-whisper, FFmpeg

## Execution Instructions
```powershell
.venv\Scripts\python.exe scripts/transcribe.py public/raw/input.mp4 --model small --language auto
```

## Input Requirements
Video or audio file, model size (tiny/base/small/medium), language (auto/en/ta)

## Output Requirements
transcripts/<name>.json, .srt, and .vtt

## Error Handling
Fall back to CPU int8 automatically if CUDA libraries are unavailable.

## Usage Example
> "Transcribe public/raw/talk.mp4 in Tamil with word timestamps"
