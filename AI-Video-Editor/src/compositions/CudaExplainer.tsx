import React from "react";
import { AbsoluteFill, interpolate, Sequence, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { theme } from "../config/theme";
import { clampInterpolate } from "../utils/timing";
import { GradientBg, StatCard } from "../components/graphics/TechGraphics";
import { ProgressBar, SlideUp } from "../components/animations/MotionPrimitives";

const IntroScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame: frame - 10, fps, config: { damping: 14, stiffness: 120 } });
  return (
    <AbsoluteFill style={{ padding: 100, justifyContent: "center", gap: 40 }}>
      <SlideUp>
        <div style={{ fontSize: 22, fontWeight: 700, letterSpacing: 2, color: theme.accent }}>
          NVIDIA CUDA ARCHITECTURE
        </div>
        <div style={{ fontSize: 78, fontWeight: 800, lineHeight: 1.05, marginTop: 14 }}>
          How CUDA Parallel<br />Computing Works
        </div>
        <div style={{ fontSize: 30, color: theme.textMuted, marginTop: 18 }}>
          Turning thousands of lightweight threads into massive throughput.
        </div>
      </SlideUp>
      <div style={{ display: "flex", gap: 28, transform: `scale(${interpolate(pop, [0, 1], [0.92, 1])})`, opacity: clampInterpolate(frame, [10, 26], [0, 1]) }}>
        <StatCard label="CPU Cores" value="8 – 16" accent={theme.accentBlue} />
        <StatCard label="GPU CUDA Cores" value="2,560+" accent={theme.accent} />
        <StatCard label="Execution Model" value="SIMT" accent={theme.accentPurple} />
      </div>
    </AbsoluteFill>
  );
};

const GridScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const blocks = [0, 1, 2, 3];
  return (
    <AbsoluteFill style={{ padding: 90, justifyContent: "center", alignItems: "center", gap: 36 }}>
      <SlideUp>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: 22, fontWeight: 700, color: theme.accentBlue }}>STEP 1 · THE CUDA GRID</div>
          <div style={{ fontSize: 58, fontWeight: 800, marginTop: 8 }}>A Grid organizes many Blocks</div>
        </div>
      </SlideUp>
      <div
        style={{
          padding: 36,
          borderRadius: 24,
          border: `3px dashed ${theme.accentBlue}`,
          background: "rgba(56,189,248,0.06)",
          display: "grid",
          gridTemplateColumns: "repeat(2, 290px)",
          gap: 28,
        }}
      >
        {blocks.map((b) => {
          const s = spring({ frame: frame - 10 - b * 8, fps, config: { damping: 14, stiffness: 130 } });
          return (
            <div
              key={b}
              style={{
                height: 150,
                borderRadius: 16,
                background: theme.bgCard,
                border: `2px solid ${b === 0 ? theme.accent : theme.border}`,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                transform: `scale(${interpolate(s, [0, 1], [0.7, 1])})`,
                opacity: clampInterpolate(frame, [10 + b * 8, 22 + b * 8], [0, 1]),
              }}
            >
              <div style={{ fontSize: 28, fontWeight: 800, color: b === 0 ? theme.accent : theme.text }}>
                Block ({b % 2}, {Math.floor(b / 2)})
              </div>
              <div style={{ fontSize: 18, color: theme.textMuted, marginTop: 6 }}>blockIdx.x = {b % 2}</div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

const BlockThreadsScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const threads = Array.from({ length: 8 }, (_, i) => i);
  return (
    <AbsoluteFill style={{ padding: 90, justifyContent: "center", alignItems: "center", gap: 38 }}>
      <SlideUp>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: 22, fontWeight: 700, color: theme.accent }}>STEP 2 · INSIDE A BLOCK</div>
          <div style={{ fontSize: 58, fontWeight: 800, marginTop: 8 }}>Each Block runs parallel Threads</div>
        </div>
      </SlideUp>
      <div
        style={{
          padding: 40,
          borderRadius: 24,
          border: `3px solid ${theme.accent}`,
          background: "rgba(118,185,0,0.06)",
          display: "grid",
          gridTemplateColumns: "repeat(4, 210px)",
          gap: 24,
        }}
      >
        {threads.map((t) => {
          const s = spring({ frame: frame - 8 - t * 5, fps, config: { damping: 14, stiffness: 140 } });
          return (
            <div
              key={t}
              style={{
                height: 130,
                borderRadius: 14,
                background: theme.bgCard,
                border: `2px solid ${theme.border}`,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                transform: `scale(${interpolate(s, [0, 1], [0.65, 1])})`,
                opacity: clampInterpolate(frame, [8 + t * 5, 18 + t * 5], [0, 1]),
              }}
            >
              <div style={{ fontSize: 24, fontWeight: 800, color: theme.accent }}>T{t}</div>
              <div style={{ fontSize: 16, color: theme.textMuted, fontFamily: theme.fontMono }}>threadIdx.x = {t}</div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

const ParallelArrayScene: React.FC = () => {
  const frame = useCurrentFrame();
  const A = [2, 5, 1, 8, 4, 7, 3, 6];
  const B = [9, 3, 6, 2, 5, 1, 4, 7];
  const computePct = clampInterpolate(frame, [35, 95], [0, 1]);
  const done = computePct >= 0.99;

  return (
    <AbsoluteFill style={{ padding: 90, justifyContent: "center", alignItems: "center", gap: 34 }}>
      <SlideUp>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: 22, fontWeight: 700, color: theme.accentAmber }}>STEP 3 · PARALLEL EXECUTION</div>
          <div style={{ fontSize: 56, fontWeight: 800, marginTop: 8, fontFamily: theme.fontMono }}>
            C[i] = A[i] + B[i]
          </div>
        </div>
      </SlideUp>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(8, 128px)", gap: 16, textAlign: "center" }}>
        {A.map((a, i) => (
          <div key={i} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ fontSize: 16, color: theme.textMuted, fontFamily: theme.fontMono }}>T{i}</div>
            <div style={{ padding: "18px 0", borderRadius: 12, background: theme.bgCard, border: `1px solid ${theme.border}`, fontSize: 28, fontWeight: 700 }}>
              {a}
            </div>
            <div style={{ fontSize: 24, color: theme.accentAmber, fontWeight: 800 }}>+</div>
            <div style={{ padding: "18px 0", borderRadius: 12, background: theme.bgCard, border: `1px solid ${theme.border}`, fontSize: 28, fontWeight: 700 }}>
              {B[i]}
            </div>
            <div style={{ height: 4, borderRadius: 99, background: theme.border, overflow: "hidden" }}>
              <div style={{ width: `${computePct * 100}%`, height: "100%", background: theme.accent }} />
            </div>
            <div
              style={{
                padding: "20px 0",
                borderRadius: 12,
                background: done ? "rgba(118,185,0,0.18)" : theme.bgSurface,
                border: `2px solid ${done ? theme.accent : theme.border}`,
                fontSize: 30,
                fontWeight: 800,
                color: done ? theme.accent : theme.textMuted,
              }}
            >
              {done ? a + B[i] : "…"}
            </div>
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

const SummaryScene: React.FC = () => (
  <AbsoluteFill style={{ padding: 100, justifyContent: "center", alignItems: "center", textAlign: "center", gap: 28 }}>
    <SlideUp>
      <div style={{ fontSize: 24, fontWeight: 700, letterSpacing: 2, color: theme.accent }}>RESULT</div>
      <div style={{ fontSize: 74, fontWeight: 800, lineHeight: 1.08, marginTop: 12 }}>
        8 additions completed<br />simultaneously
      </div>
      <div style={{ fontSize: 30, color: theme.textMuted, marginTop: 22 }}>
        Grid → Blocks → Threads = Massive GPU Parallelism
      </div>
    </SlideUp>
  </AbsoluteFill>
);

export const CudaExplainer: React.FC = () => (
  <GradientBg>
    <ProgressBar color={theme.accent} height={6} />
    <Sequence from={0} durationInFrames={105}>
      <IntroScene />
    </Sequence>
    <Sequence from={105} durationInFrames={105}>
      <GridScene />
    </Sequence>
    <Sequence from={210} durationInFrames={105}>
      <BlockThreadsScene />
    </Sequence>
    <Sequence from={315} durationInFrames={165}>
      <ParallelArrayScene />
    </Sequence>
    <Sequence from={480} durationInFrames={120}>
      <SummaryScene />
    </Sequence>
  </GradientBg>
);
