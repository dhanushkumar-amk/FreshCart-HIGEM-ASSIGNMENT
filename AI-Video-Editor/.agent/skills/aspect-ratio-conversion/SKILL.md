---
name: aspect-ratio-conversion
description: Convert videos cleanly between 16:9 (1920x1080), 9:16 (1080x1920), 1:1 (1080x1080), and 4:5 (1080x1350).
---

# aspect-ratio-conversion

## Description
Convert videos cleanly between 16:9 (1920x1080), 9:16 (1080x1920), 1:1 (1080x1080), and 4:5 (1080x1350).

## Activation Conditions
Activate when the user asks for tasks involving **aspect ratio conversion**.

## Required Tools
Remotion compositions, FFmpeg

## Execution Instructions
```powershell
Select target preset in scripts/render.ps1 -Composition <Id> -Output output/out.mp4
```

## Input Requirements
Source video or composition and target aspect ratio

## Output Requirements
Properly framed export in output/

## Error Handling
Verify safe areas for text and captions after cropping.

## Usage Example
> "Convert a 16:9 YouTube explainer to 9:16 vertical Reel"
