---
name: b-roll-integration
description: Overlay B-roll footage from public/b-roll/ onto primary video timelines with smooth fades.
---

# b-roll-integration

## Description
Overlay B-roll footage from public/b-roll/ onto primary video timelines with smooth fades.

## Activation Conditions
Activate when the user asks for tasks involving **b roll integration**.

## Required Tools
Remotion <OffthreadVideo>, <Sequence>

## Execution Instructions
```powershell
Layer <OffthreadVideo src={staticFile("b-roll/clip.mp4")} /> inside a timed <Sequence>
```

## Input Requirements
B-roll video files in public/b-roll/ and start/duration frames

## Output Requirements
Multi-layer composition with synchronized B-roll

## Error Handling
Mute B-roll audio by default unless explicitly requested.

## Usage Example
> "Cut to b-roll clip from seconds 8 to 12"
