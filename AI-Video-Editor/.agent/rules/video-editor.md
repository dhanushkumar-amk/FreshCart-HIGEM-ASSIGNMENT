# AI Video Editing Workspace Rules

Follow these rules for every video editing, transcription, motion graphics, and rendering task in this workspace:

1. **Never overwrite original videos.** Always read from `public/raw/` and write processed outputs to `public/processed/`, `temp/`, or `output/`.
2. **Always use frame-based animation.** In Remotion, use `useCurrentFrame()`, `interpolate()`, and `spring()`. Never use CSS animations/transitions or `requestAnimationFrame`.
3. **Always validate source media.** Run `scripts/analyze_video.py` before editing any footage to verify codec, resolution, frame rate, duration, and audio availability.
4. **Always maintain audio-video synchronization.** When trimming or removing silence, update caption timestamps alongside the cut list.
5. **Always check caption timing.** Verify SRT/VTT/JSON timestamps stay monotonic and within the video duration.
6. **Always use reusable components.** Compose videos from `src/components/`, `src/templates/`, and `src/utils/`.
7. **Avoid unnecessary dependencies.** Use installed Remotion, FFmpeg, FFprobe, and `.venv` Python packages first.
8. **Avoid paid services.** Keep the core workflow 100% local and open-source unless the user explicitly approves an external API.
9. **Never expose API keys.** Store optional config in `.env` (git-ignored), never in source files.
10. **Never execute untrusted downloaded scripts.** Inspect third-party skills before running them.
11. **Keep temporary files separate.** Put intermediates in `temp/`, analysis in `metadata/`, transcripts in `transcripts/`, and final exports in `output/`.
12. **Use meaningful filenames.** Example: `output/cuda-explainer.mp4`, `output/freshcart-reel-30s.mp4`.
13. **Validate output before reporting success.** Run `scripts/validate_video.py` on every rendered MP4.
14. **Report failures honestly.** Never claim a render or transcription succeeded unless the output file exists and passes validation.
