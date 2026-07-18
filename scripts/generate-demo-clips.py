#!/usr/bin/env python3
"""Generate recognizable public-domain/traditional demo clips for Music Guess.

The output files are small synthesized WAV snippets under audio/clips/ so the
static MVP can be played without bundling commercial recordings. Melodies are
public-domain/traditional or classical-domain motifs.
"""

from __future__ import annotations

import math
import wave
from array import array
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CLIPS_DIR = ROOT / "audio" / "clips"
SAMPLE_RATE = 11_025
MAX_SECONDS = 10.0

NOTE_INDEX = {
    "C": 0,
    "C#": 1,
    "DB": 1,
    "D": 2,
    "D#": 3,
    "EB": 3,
    "E": 4,
    "F": 5,
    "F#": 6,
    "GB": 6,
    "G": 7,
    "G#": 8,
    "AB": 8,
    "A": 9,
    "A#": 10,
    "BB": 10,
    "B": 11,
}


def freq(note: str | None) -> float:
    if not note or note.upper() in {"R", "REST"}:
        return 0.0
    name = note[:-1].upper()
    octave = int(note[-1])
    midi = (octave + 1) * 12 + NOTE_INDEX[name]
    return 440.0 * (2 ** ((midi - 69) / 12))


def envelope(sample_in_note: int, note_samples: int) -> float:
    attack = max(1, int(note_samples * 0.035))
    release = max(1, int(note_samples * 0.18))
    if sample_in_note < attack:
        return sample_in_note / attack
    remaining = note_samples - sample_in_note
    if remaining < release:
        return max(0.0, remaining / release)
    return 1.0


def tone_value(frequency: float, t: float) -> float:
    if frequency <= 0:
        return 0.0

    # A bright, bell-like lead with a little harmonic richness. This stays
    # synthetic, but makes the melody much easier to identify than bare beeps.
    lead = (
        math.sin(2 * math.pi * frequency * t) * 0.74
        + math.sin(2 * math.pi * frequency * 2 * t) * 0.18
        + math.sin(2 * math.pi * frequency * 3 * t) * 0.08
    )
    shimmer = math.sin(2 * math.pi * (frequency * 2.01) * t) * 0.045
    return lead + shimmer


def render_clip(filename: str, melody: list[tuple[str | None, float]], bpm: int = 112) -> None:
    seconds_per_beat = 60.0 / bpm
    total_samples = int(MAX_SECONDS * SAMPLE_RATE)
    samples = [0.0 for _ in range(total_samples)]
    cursor = 0

    # Render the melody. If the motif is shorter than 10s, repeat from the
    # beginning so players hear the recognizable hook more than once.
    while cursor < total_samples:
        for note, beats in melody:
            note_samples = max(1, int(beats * seconds_per_beat * SAMPLE_RATE))
            frequency = freq(note)
            for i in range(note_samples):
                pos = cursor + i
                if pos >= total_samples:
                    break
                t = pos / SAMPLE_RATE
                env = envelope(i, note_samples)
                samples[pos] += tone_value(frequency, t) * env * 0.58

                # Add a quiet octave support on longer notes to make the motif feel
                # more musical without adding copyright recordings or samples.
                if frequency > 0 and beats >= 0.75:
                    samples[pos] += tone_value(frequency / 2, t) * env * 0.14
            cursor += note_samples
            if cursor >= total_samples:
                break

    # Gentle ambience echo, derived only from the synthesized notes.
    delay = int(0.17 * SAMPLE_RATE)
    for i in range(delay, total_samples):
        samples[i] += samples[i - delay] * 0.18

    # Normalize and save as compact 8-bit unsigned PCM WAV. This keeps the
    # repository small while remaining widely playable in browsers.
    peak = max(max(abs(v) for v in samples), 0.001)
    scale = 0.88 / peak
    pcm = array("B", (int((max(-1.0, min(1.0, v * scale)) + 1.0) * 127.5) for v in samples))

    CLIPS_DIR.mkdir(parents=True, exist_ok=True)
    output = CLIPS_DIR / filename
    with wave.open(str(output), "wb") as wav:
        wav.setnchannels(1)
        wav.setsampwidth(1)
        wav.setframerate(SAMPLE_RATE)
        wav.writeframes(pcm.tobytes())
    print(f"wrote {output.relative_to(ROOT)}")


CLIPS: dict[str, tuple[int, list[tuple[str | None, float]]]] = {
    "twinkle-twinkle-little-star.wav": (
        104,
        [
            ("C5", 1), ("C5", 1), ("G5", 1), ("G5", 1), ("A5", 1), ("A5", 1), ("G5", 2),
            ("F5", 1), ("F5", 1), ("E5", 1), ("E5", 1), ("D5", 1), ("D5", 1), ("C5", 2),
        ],
    ),
    "ode-to-joy.wav": (
        116,
        [
            ("E5", 1), ("E5", 1), ("F5", 1), ("G5", 1), ("G5", 1), ("F5", 1), ("E5", 1), ("D5", 1),
            ("C5", 1), ("C5", 1), ("D5", 1), ("E5", 1), ("E5", 1.5), ("D5", 0.5), ("D5", 2),
        ],
    ),
    "frere-jacques.wav": (
        118,
        [
            ("C5", 1), ("D5", 1), ("E5", 1), ("C5", 1),
            ("C5", 1), ("D5", 1), ("E5", 1), ("C5", 1),
            ("E5", 1), ("F5", 1), ("G5", 2), ("E5", 1), ("F5", 1), ("G5", 2),
        ],
    ),
    "london-bridge.wav": (
        118,
        [
            ("G5", 1), ("A5", 1), ("G5", 1), ("F5", 1), ("E5", 1), ("F5", 1), ("G5", 2),
            ("D5", 1), ("E5", 1), ("F5", 2), ("E5", 1), ("F5", 1), ("G5", 2),
        ],
    ),
    "jingle-bells.wav": (
        126,
        [
            ("E5", 1), ("E5", 1), ("E5", 2), ("E5", 1), ("E5", 1), ("E5", 2),
            ("E5", 1), ("G5", 1), ("C5", 1.5), ("D5", 0.5), ("E5", 3),
        ],
    ),
    "mary-had-a-little-lamb.wav": (
        112,
        [
            ("E5", 1), ("D5", 1), ("C5", 1), ("D5", 1), ("E5", 1), ("E5", 1), ("E5", 2),
            ("D5", 1), ("D5", 1), ("D5", 2), ("E5", 1), ("G5", 1), ("G5", 2),
        ],
    ),
    "row-row-row-your-boat.wav": (
        108,
        [
            ("C5", 1.5), ("C5", 0.5), ("C5", 1), ("D5", 0.75), ("E5", 0.25),
            ("E5", 1.5), ("D5", 0.5), ("E5", 1.5), ("F5", 0.5), ("G5", 3),
            ("C6", 0.5), ("C6", 0.5), ("C6", 0.5), ("G5", 0.5), ("G5", 0.5), ("G5", 0.5),
        ],
    ),
    "auld-lang-syne.wav": (
        96,
        [
            ("G4", 1), ("C5", 1.5), ("C5", 0.5), ("C5", 1), ("E5", 1), ("D5", 1.5), ("C5", 0.5),
            ("D5", 1), ("E5", 1), ("D5", 1.5), ("C5", 0.5), ("C5", 1), ("E5", 1), ("G5", 2),
        ],
    ),
    "greensleeves.wav": (
        92,
        [
            ("A4", 1), ("C5", 2), ("D5", 1), ("E5", 1.5), ("F5", 0.5), ("E5", 1), ("D5", 2),
            ("B4", 1), ("G4", 1.5), ("A4", 0.5), ("B4", 1), ("C5", 2),
        ],
    ),
    "yankee-doodle.wav": (
        126,
        [
            ("C5", 0.75), ("C5", 0.75), ("D5", 0.75), ("E5", 0.75), ("C5", 0.75), ("E5", 0.75), ("D5", 1.5),
            ("C5", 0.75), ("C5", 0.75), ("D5", 0.75), ("E5", 0.75), ("C5", 1.5), ("B4", 1.5),
        ],
    ),
}


def main() -> None:
    for filename, (bpm, melody) in CLIPS.items():
        render_clip(filename, melody, bpm)


if __name__ == "__main__":
    main()
