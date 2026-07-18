#!/usr/bin/env python3
"""Generate public-domain/traditional demo MIDI files for Music Guess.

These files mirror the synthetic demo melodies from generate-demo-clips.py and
are safe to commit because they contain only public-domain/traditional motifs.
They are intended for testing the browser Web Audio MIDI playback path.
"""

from __future__ import annotations

import importlib.util
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
MIDI_DIR = ROOT / "audio" / "midi"
TICKS_PER_BEAT = 480
MAX_SECONDS = 10.0

DEMO_CLIPS_PATH = ROOT / "scripts" / "generate-demo-clips.py"
spec = importlib.util.spec_from_file_location("generate_demo_clips", DEMO_CLIPS_PATH)
if spec is None or spec.loader is None:
    raise RuntimeError("Cannot load generate-demo-clips.py")
demo_clips = importlib.util.module_from_spec(spec)
spec.loader.exec_module(demo_clips)


def note_to_midi(note: str | None) -> int | None:
    if not note or note.upper() in {"R", "REST"}:
        return None
    name = note[:-1].upper()
    octave = int(note[-1])
    return (octave + 1) * 12 + demo_clips.NOTE_INDEX[name]


def write_var_length(value: int) -> bytes:
    if value < 0:
        raise ValueError("delta time cannot be negative")

    buffer = value & 0x7F
    value >>= 7
    while value:
        buffer <<= 8
        buffer |= ((value & 0x7F) | 0x80)
        value >>= 7

    output = bytearray()
    while True:
        output.append(buffer & 0xFF)
        if buffer & 0x80:
            buffer >>= 8
        else:
            break
    return bytes(output)


def track_event(delta_ticks: int, payload: bytes) -> bytes:
    return write_var_length(delta_ticks) + payload


def build_midi(melody: list[tuple[str | None, float]], bpm: int) -> bytes:
    microseconds_per_quarter = round(60_000_000 / bpm)
    track = bytearray()

    # Tempo meta event and a bright music-box-ish General MIDI program.
    track += track_event(0, b"\xff\x51\x03" + microseconds_per_quarter.to_bytes(3, "big"))
    track += track_event(0, bytes([0xC0, 10]))

    seconds_per_beat = 60.0 / bpm
    seconds_written = 0.0
    pending_rest_ticks = 0

    while seconds_written < MAX_SECONDS:
        for note, beats in melody:
            if seconds_written >= MAX_SECONDS:
                break

            remaining_seconds = MAX_SECONDS - seconds_written
            note_seconds = min(float(beats) * seconds_per_beat, remaining_seconds)
            ticks = max(1, round(note_seconds / seconds_per_beat * TICKS_PER_BEAT))
            midi_note = note_to_midi(note)

            if midi_note is None:
                pending_rest_ticks += ticks
            else:
                track += track_event(pending_rest_ticks, bytes([0x90, midi_note, 92]))
                track += track_event(ticks, bytes([0x80, midi_note, 0]))
                pending_rest_ticks = 0

            seconds_written += note_seconds

    # End-of-track can carry any pending rest delta.
    track += track_event(pending_rest_ticks, b"\xff\x2f\x00")

    header = b"MThd" + (6).to_bytes(4, "big") + (0).to_bytes(2, "big") + (1).to_bytes(2, "big") + TICKS_PER_BEAT.to_bytes(2, "big")
    return header + b"MTrk" + len(track).to_bytes(4, "big") + bytes(track)


def main() -> None:
    MIDI_DIR.mkdir(parents=True, exist_ok=True)
    for wav_filename, (bpm, melody) in demo_clips.CLIPS.items():
        midi_filename = Path(wav_filename).with_suffix(".mid").name
        output = MIDI_DIR / midi_filename
        output.write_bytes(build_midi(melody, bpm))
        print(f"wrote {output.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
