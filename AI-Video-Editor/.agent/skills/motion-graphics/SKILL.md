---
name: motion-graphics
description: Build deterministic frame-based kinetic typography, diagrams, charts, counters, code blocks, and logo animations.
---

# motion-graphics

## Description
Build deterministic frame-based kinetic typography, diagrams, charts, counters, code blocks, and logo animations.

## Activation Conditions
Activate when the user asks for tasks involving **motion graphics**.

## Required Tools
Remotion, TypeScript, src/components/graphics/ & src/components/animations/

## Execution Instructions
```powershell
Import components from src/components/graphics/ using useCurrentFrame(), interpolate(), spring()
```

## Input Requirements
Typed props (data, labels, colors, durations)

## Output Requirements
Frame-deterministic React/Remotion motion graphics

## Error Handling
Never use CSS transitions or requestAnimationFrame; guard interpolate extrapolate ranges.

## Usage Example
> "Animate a CUDA grid-block-thread diagram"
