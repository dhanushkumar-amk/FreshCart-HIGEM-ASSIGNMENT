"""Automated tests for AI-Video-Editor environment and processing pipeline."""
from __future__ import annotations

import shutil
import subprocess
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "scripts"))

from transcribe import format_timestamp  # noqa: E402
from remove_silence import remap_timestamp  # noqa: E402
from analyze_video import analyze_video  # noqa: E402
from validate_video import validate_video  # noqa: E402


def test_ffmpeg_and_ffprobe_available():
    assert shutil.which("ffmpeg") is not None
    assert shutil.which("ffprobe") is not None


def test_caption_timestamp_formatting():
    assert format_timestamp(0.0) == "00:00:00,000"
    assert format_timestamp(65.432) == "00:01:05,432"
    assert format_timestamp(65.432, vtt=True) == "00:01:05.432"


def test_silence_timestamp_remapping():
    keep = [(0.0, 2.0), (4.0, 7.0)]
    assert remap_timestamp(1.5, keep) == 1.5
    assert remap_timestamp(3.0, keep) == 2.0
    assert remap_timestamp(5.5, keep) == 3.5


def test_synthetic_video_analysis_and_validation(tmp_path: Path):
    sample = tmp_path / "sample.mp4"
    proc = subprocess.run(
        [
            "ffmpeg", "-y", "-f", "lavfi", "-i", "color=c=0x111827:s=640x360:d=2:r=30",
            "-f", "lavfi", "-i", "anullsrc=r=48000:cl=stereo",
            "-t", "2", "-c:v", "libx264", "-c:a", "aac", "-shortest", str(sample),
        ],
        capture_output=True, text=True, check=False,
    )
    assert proc.returncode == 0, proc.stderr

    analysis = analyze_video(sample, tmp_path / "meta", extract_samples=False)
    assert analysis["width"] == 640
    assert analysis["height"] == 360
    assert analysis["audio_available"] is True
    assert analysis["duration_seconds"] >= 1.9

    validation = validate_video(sample, expected_width=640, expected_height=360, min_duration=1.5)
    assert validation["valid"] is True
