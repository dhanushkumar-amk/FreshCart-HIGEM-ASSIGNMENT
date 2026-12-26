import React from "react";
import {
  AbsoluteFill,
  Audio,
  OffthreadVideo,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import { ProgressBar, SlideUp } from "../components/animations/MotionPrimitives";
import { AnimatedCaptions, type WordCaption } from "../components/captions/AnimatedCaptions";
import { clampInterpolate } from "../utils/timing";

const BRAND = "#0c831f";
const BG = "#07110b";

const Backdrop: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(circle at 82% 18%, rgba(12,131,31,0.28), transparent 46%), radial-gradient(circle at 12% 82%, rgba(34,197,94,0.14), transparent 45%), ${BG}`,
      fontFamily: "Inter, system-ui, -apple-system, sans-serif",
      color: "#f8fafc",
      overflow: "hidden",
    }}
  >
    {children}
  </AbsoluteFill>
);

const ClipScene: React.FC<{
  src: string;
  badge: string;
  title: string;
  subtitle: string;
}> = ({ src, badge, title, subtitle }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const zoom = clampInterpolate(frame, [0, durationInFrames], [1, 1.045]);

  return (
    <Backdrop>
      <AbsoluteFill
        style={{
          padding: "56px 96px 110px",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            borderRadius: 24,
            overflow: "hidden",
            border: "2px solid rgba(198,233,202,0.28)",
            boxShadow: "0 28px 80px rgba(0,0,0,0.55)",
            background: "#0f172a",
            position: "relative",
          }}
        >
          <OffthreadVideo
            src={staticFile(src)}
            muted
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              transform: `scale(${zoom})`,
            }}
          />
          <div
            style={{
              position: "absolute",
              inset: 0,
              background:
                "linear-gradient(180deg, rgba(7,17,11,0.0) 65%, rgba(7,17,11,0.72) 100%)",
              pointerEvents: "none",
            }}
          />
          <div style={{ position: "absolute", left: 32, bottom: 28 }}>
            <SlideUp delay={6}>
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 10,
                  background: "rgba(7,17,11,0.88)",
                  border: "1px solid rgba(198,233,202,0.3)",
                  borderLeft: `5px solid ${BRAND}`,
                  borderRadius: 12,
                  padding: "12px 22px",
                }}
              >
                <div>
                  <div
                    style={{
                      fontSize: 14,
                      fontWeight: 700,
                      color: "#4ade80",
                      letterSpacing: 1.2,
                      textTransform: "uppercase",
                    }}
                  >
                    {badge}
                  </div>
                  <div style={{ fontSize: 28, fontWeight: 800, color: "#ffffff" }}>
                    {title}
                  </div>
                  <div style={{ fontSize: 17, color: "#cbd5e1" }}>{subtitle}</div>
                </div>
              </div>
            </SlideUp>
          </div>
        </div>
      </AbsoluteFill>
    </Backdrop>
  );
};

const IntroScene: React.FC = () => (
  <Backdrop>
    <AbsoluteFill
      style={{
        justifyContent: "center",
        alignItems: "center",
        textAlign: "center",
        padding: 120,
      }}
    >
      <SlideUp>
        <div
          style={{
            display: "inline-block",
            padding: "10px 24px",
            borderRadius: 999,
            background: "rgba(12,131,31,0.22)",
            border: "1px solid rgba(74,222,128,0.45)",
            color: "#86efac",
            fontSize: 22,
            fontWeight: 700,
            letterSpacing: 1.5,
            marginBottom: 28,
          }}
        >
          FULL-STACK GROCERY PLATFORM
        </div>
        <div style={{ fontSize: 112, fontWeight: 800, letterSpacing: -3, lineHeight: 1.02 }}>
          Fresh<span style={{ color: "#4ade80" }}>Cart</span>
        </div>
        <div style={{ fontSize: 34, color: "#cbd5e1", marginTop: 22, maxWidth: 960 }}>
          Fresh groceries, exact-pack recipe planning, and smart budget swaps.
        </div>
      </SlideUp>
    </AbsoluteFill>
  </Backdrop>
);

const OutroScene: React.FC = () => (
  <Backdrop>
    <AbsoluteFill
      style={{
        justifyContent: "center",
        alignItems: "center",
        textAlign: "center",
        padding: 120,
      }}
    >
      <SlideUp>
        <div style={{ fontSize: 96, fontWeight: 800, letterSpacing: -2 }}>
          Fresh<span style={{ color: "#4ade80" }}>Cart</span>
        </div>
        <div style={{ fontSize: 32, color: "#cbd5e1", marginTop: 18 }}>
          Fresh groceries, smartly planned.
        </div>
        <div
          style={{
            display: "inline-flex",
            gap: 16,
            marginTop: 34,
            fontSize: 20,
            fontWeight: 600,
            color: "#86efac",
          }}
        >
          <span>Next.js 16</span>
          <span>•</span>
          <span>Prisma &amp; PostgreSQL</span>
          <span>•</span>
          <span>Auth.js</span>
          <span>•</span>
          <span>shadcn/ui</span>
        </div>
      </SlideUp>
    </AbsoluteFill>
  </Backdrop>
);

const captions: WordCaption[] = [
  { word: "Meet", start: 3.0, end: 3.6 },
  { word: "FreshCart,", start: 3.6, end: 4.5 },
  { word: "a", start: 4.5, end: 4.8 },
  { word: "modern", start: 4.8, end: 5.5 },
  { word: "grocery", start: 5.5, end: 6.3 },
  { word: "store.", start: 6.3, end: 7.4 },
  { word: "Browse", start: 8.6, end: 9.4 },
  { word: "the", start: 9.4, end: 9.7 },
  { word: "clean", start: 9.7, end: 10.4 },
  { word: "storefront", start: 10.4, end: 11.4 },
  { word: "&", start: 11.4, end: 11.7 },
  { word: "aisles.", start: 11.7, end: 12.8 },
  { word: "Shop", start: 17.5, end: 18.2 },
  { word: "100", start: 18.2, end: 19.0 },
  { word: "real-photo", start: 19.0, end: 20.1 },
  { word: "groceries", start: 20.1, end: 21.1 },
  { word: "with", start: 21.1, end: 21.5 },
  { word: "filters.", start: 21.5, end: 22.8 },
  { word: "Turn", start: 26.5, end: 27.2 },
  { word: "recipes", start: 27.2, end: 28.2 },
  { word: "into", start: 28.2, end: 28.7 },
  { word: "exact-pack", start: 28.7, end: 30.0 },
  { word: "lists.", start: 30.0, end: 31.4 },
  { word: "Track", start: 36.2, end: 36.9 },
  { word: "budget,", start: 36.9, end: 37.9 },
  { word: "smart", start: 37.9, end: 38.7 },
  { word: "swaps", start: 38.7, end: 39.5 },
  { word: "&", start: 39.5, end: 39.8 },
  { word: "checkout.", start: 39.8, end: 41.2 },
  { word: "Full", start: 45.2, end: 45.9 },
  { word: "admin", start: 45.9, end: 46.7 },
  { word: "analytics", start: 46.7, end: 47.9 },
  { word: "&", start: 47.9, end: 48.2 },
  { word: "order", start: 48.2, end: 48.9 },
  { word: "details.", start: 48.9, end: 50.5 },
];

export const FreshCartShowcase: React.FC = () => {
  // Total frames with 15-frame transitions:
  // 180 + 300 + 300 + 300 + 300 + 300 + 210 - (6 * 15) = 1890 - 90 = 1800 frames (60.0s @ 30fps)
  const T = 15;
  return (
    <AbsoluteFill style={{ background: BG }}>
      <Audio src={staticFile("audio/freshcart-mix.wav")} />
      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={180}>
          <IntroScene />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={fade()}
          timing={linearTiming({ durationInFrames: T })}
        />
        <TransitionSeries.Sequence durationInFrames={300}>
          <ClipScene
            src="processed/clip_home.mp4"
            badge="01 · Storefront"
            title="Clean Home & Quick Recipe Preview"
            subtitle="Switch meals live, browse by aisle, and add straight from the shelf"
          />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={slide({ direction: "from-right" })}
          timing={linearTiming({ durationInFrames: T })}
        />
        <TransitionSeries.Sequence durationInFrames={300}>
          <ClipScene
            src="processed/clip_shop.mp4"
            badge="02 · Catalogue"
            title="100 Real-Photo Groceries"
            subtitle="Instant category pills, price filtering, and smart pack selection"
          />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={fade()}
          timing={linearTiming({ durationInFrames: T })}
        />
        <TransitionSeries.Sequence durationInFrames={300}>
          <ClipScene
            src="processed/clip_recipe.mp4"
            badge="03 · Recipe to Cart"
            title="Exact-Pack Meal Planning"
            subtitle="Scale servings, skip pantry items, and add all ingredients in one click"
          />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={slide({ direction: "from-right" })}
          timing={linearTiming({ durationInFrames: T })}
        />
        <TransitionSeries.Sequence durationInFrames={300}>
          <ClipScene
            src="processed/clip_cart.mp4"
            badge="04 · Smart Budget"
            title="Budget Meter, Swaps & Checkout"
            subtitle="Live budget warnings, coupon validation, and safe payment simulation"
          />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={fade()}
          timing={linearTiming({ durationInFrames: T })}
        />
        <TransitionSeries.Sequence durationInFrames={300}>
          <ClipScene
            src="processed/clip_admin.mp4"
            badge="05 · Admin Panel"
            title="Revenue Charts & Full Order Details"
            subtitle="7-day delivered revenue, low-stock alerts, and simplified CRUD"
          />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={fade()}
          timing={linearTiming({ durationInFrames: T })}
        />
        <TransitionSeries.Sequence durationInFrames={210}>
          <OutroScene />
        </TransitionSeries.Sequence>
      </TransitionSeries>

      <AnimatedCaptions
        captions={captions}
        preset="bold"
        fontSize={36}
        highlightColor="#4ade80"
        bottomOffset={28}
      />
      <ProgressBar color="#4ade80" height={6} />
    </AbsoluteFill>
  );
};
