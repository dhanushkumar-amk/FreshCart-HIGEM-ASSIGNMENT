import { interpolate } from "remotion";

export const secToFrames = (sec: number, fps: number) => Math.round(sec * fps);

export const clampInterpolate = (
  frame: number,
  inputRange: [number, number],
  outputRange: [number, number],
) =>
  interpolate(frame, inputRange, outputRange, {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
