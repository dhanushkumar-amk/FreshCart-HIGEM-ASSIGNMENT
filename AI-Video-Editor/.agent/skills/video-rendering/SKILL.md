---
name: video-rendering
description: Render Remotion compositions to MP4 (H.264 + AAC) at 30/60 FPS with configurable quality and CPU fallback.
---

# video-rendering

## Description
Render Remotion compositions to MP4 (H.264 + AAC) at 30/60 FPS with configurable quality and CPU fallback.

## Activation Conditions
Activate when the user asks for tasks involving **video rendering**.

## Required Tools
Remotion CLI, FFmpeg

## Execution Instructions
```powershell
powershell -ExecutionPolicy Bypass -File scripts/render.ps1 -Composition CudaExplainer -Output output/cuda-explainer.mp4
```

## Input Requirements
Composition ID, output path, FPS, CRF, codec

## Output Requirements
Validated MP4 file inside output/

## Error Handling
Verify output file exists and size > 0 before returning success.

## Usage Example
> "Render CudaExplainer to output/cuda-explainer.mp4 at 30 FPS"
