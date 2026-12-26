"""Reusable video analysis pipeline using FFprobe, FFmpeg, OpenCV, and PySceneDetect."""
from __future__ import annotations

import argparse
import json
import subprocess
import sys
from pathlib import Path


def run_cmd(args: list[str]) -> subprocess.CompletedProcess[str]:
    return subprocess.run(args, capture_output=True, text=True, check=False)


def probe_media(video_path: Path) -> dict:
    proc = run_cmd([
        "ffprobe", "-v", "quiet", "-print_format", "json",
        "-show_format", "-show_streams", str(video_path),
    ])
    if proc.returncode != 0:
        raise RuntimeError(f"ffprobe failed on {video_path}: {proc.stderr.strip()}")
    return json.loads(proc.stdout)


def detect_silence(video_path: Path, noise_db: float = -35.0, min_duration: float = 0.5) -> list[dict]:
    proc = run_cmd([
        "ffmpeg", "-i", str(video_path),
        "-af", f"silencedetect=noise={noise_db}dB:d={min_duration}",
        "-f", "null", "-",
    ])
    intervals: list[dict] = []
    start: float | None = None
    for line in proc.stderr.splitlines():
        if "silence_start:" in line:
            try:
                start = float(line.split("silence_start:")[1].strip().split()[0])
            except ValueError:
                pass
        elif "silence_end:" in line and start is not None:
            try:
                parts = line.split("silence_end:")[1].strip().split()
                end = float(parts[0])
                intervals.append({"start": round(start, 3), "end": round(end, 3), "duration": round(end - start, 3)})
                start = None
            except ValueError:
                pass
    return intervals


def parse_fps(rate_str: str | None) -> float:
    if not rate_str or rate_str == "0/0":
        return 0.0
    if "/" in rate_str:
        num, den = rate_str.split("/", 1)
        return round(float(num) / float(den), 3) if float(den) else 0.0
    return round(float(rate_str), 3)


def analyze_video(video_path: Path, output_dir: Path, extract_samples: bool = False) -> dict:
    if not video_path.exists():
        raise FileNotFoundError(f"Video not found: {video_path}")

    info = probe_media(video_path)
    streams = info.get("streams", [])
    fmt = info.get("format", {})
    v_stream = next((s for s in streams if s.get("codec_type") == "video"), None)
    a_stream = next((s for s in streams if s.get("codec_type") == "audio"), None)

    width = int(v_stream.get("width", 0)) if v_stream else 0
    height = int(v_stream.get("height", 0)) if v_stream else 0
    duration = round(float(fmt.get("duration", 0.0) or 0.0), 3)
    fps = parse_fps(v_stream.get("avg_frame_rate") if v_stream else None)

    aspect = f"{width}:{height}"
    if width and height:
        from math import gcd
        g = gcd(width, height)
        aspect = f"{width // g}:{height // g}"

    scenes: list[dict] = []
    try:
        from scenedetect import detect, ContentDetector
        scene_list = detect(str(video_path), ContentDetector(threshold=27.0))
        scenes = [
            {
                "index": idx + 1,
                "start": round(s[0].get_seconds(), 3),
                "end": round(s[1].get_seconds(), 3),
            }
            for idx, s in enumerate(scene_list)
        ]
    except Exception as exc:
        scenes = [{"error": str(exc)}]

    silent_intervals = detect_silence(video_path) if a_stream else []

    frames_saved: list[str] = []
    if extract_samples and v_stream and duration > 0:
        import cv2
        frames_dir = Path("temp") / "frames" / video_path.stem
        frames_dir.mkdir(parents=True, exist_ok=True)
        cap = cv2.VideoCapture(str(video_path))
        for i, frac in enumerate([0.1, 0.3, 0.5, 0.7, 0.9]):
            cap.set(cv2.CAP_PROP_POS_MSEC, duration * frac * 1000)
            ok, frame = cap.read()
            if ok:
                fp = frames_dir / f"frame_{i + 1:02d}.jpg"
                cv2.imwrite(str(fp), frame)
                frames_saved.append(str(fp))
        cap.release()

    result = {
        "file": str(video_path),
        "size_bytes": video_path.stat().st_size,
        "duration_seconds": duration,
        "width": width,
        "height": height,
        "aspect_ratio": aspect,
        "fps": fps,
        "video_codec": v_stream.get("codec_name") if v_stream else None,
        "audio_available": a_stream is not None,
        "audio_codec": a_stream.get("codec_name") if a_stream else None,
        "audio_sample_rate": int(a_stream.get("sample_rate", 0)) if a_stream and a_stream.get("sample_rate") else None,
        "scene_count": len(scenes) if scenes and "error" not in scenes[0] else 0,
        "scenes": scenes,
        "silent_intervals": silent_intervals,
        "representative_frames": frames_saved,
    }

    output_dir.mkdir(parents=True, exist_ok=True)
    out_file = output_dir / f"{video_path.stem}.analysis.json"
    out_file.write_text(json.dumps(result, indent=2), encoding="utf-8")
    return result


def main() -> int:
    parser = argparse.ArgumentParser(description="Analyze a video file and save metadata JSON.")
    parser.add_argument("input", type=Path, help="Input video file path")
    parser.add_argument("--output-dir", type=Path, default=Path("metadata"))
    parser.add_argument("--extract-frames", action="store_true")
    args = parser.parse_args()

    result = analyze_video(args.input, args.output_dir, extract_samples=args.extract_frames)
    print(json.dumps(result, indent=2))
    return 0


if __name__ == "__main__":
    sys.exit(main())
