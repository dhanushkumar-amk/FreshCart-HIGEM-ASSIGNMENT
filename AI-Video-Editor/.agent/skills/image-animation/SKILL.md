---
name: image-animation
description: Animate still images with smooth Ken Burns zoom, pan, and reveal effects in Remotion.
---

# image-animation

## Description
Animate still images with smooth Ken Burns zoom, pan, and reveal effects in Remotion.

## Activation Conditions
Activate when the user asks for tasks involving **image animation**.

## Required Tools
Remotion <Img>, interpolate(), src/components/animations/

## Execution Instructions
```powershell
Use <KenBurnsImage src={staticFile("images/shot.png")} direction="in" />
```

## Input Requirements
Image file in public/images/, zoom factor, duration

## Output Requirements
Smooth deterministic pan/zoom animation

## Error Handling
Pre-scale image inside overflow-hidden frame to prevent black edges during pan.

## Usage Example
> "Animate product screenshots for a SaaS demo"
