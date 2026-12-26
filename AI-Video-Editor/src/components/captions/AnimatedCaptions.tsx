import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";

export interface WordCaption {
  word: string;
  start: number;
  end: number;
}

export type CaptionPreset =
  | "minimal"
  | "professional"
  | "bold"
  | "podcast"
  | "educational"
  | "word-by-word";

interface AnimatedCaptionsProps {
  captions: WordCaption[];
  preset?: CaptionPreset;
  fontSize?: number;
  color?: string;
  highlightColor?: string;
  bottomOffset?: number;
}

const presetStyles: Record<
  CaptionPreset,
  { bg: string; fontWeight: number; highlight: string; radius: number }
> = {
  minimal: { bg: "transparent", fontWeight: 500, highlight: "#38bdf8", radius: 0 },
  professional: { bg: "rgba(9,13,22,0.78)", fontWeight: 600, highlight: "#38bdf8", radius: 12 },
  bold: { bg: "rgba(0,0,0,0.65)", fontWeight: 800, highlight: "#76b900", radius: 14 },
  podcast: { bg: "rgba(15,23,42,0.85)", fontWeight: 700, highlight: "#f59e0b", radius: 16 },
  educational: { bg: "rgba(17,24,39,0.9)", fontWeight: 600, highlight: "#a78bfa", radius: 12 },
  "word-by-word": { bg: "rgba(9,13,22,0.72)", fontWeight: 800, highlight: "#76b900", radius: 14 },
};

export const AnimatedCaptions: React.FC<AnimatedCaptionsProps> = ({
  captions,
  preset = "professional",
  fontSize = 44,
  color = "#ffffff",
  highlightColor,
  bottomOffset = 140,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const now = frame / fps;
  const style = presetStyles[preset];
  const hi = highlightColor ?? style.highlight;

  if (!captions.length) return null;

  const activeIdx = captions.findIndex((w) => now >= w.start && now <= w.end);
  if (activeIdx === -1) return null;

  const windowSize = preset === "word-by-word" ? 1 : 6;
  const chunkStart = Math.floor(activeIdx / windowSize) * windowSize;
  const visible = captions.slice(chunkStart, chunkStart + windowSize);

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: bottomOffset,
        display: "flex",
        justifyContent: "center",
        padding: "0 7%",
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          maxWidth: "100%",
          background: style.bg,
          borderRadius: style.radius,
          padding: style.bg === "transparent" ? 0 : "12px 24px",
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: "8px 12px",
          fontSize,
          fontWeight: style.fontWeight,
          lineHeight: 1.25,
          textAlign: "center",
        }}
      >
        {visible.map((w, i) => {
          const isCurrent = chunkStart + i === activeIdx;
          return (
            <span
              key={`${w.word}-${chunkStart + i}`}
              style={{
                color: isCurrent ? hi : color,
                transform: isCurrent ? "scale(1.06)" : "scale(1)",
                display: "inline-block",
              }}
            >
              {w.word}
            </span>
          );
        })}
      </div>
    </div>
  );
};
