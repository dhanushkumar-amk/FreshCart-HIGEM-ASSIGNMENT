import React from "react";
import { Composition } from "remotion";
import { CudaExplainer } from "./compositions/CudaExplainer";
import { FreshCartShowcase } from "./compositions/FreshCartShowcase";
import {
  InstagramReel,
  YouTubeVideo,
  LinkedInExplainer,
  SaasProductDemo,
  AiEducational,
  PodcastClip,
} from "./templates/VideoTemplates";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="FreshCartShowcase"
      component={FreshCartShowcase}
      durationInFrames={1800}
      fps={30}
      width={1920}
      height={1080}
    />
    <Composition
      id="CudaExplainer"
      component={CudaExplainer}
      durationInFrames={600}
      fps={30}
      width={1920}
      height={1080}
    />
    <Composition
      id="InstagramReel"
      component={InstagramReel}
      durationInFrames={300}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={{
        title: "Build Smarter Videos",
        subtitle: "AI-edited with Remotion & Faster Whisper",
        captionPreset: "bold",
        captions: [
          { word: "Build", start: 0.2, end: 0.7 },
          { word: "smarter", start: 0.7, end: 1.3 },
          { word: "videos", start: 1.3, end: 2.0 },
          { word: "locally", start: 2.0, end: 2.8 },
        ],
      }}
    />
    <Composition
      id="YouTubeVideo"
      component={YouTubeVideo}
      durationInFrames={300}
      fps={30}
      width={1920}
      height={1080}
      defaultProps={{
        title: "AI Video Editing Workspace",
        subtitle: "Local Remotion + Python Automation",
        captionPreset: "professional",
        captions: [],
      }}
    />
    <Composition
      id="LinkedInExplainer"
      component={LinkedInExplainer}
      durationInFrames={300}
      fps={30}
      width={1080}
      height={1350}
      defaultProps={{
        title: "Why GPUs Beat CPUs on Parallel Math",
        subtitle: "Understanding CUDA grids, blocks, and threads in 30 seconds.",
      }}
    />
    <Composition
      id="SaasProductDemo"
      component={SaasProductDemo}
      durationInFrames={300}
      fps={30}
      width={1920}
      height={1080}
      defaultProps={{
        title: "FreshCart",
        subtitle: "Plan meals, shop exact-pack groceries, and stay under budget.",
      }}
    />
    <Composition
      id="AiEducational"
      component={AiEducational}
      durationInFrames={300}
      fps={30}
      width={1920}
      height={1080}
      defaultProps={{
        title: "Transformer Self-Attention",
        subtitle: "Queries, Keys, and Values visualized frame-by-frame.",
      }}
    />
    <Composition
      id="PodcastClip"
      component={PodcastClip}
      durationInFrames={300}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={{
        title: "Why Local AI Wins",
        subtitle: "Zero API costs · Full privacy",
        captionPreset: "podcast",
        captions: [],
      }}
    />
  </>
);
