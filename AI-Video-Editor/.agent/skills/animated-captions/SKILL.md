---
name: animated-captions
description: Render synchronized animated captions in Remotion using 6 presets with mobile safe-area wrapping.
---

# animated-captions

## Description
Render synchronized animated captions in Remotion using 6 presets with mobile safe-area wrapping.

## Activation Conditions
Activate when the user asks for tasks involving **animated captions**.

## Required Tools
Remotion, @remotion/captions, src/components/captions/

## Execution Instructions
```powershell
Use <AnimatedCaptions captions={data} preset="bold" /> inside a Remotion composition
```

## Input Requirements
JSON word-level caption array from transcripts/ and preset name

## Output Requirements
Rendered caption overlay synchronized frame-by-frame

## Error Handling
Clamp text width to 85% and keep inside mobile safe zones to avoid overflow.

## Usage Example
> "Add word-by-word animated captions to an Instagram Reel"
