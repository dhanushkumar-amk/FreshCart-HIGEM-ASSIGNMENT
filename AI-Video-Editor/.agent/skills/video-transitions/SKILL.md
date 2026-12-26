---
name: video-transitions
description: Add smooth fade, crossfade, slide, and wipe transitions between Remotion scenes.
---

# video-transitions

## Description
Add smooth fade, crossfade, slide, and wipe transitions between Remotion scenes.

## Activation Conditions
Activate when the user asks for tasks involving **video transitions**.

## Required Tools
Remotion, @remotion/transitions, src/components/transitions/

## Execution Instructions
```powershell
Use <TransitionSeries> with fade(), slide(), or wipe() presentations
```

## Input Requirements
Scene sequences and transition duration in frames

## Output Requirements
Smooth frame-accurate scene transitions

## Error Handling
Ensure transition duration never exceeds the shortest adjacent scene.

## Usage Example
> "Add crossfade transitions between explainer scenes"
