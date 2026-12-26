import React from "react";
import { AbsoluteFill } from "remotion";
import { theme } from "../config/theme";
import { AnimatedCaptions, type CaptionPreset, type WordCaption } from "../components/captions/AnimatedCaptions";
import { ProgressBar, SlideUp } from "../components/animations/MotionPrimitives";
import { GradientBg, LowerThird } from "../components/graphics/TechGraphics";

export interface TemplateProps {
  title: string;
  subtitle: string;
  captionPreset?: CaptionPreset;
  captions?: WordCaption[];
  accentColor?: string;
  [key: string]: unknown;
}

export const InstagramReel: React.FC<TemplateProps> = ({
  title,
  subtitle,
  captionPreset = "bold",
  captions = [],
  accentColor = theme.accent,
}) => (
  <GradientBg>
    <ProgressBar color={accentColor} height={8} />
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: 80, textAlign: "center" }}>
      <SlideUp>
        <div style={{ fontSize: 68, fontWeight: 800, lineHeight: 1.1, marginBottom: 24 }}>{title}</div>
      </SlideUp>
      <SlideUp delay={10}>
        <div style={{ fontSize: 34, color: theme.textMuted }}>{subtitle}</div>
      </SlideUp>
    </AbsoluteFill>
    <AnimatedCaptions captions={captions} preset={captionPreset} bottomOffset={220} fontSize={48} />
  </GradientBg>
);

export const YouTubeVideo: React.FC<TemplateProps> = ({
  title,
  subtitle,
  captionPreset = "professional",
  captions = [],
  accentColor = theme.accentBlue,
}) => (
  <GradientBg>
    <AbsoluteFill style={{ padding: 90, justifyContent: "space-between" }}>
      <SlideUp>
        <div style={{ fontSize: 64, fontWeight: 800 }}>{title}</div>
        <div style={{ fontSize: 28, color: theme.textMuted, marginTop: 12 }}>{subtitle}</div>
      </SlideUp>
      <LowerThird title={title} subtitle={subtitle} accent={accentColor} />
    </AbsoluteFill>
    <AnimatedCaptions captions={captions} preset={captionPreset} bottomOffset={80} fontSize={36} />
  </GradientBg>
);

export const LinkedInExplainer: React.FC<TemplateProps> = ({
  title,
  subtitle,
  accentColor = theme.accentBlue,
}) => (
  <GradientBg>
    <ProgressBar color={accentColor} />
    <AbsoluteFill style={{ padding: 84, justifyContent: "center", gap: 28 }}>
      <SlideUp>
        <div style={{ fontSize: 24, fontWeight: 700, color: accentColor }}>TECHNICAL EXPLAINER</div>
      </SlideUp>
      <SlideUp delay={8}>
        <div style={{ fontSize: 66, fontWeight: 800, lineHeight: 1.1 }}>{title}</div>
      </SlideUp>
      <SlideUp delay={16}>
        <div style={{ fontSize: 32, color: theme.textMuted, lineHeight: 1.4 }}>{subtitle}</div>
      </SlideUp>
    </AbsoluteFill>
  </GradientBg>
);

export const SaasProductDemo: React.FC<TemplateProps> = ({
  title,
  subtitle,
  accentColor = theme.accent,
}) => (
  <GradientBg>
    <AbsoluteFill style={{ padding: 90, justifyContent: "center", alignItems: "center", textAlign: "center", gap: 24 }}>
      <SlideUp>
        <div style={{ fontSize: 72, fontWeight: 800 }}>{title}</div>
      </SlideUp>
      <SlideUp delay={10}>
        <div style={{ fontSize: 32, color: theme.textMuted, maxWidth: 1000 }}>{subtitle}</div>
      </SlideUp>
      <SlideUp delay={18}>
        <div style={{ marginTop: 24, padding: "18px 42px", borderRadius: 999, background: accentColor, color: "#090d16", fontSize: 26, fontWeight: 800 }}>
          Get Started
        </div>
      </SlideUp>
    </AbsoluteFill>
  </GradientBg>
);

export const AiEducational: React.FC<TemplateProps> = ({
  title,
  subtitle,
  accentColor = theme.accentPurple,
}) => (
  <GradientBg>
    <ProgressBar color={accentColor} />
    <AbsoluteFill style={{ padding: 90, justifyContent: "center", gap: 28 }}>
      <SlideUp>
        <div style={{ fontSize: 24, fontWeight: 700, color: accentColor }}>AI &amp; GPU ARCHITECTURE</div>
      </SlideUp>
      <SlideUp delay={8}>
        <div style={{ fontSize: 70, fontWeight: 800, lineHeight: 1.08 }}>{title}</div>
      </SlideUp>
      <SlideUp delay={16}>
        <div style={{ fontSize: 30, color: theme.textMuted }}>{subtitle}</div>
      </SlideUp>
    </AbsoluteFill>
  </GradientBg>
);

export const PodcastClip: React.FC<TemplateProps> = ({
  title,
  subtitle,
  captionPreset = "podcast",
  captions = [],
  accentColor = theme.accentAmber,
}) => (
  <GradientBg>
    <ProgressBar color={accentColor} />
    <AbsoluteFill style={{ padding: 80, justifyContent: "space-between", alignItems: "center", textAlign: "center" }}>
      <SlideUp>
        <div style={{ fontSize: 28, fontWeight: 700, color: accentColor }}>PODCAST CLIP</div>
        <div style={{ fontSize: 56, fontWeight: 800, marginTop: 16 }}>{title}</div>
      </SlideUp>
      <div style={{ fontSize: 28, color: theme.textMuted }}>{subtitle}</div>
    </AbsoluteFill>
    <AnimatedCaptions captions={captions} preset={captionPreset} bottomOffset={240} fontSize={48} />
  </GradientBg>
);
