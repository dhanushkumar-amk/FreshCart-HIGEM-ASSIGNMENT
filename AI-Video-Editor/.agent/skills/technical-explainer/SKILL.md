---
name: technical-explainer
description: Generate animated technical explainer videos (CUDA, AI, architecture, code) directly from text prompts.
---

# technical-explainer

## Description
Generate animated technical explainer videos (CUDA, AI, architecture, code) directly from text prompts.

## Activation Conditions
Activate when the user asks for tasks involving **technical explainer**.

## Required Tools
Remotion, src/templates/AiEducational.tsx, src/templates/LinkedInExplainer.tsx

## Execution Instructions
```powershell
Author scene config and render via npm run render
```

## Input Requirements
Topic, duration, scene storyboard, optional narration

## Output Requirements
Rendered MP4 explainer in output/

## Error Handling
Keep diagrams legible with strong dark-mode contrast and clean spacing.

## Usage Example
> "Create a 20-second explainer on CUDA threads, blocks, and grids"
