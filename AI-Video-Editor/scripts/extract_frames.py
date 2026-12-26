"""Extract representative frames from a video using OpenCV."""
from __future__ import annotations

import argparse
import sys
from pathlib import Path


def main() -> int:
    parser = argparse.ArgumentParser(description="Extract evenly spaced frames from a video.")
    parser.add_argument("input", type=Path)
    parser.add_argument("--count", type=int, default=6)
    parser.add_argument("--output-dir", type=Path, default=None)
    args = parser.parse_args()

    if not args.input.exists():
        print(f"Input not found: {args.input}", file=sys.stderr)
        return 1

    import cv2
    out_dir = args.output_dir or (Path("temp") / "frames" / args.input.stem)
    out_dir.mkdir(parents=True, exist_ok=True)
    cap = cv2.VideoCapture(str(args.input))
    total = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
    saved = 0
    for i in range(max(1, args.count)):
        idx = int((total - 1) * (i / max(1, args.count - 1))) if total > 1 else 0
        cap.set(cv2.CAP_PROP_POS_FRAMES, idx)
        ok, frame = cap.read()
        if ok:
            cv2.imwrite(str(out_dir / f"frame_{i + 1:02d}.jpg"), frame)
            saved += 1
    cap.release()
    print(f"Extracted {saved} frame(s) -> {out_dir}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
