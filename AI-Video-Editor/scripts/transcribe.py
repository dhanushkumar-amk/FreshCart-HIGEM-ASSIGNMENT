"""Local transcription using Faster Whisper (GPU + CPU fallback, English & Tamil)."""
from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path


def format_timestamp(seconds: float, vtt: bool = False) -> str:
    ms = int(round(max(0.0, seconds) * 1000))
    hrs, rem = divmod(ms, 3_600_000)
    mins, rem = divmod(rem, 60_000)
    secs, millis = divmod(rem, 1000)
    sep = "." if vtt else ","
    return f"{hrs:02d}:{mins:02d}:{secs:02d}{sep}{millis:03d}"


def write_srt(segments: list[dict], out_path: Path) -> None:
    lines = []
    for idx, seg in enumerate(segments, 1):
        lines.append(str(idx))
        lines.append(f"{format_timestamp(seg['start'])} --> {format_timestamp(seg['end'])}")
        lines.append(seg["text"].strip())
        lines.append("")
    out_path.write_text("\n".join(lines), encoding="utf-8")


def write_vtt(segments: list[dict], out_path: Path) -> None:
    lines = ["WEBVTT", ""]
    for seg in segments:
        lines.append(f"{format_timestamp(seg['start'], vtt=True)} --> {format_timestamp(seg['end'], vtt=True)}")
        lines.append(seg["text"].strip())
        lines.append("")
    out_path.write_text("\n".join(lines), encoding="utf-8")


def load_model(model_size: str, device: str, compute_type: str):
    from faster_whisper import WhisperModel
    if device in ("auto", "cuda"):
        try:
            ct = "float16" if compute_type == "auto" else compute_type
            return WhisperModel(model_size, device="cuda", compute_type=ct), "cuda"
        except Exception:
            if device == "cuda":
                raise
    ct = "int8" if compute_type == "auto" else compute_type
    return WhisperModel(model_size, device="cpu", compute_type=ct), "cpu"


def main() -> int:
    parser = argparse.ArgumentParser(description="Transcribe audio/video with Faster Whisper.")
    parser.add_argument("input", type=Path)
    parser.add_argument("--model", default="small", choices=["tiny", "base", "small", "medium", "large-v3"])
    parser.add_argument("--language", default="auto", help="auto, en, ta, etc.")
    parser.add_argument("--device", default="auto", choices=["auto", "cuda", "cpu"])
    parser.add_argument("--compute-type", default="auto")
    parser.add_argument("--output-dir", type=Path, default=Path("transcripts"))
    args = parser.parse_args()

    if not args.input.exists():
        print(f"Input not found: {args.input}", file=sys.stderr)
        return 1

    model, used_device = load_model(args.model, args.device, args.compute_type)
    lang = None if args.language == "auto" else args.language
    raw_segments, info = model.transcribe(str(args.input), language=lang, word_timestamps=True)

    segments: list[dict] = []
    words: list[dict] = []
    for seg in raw_segments:
        seg_words = [
            {"word": w.word.strip(), "start": round(w.start, 3), "end": round(w.end, 3), "probability": round(w.probability, 3)}
            for w in (seg.words or [])
        ]
        words.extend(seg_words)
        segments.append({
            "start": round(seg.start, 3),
            "end": round(seg.end, 3),
            "text": seg.text.strip(),
            "words": seg_words,
        })

    args.output_dir.mkdir(parents=True, exist_ok=True)
    stem = args.input.stem
    payload = {
        "file": str(args.input),
        "model": args.model,
        "device": used_device,
        "language": info.language,
        "language_probability": round(info.language_probability, 3),
        "duration": round(info.duration, 3),
        "segments": segments,
        "words": words,
    }
    (args.output_dir / f"{stem}.json").write_text(json.dumps(payload, indent=2, ensure_ascii=False), encoding="utf-8")
    write_srt(segments, args.output_dir / f"{stem}.srt")
    write_vtt(segments, args.output_dir / f"{stem}.vtt")
    print(f"Transcribed {args.input} ({info.language}, {used_device}) -> {args.output_dir / stem}.[json|srt|vtt]")
    return 0


if __name__ == "__main__":
    sys.exit(main())
