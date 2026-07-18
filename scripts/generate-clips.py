#!/usr/bin/env python3
"""Generate playable song clips from user-provided licensed source audio.

Usage:
  1. Put licensed full-length audio files into audio/source/.
  2. Make sure each song in data/songs.json has a sourceAudio path and sourceStartTime.
  3. Run: python3 scripts/generate-clips.py

The script uses ffmpeg to crop each source file into audio/clips/ and updates
songs.json so the web game plays the generated clips from startTime 0.
"""

from __future__ import annotations

import json
import shutil
import subprocess
import sys
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[1]
SONGS_PATH = ROOT / "data" / "songs.json"
CLIPS_DIR = ROOT / "audio" / "clips"


def fail(message: str) -> None:
    print(f"ERROR: {message}", file=sys.stderr)
    raise SystemExit(1)


def load_songs() -> list[dict[str, Any]]:
    if not SONGS_PATH.exists():
        fail(f"Cannot find {SONGS_PATH}")
    data = json.loads(SONGS_PATH.read_text(encoding="utf-8"))
    if not isinstance(data, list):
        fail("data/songs.json must be a JSON array")
    return data


def ensure_ffmpeg() -> str:
    ffmpeg = shutil.which("ffmpeg")
    if not ffmpeg:
        fail("ffmpeg is required. Install it first, then rerun this script.")
    return ffmpeg


def clip_output_path(song: dict[str, Any]) -> Path:
    """Return the clip path declared in songs.json, preserving subfolders.

    If a song already declares audio like audio/clips/mayday/foo.mp3, the
    generated clip should be written exactly there so GitHub Pages and the game
    use the same path.
    """
    current_audio = str(song.get("audio", "")).strip()
    if current_audio:
        output = ROOT / current_audio
        if output.suffix.lower() not in {".mp3", ".ogg", ".wav", ".m4a"}:
            output = output.with_suffix(".mp3")
        return output
    return CLIPS_DIR / f"song-{song.get('id', 'unknown')}.mp3"


def main() -> None:
    ffmpeg = ensure_ffmpeg()
    songs = load_songs()
    CLIPS_DIR.mkdir(parents=True, exist_ok=True)

    generated = 0
    skipped: list[str] = []

    for song in songs:
        title = str(song.get("title", f"song-{song.get('id', 'unknown')}"))
        source_audio = song.get("sourceAudio")
        if not source_audio:
            skipped.append(f"{title}: missing sourceAudio")
            continue

        source_path = ROOT / str(source_audio)
        if not source_path.exists():
            skipped.append(f"{title}: source file not found: {source_audio}")
            continue

        start_time = float(song.get("sourceStartTime", song.get("startTime", 0)) or 0)
        duration = float(song.get("duration", 10) or 10)
        if duration <= 0:
            skipped.append(f"{title}: duration must be greater than 0")
            continue

        output_path = clip_output_path(song)
        output_path.parent.mkdir(parents=True, exist_ok=True)
        command = [
            ffmpeg,
            "-y",
            "-ss",
            str(start_time),
            "-t",
            str(duration),
            "-i",
            str(source_path),
            "-vn",
            "-acodec",
            "libmp3lame",
            "-b:a",
            "192k",
            str(output_path),
        ]
        print(f"Generating {output_path.relative_to(ROOT)} from {source_audio} @ {start_time}s/{duration}s")
        subprocess.run(command, check=True)
        song["audio"] = str(output_path.relative_to(ROOT)).replace("\\", "/")
        song["startTime"] = 0
        generated += 1

    SONGS_PATH.write_text(json.dumps(songs, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    print(f"\nGenerated {generated} clip(s).")
    if skipped:
        print("Skipped:")
        for item in skipped:
            print(f"- {item}")


if __name__ == "__main__":
    main()
