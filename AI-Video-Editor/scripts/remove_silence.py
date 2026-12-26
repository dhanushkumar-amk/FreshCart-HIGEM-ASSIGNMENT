"""Detect and remove silent intervals while maintaining A/V sync."""
from __future__ import annotations

import argparse
import json
import subprocess
import sys
from pathlib import Path


def remap_timestamp(ts: float, keep_ranges: list[tuple[float, float]]) -> float:
    offset = 0.0
    for start, end in keep_ranges:
        if ts < start:
            return round(offset, 3)
        if start <= ts <= end:
            return round(offset + (ts - start), 3)
        offset += end - start
    return round(offset, 3)


def main() -> int:
    parser = argparse.ArgumentParser(description="Remove silent intervals from a video.")
    parser.add_argument("input", type=Path)
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--noise-db", type=float, default=-35.0)
    parser.add_argument("--min-duration", type=float, default=0.6)
    parser.add_argument("--padding", type=float, default=0.08)
    args = parser.parse_args()

    if not args.input.exists():
        print(f"Input not found: {args.input}", file=sys.stderr)
        return 1
    if args.input.resolve() == args.output.resolve():
        print("Refusing to overwrite input video.", file=sys.stderr)
        return 1

    probe = subprocess.run(
        ["ffprobe", "-v", "quiet", "-print_format", "json", "-show_format", "-show_streams", str(args.input)],
        capture_output=True, text=True, check=True,
    )
    info = json.loads(probe.stdout)
    duration = float(info["format"]["duration"])
    has_audio = any(s.get("codec_type") == "audio" for s in info.get("streams", []))
    if not has_audio:
        print("Input has no audio stream; nothing to remove.", file=sys.stderr)
        return 1

    det = subprocess.run(
        ["ffmpeg", "-i", str(args.input), "-af", f"silencedetect=noise={args.noise_db}dB:d={args.min_duration}", "-f", "null", "-"],
        capture_output=True, text=True, check=False,
    )
    silences: list[tuple[float, float]] = []
    start: float | None = None
    for line in det.stderr.splitlines():
        if "silence_start:" in line:
            start = float(line.split("silence_start:")[1].strip().split()[0])
        elif "silence_end:" in line and start is not None:
            end = float(line.split("silence_end:")[1].strip().split()[0])
            silences.append((max(0.0, start + args.padding), max(0.0, end - args.padding)))
            start = None

    keep: list[tuple[float, float]] = []
    cursor = 0.0
    for s, e in silences:
        if s > cursor + 0.05:
            keep.append((cursor, s))
        cursor = max(cursor, e)
    if duration > cursor + 0.05:
        keep.append((cursor, duration))

    if not keep:
        print("No non-silent segments detected.", file=sys.stderr)
        return 1

    args.output.parent.mkdir(parents=True, exist_ok=True)
    v_parts = [f"[0:v]trim={s:.3f}:{e:.3f},setpts=PTS-STARTPTS[v{i}]" for i, (s, e) in enumerate(keep)]
    a_parts = [f"[0:a]atrim={s:.3f}:{e:.3f},asetpts=PTS-STARTPTS[a{i}]" for i, (s, e) in enumerate(keep)]
    concat_in = "".join(f"[v{i}][a{i}]" for i in range(len(keep)))
    fc = ";".join(v_parts + a_parts + [f"{concat_in}concat=n={len(keep)}:v=1:a=1[vout][aout]"])

    cmd = ["ffmpeg", "-y", "-i", str(args.input), "-filter_complex", fc, "-map", "[vout]", "-map", "[aout]", "-c:v", "libx264", "-c:a", "aac", str(args.output)]
    res = subprocess.run(cmd, capture_output=True, text=True)
    if res.returncode != 0:
        print(res.stderr, file=sys.stderr)
        return 1

    cutmap_path = Path("metadata") / f"{args.input.stem}.cutmap.json"
    cutmap_path.parent.mkdir(parents=True, exist_ok=True)
    cutmap_path.write_text(json.dumps({"input": str(args.input), "output": str(args.output), "keep_ranges": keep}, indent=2), encoding="utf-8")
    print(f"Saved silence-removed video -> {args.output} ({len(keep)} kept segments)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
