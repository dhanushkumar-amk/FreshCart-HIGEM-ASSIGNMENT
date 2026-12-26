import React from "react";
import { Img, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { clampInterpolate } from "../../utils/timing";

export const FadeIn: React.FC<{
  children: React.ReactNode;
  delay?: number;
  duration?: number;
}> = ({ children, delay = 0, duration = 18 }) => {
  const frame = useCurrentFrame();
  const opacity = clampInterpolate(frame, [delay, delay + duration], [0, 1]);
  return <div style={{ opacity }}>{children}</div>;
};

export const SlideUp: React.FC<{
  children: React.ReactNode;
  delay?: number;
  distance?: number;
}> = ({ children, delay = 0, distance = 36 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const progress = spring({ frame: frame - delay, fps, config: { damping: 16, stiffness: 120 } });
  const y = interpolate(progress, [0, 1], [distance, 0]);
  const opacity = clampInterpolate(frame, [delay, delay + 14], [0, 1]);
  return (
    <div style={{ opacity, transform: `translateY(${y}px)` }}>
      {children}
    </div>
  );
};

export const KenBurnsImage: React.FC<{
  src: string;
  direction?: "in" | "out";
  style?: React.CSSProperties;
}> = ({ src, direction = "in", style }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const scale =
    direction === "in"
      ? clampInterpolate(frame, [0, durationInFrames], [1, 1.12])
      : clampInterpolate(frame, [0, durationInFrames], [1.12, 1]);
  return (
    <div style={{ overflow: "hidden", width: "100%", height: "100%", ...style }}>
      <Img
        src={src}
        style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${scale})` }}
      />
    </div>
  );
};

export const ProgressBar: React.FC<{ color?: string; height?: number }> = ({
  color = "#76b900",
  height = 6,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const pct = clampInterpolate(frame, [0, durationInFrames - 1], [0, 100]);
  return (
    <div
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        height,
        background: "rgba(255,255,255,0.12)",
      }}
    >
      <div style={{ width: `${pct}%`, height: "100%", background: color }} />
    </div>
  );
};

export const Counter: React.FC<{
  from?: number;
  to: number;
  duration?: number;
  suffix?: string;
  style?: React.CSSProperties;
}> = ({ from = 0, to, duration = 45, suffix = "", style }) => {
  const frame = useCurrentFrame();
  const val = Math.round(clampInterpolate(frame, [0, duration], [from, to]));
  return (
    <span style={style}>
      {val.toLocaleString()}
      {suffix}
    </span>
  );
};
