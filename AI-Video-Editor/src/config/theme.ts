export const theme = {
  bg: "#090d16",
  bgCard: "#111827",
  bgSurface: "#172033",
  border: "#26334d",
  text: "#f1f5f9",
  textMuted: "#94a3b8",
  accent: "#76b900", // CUDA green
  accentBlue: "#38bdf8",
  accentAmber: "#f59e0b",
  accentPurple: "#a78bfa",
  danger: "#f87171",
  fontSans: "Inter, system-ui, -apple-system, sans-serif",
  fontMono: "JetBrains Mono, Consolas, ui-monospace, monospace",
};

export const formats = {
  landscape: { width: 1920, height: 1080 },
  vertical: { width: 1080, height: 1920 },
  square: { width: 1080, height: 1080 },
  portrait: { width: 1080, height: 1350 },
} as const;
