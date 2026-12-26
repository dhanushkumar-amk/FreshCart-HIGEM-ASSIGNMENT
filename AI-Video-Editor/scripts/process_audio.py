"""Audio extraction, normalization, clipping detection, and fade processing."""
from __future__ import annotations

import argparse
import json
import subprocess
import sys
from pathlib import Path


def main() -> int:
    parser = argparse.ArgumentParser(description="Extract and process audio track.")
    parser.add_argument("input", type=Path)
    parser.add_argument("--output", type=Path, default=None)
    parser.add_argument("--normalize", action="store_true")
    parser.add_argument("--fade-in", type=float, default=0.0)
    parser.add_argument("--fade-out", type=float, default=0.0)
    args = parser.parse_args()

    if not args.input.exists():
        print(f"Input not found: {args.input}", file=sys.stderr)
        return 1

    probe = subprocess.run(
        ["ffprobe", "-v", "quiet", "-print_format", "json", "-show_streams", "-show_format", str(args.input)],
        capture_output=True, text=True, check=True,
    )
    info = json.loads(probe.stdout)
    has_audio = any(s.get("codec_type") == "audio" for s in info.get("streams", []))
    if not has_audio:
        print(f"No audio stream found in {args.input}")
        return 0

    out_path = args.output or (Path("public") / "audio" / f"{args.input.stem}.wav")
    out_path.parent.mkdir(parents=True, exist_ok=True)
    duration = float(info.get("format", {}).get("duration", 0.0) or 0.0)

    filters: list[str] = []
    if args.normalize:
        filters.append("loudnorm=I=-16:TP=-1.5:LRA=11")
    if args.fade_in > 0:
        filters.append(f"afade=t=in:st=0:d={args.fade_in}")
    if args.fade_out > 0 and duration > args.fade_out:
        filters.append(f"afade=t=out:st={duration - args.fade_out:.3f}:d={args.fade_out}")

    cmd = ["ffmpeg", "-y", "-i", str(args.input), "-vn"]
    if filters:
        cmd += ["-af", ",".join(filters)]
    cmd += ["-acodec", "pcm_s16le", "-ar", "48000", str(out_path)]
    res = subprocess.run(cmd, capture_output=True, text=True)
    if res.returncode != 0:
        print(res.stderr, file=sys.stderr)
        return 1

    import numpy as np
    import soundfile as sf
    audio, sr = sf.read(str(out_path))
    peak = float(np.max(np.abs(audio))) if audio.size else 0.0
    rms = float(np.sqrt(np.mean(audio ** 2))) if audio.size else 0.0
    metrics = {"file": str(out_path), "sample_rate": sr, "peak": round(peak, 4), "rms": round(rms, 4), "clipping": peak >= 0.999}
    print(json.dumps(metrics, indent=2))
    return 0


if __name__ == "__main__":
    sys.exit(main())
