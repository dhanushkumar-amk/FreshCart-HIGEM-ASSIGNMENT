"""Validate rendered video output using FFprobe."""
from __future__ import annotations

import argparse
import json
import subprocess
import sys
from pathlib import Path


def validate_video(video_path: Path, expected_width: int = 0, expected_height: int = 0, min_duration: float = 0.1) -> dict:
    if not video_path.exists():
        raise FileNotFoundError(f"Output video missing: {video_path}")
    size = video_path.stat().st_size
    if size <= 0:
        raise ValueError(f"Output video is empty: {video_path}")

    proc = subprocess.run(
        ["ffprobe", "-v", "quiet", "-print_format", "json", "-show_format", "-show_streams", str(video_path)],
        capture_output=True, text=True, check=False,
    )
    if proc.returncode != 0:
        raise RuntimeError(f"FFprobe failed on {video_path}: {proc.stderr.strip()}")

    data = json.loads(proc.stdout)
    streams = data.get("streams", [])
    v_stream = next((s for s in streams if s.get("codec_type") == "video"), None)
    a_stream = next((s for s in streams if s.get("codec_type") == "audio"), None)
    if not v_stream:
        raise ValueError("No video stream found.")

    width = int(v_stream.get("width", 0))
    height = int(v_stream.get("height", 0))
    duration = float(data.get("format", {}).get("duration", 0.0) or 0.0)
    errors: list[str] = []
    if expected_width and width != expected_width:
        errors.append(f"Expected width {expected_width}, got {width}")
    if expected_height and height != expected_height:
        errors.append(f"Expected height {expected_height}, got {height}")
    if duration < min_duration:
        errors.append(f"Duration {duration:.2f}s < min {min_duration:.2f}s")

    return {
        "valid": len(errors) == 0,
        "file": str(video_path),
        "size_bytes": size,
        "width": width,
        "height": height,
        "duration_seconds": round(duration, 3),
        "video_codec": v_stream.get("codec_name"),
        "audio_codec": a_stream.get("codec_name") if a_stream else None,
        "errors": errors,
    }


def main() -> int:
    parser = argparse.ArgumentParser(description="Validate a rendered MP4 video.")
    parser.add_argument("input", type=Path)
    parser.add_argument("--width", type=int, default=0)
    parser.add_argument("--height", type=int, default=0)
    parser.add_argument("--min-duration", type=float, default=0.1)
    args = parser.parse_args()

    result = validate_video(args.input, args.width, args.height, args.min_duration)
    print(json.dumps(result, indent=2))
    return 0 if result["valid"] else 1


if __name__ == "__main__":
    sys.exit(main())
