import React from "react";
import { theme } from "../../config/theme";
import { SlideUp } from "../animations/MotionPrimitives";

export const GradientBg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div
    style={{
      width: "100%",
      height: "100%",
      background: `radial-gradient(circle at 80% 15%, rgba(118,185,0,0.14), transparent 45%), radial-gradient(circle at 15% 85%, rgba(56,189,248,0.12), transparent 45%), ${theme.bg}`,
      color: theme.text,
      fontFamily: theme.fontSans,
      position: "relative",
      overflow: "hidden",
    }}
  >
    {children}
  </div>
);

export const LowerThird: React.FC<{ title: string; subtitle: string; accent?: string }> = ({
  title,
  subtitle,
  accent = theme.accent,
}) => (
  <SlideUp delay={6}>
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 16,
        background: "rgba(17,24,39,0.9)",
        border: `1px solid ${theme.border}`,
        borderLeft: `5px solid ${accent}`,
        borderRadius: 12,
        padding: "14px 24px",
      }}
    >
      <div>
        <div style={{ fontSize: 28, fontWeight: 700, color: theme.text }}>{title}</div>
        <div style={{ fontSize: 18, color: theme.textMuted }}>{subtitle}</div>
      </div>
    </div>
  </SlideUp>
);

export const CodeBlock: React.FC<{ code: string; title?: string }> = ({ code, title }) => (
  <div
    style={{
      background: "#0d1117",
      border: `1px solid ${theme.border}`,
      borderRadius: 14,
      overflow: "hidden",
      fontFamily: theme.fontMono,
    }}
  >
    {title && (
      <div
        style={{
          padding: "10px 18px",
          fontSize: 16,
          color: theme.textMuted,
          borderBottom: `1px solid ${theme.border}`,
          background: "#161b22",
        }}
      >
        {title}
      </div>
    )}
    <pre
      style={{
        margin: 0,
        padding: 22,
        fontSize: 22,
        lineHeight: 1.55,
        color: "#e2e8f0",
        whiteSpace: "pre-wrap",
      }}
    >
      {code}
    </pre>
  </div>
);

export const StatCard: React.FC<{ label: string; value: string; accent?: string }> = ({
  label,
  value,
  accent = theme.accent,
}) => (
  <div
    style={{
      background: theme.bgCard,
      border: `1px solid ${theme.border}`,
      borderRadius: 16,
      padding: "24px 28px",
      minWidth: 220,
    }}
  >
    <div style={{ fontSize: 18, color: theme.textMuted, marginBottom: 8 }}>{label}</div>
    <div style={{ fontSize: 42, fontWeight: 800, color: accent }}>{value}</div>
  </div>
);
