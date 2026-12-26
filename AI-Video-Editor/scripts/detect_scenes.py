"""Detect scene boundaries using PySceneDetect."""
from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path


def detect_scenes(video_path: Path, threshold: float = 27.0) -> list[dict]:
    from scenedetect import detect, ContentDetector
    scene_list = detect(str(video_path), ContentDetector(threshold=threshold))
    return [
        {"index": i + 1, "start": round(s[0].get_seconds(), 3), "end": round(s[1].get_seconds(), 3)}
        for i, s in enumerate(scene_list)
    ]


def main() -> int:
    parser = argparse.ArgumentParser(description="Detect scene boundaries in a video.")
    parser.add_argument("input", type=Path)
    parser.add_argument("--threshold", type=float, default=27.0)
    parser.add_argument("--output-dir", type=Path, default=Path("metadata"))
    args = parser.parse_args()

    if not args.input.exists():
        print(f"Input not found: {args.input}", file=sys.stderr)
        return 1

    scenes = detect_scenes(args.input, args.threshold)
    args.output_dir.mkdir(parents=True, exist_ok=True)
    out = args.output_dir / f"{args.input.stem}.scenes.json"
    out.write_text(json.dumps({"file": str(args.input), "scenes": scenes}, indent=2), encoding="utf-8")
    print(f"Detected {len(scenes)} scene(s) -> {out}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
