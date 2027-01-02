import os
import subprocess
import sys
from dataclasses import dataclass

import numpy as np

RATE = 48000
PEAK_DB = -1.0
SILENCE_BELOW_PEAK_DB = -45.0
FADE_IN_SECONDS = 0.002
FADE_OUT_SECONDS = 0.01
HERE = os.path.dirname(os.path.abspath(__file__))
SOURCES = os.path.join(HERE, "sources")
OUTPUT = os.path.join(HERE, "..", "..", "public", "sounds")

MONO = 1
STEREO = 2


@dataclass
class Sound:
    source: str
    output: str
    channels: int
    bitrate: str
    starts_above_db: float = SILENCE_BELOW_PEAK_DB


SOUNDS = [
    Sound("step.ogg", "step.ogg", MONO, "64k", starts_above_db=-20.0),
    Sound("fall.ogg", "fall.ogg", MONO, "64k"),
    Sound("swish.wav", "swish.ogg", MONO, "64k"),
    Sound("ledge_grab.wav", "ledge_grab.ogg", MONO, "64k"),
    Sound("grab.wav", "grab.ogg", MONO, "64k"),
    Sound("throw.wav", "throw.ogg", STEREO, "96k"),
    Sound("charging.wav", "charging.ogg", MONO, "64k"),
    Sound("blades.wav", "blades.ogg", MONO, "64k"),
    Sound("ui_hover.wav", "ui_hover.ogg", MONO, "64k"),
    Sound("ui_press.wav", "ui_press.ogg", MONO, "64k"),
    Sound("ui_confirm.wav", "ui_confirm.ogg", MONO, "64k"),
    Sound("ui_back.wav", "ui_back.ogg", MONO, "64k"),
    Sound("ui_jingle.wav", "ui_jingle.ogg", MONO, "64k"),
    Sound("ui_curtain.wav", "ui_curtain.ogg", MONO, "64k"),
    Sound("ui_star_count.wav", "ui_star_count.ogg", MONO, "64k"),
    Sound("ui_refuse.wav", "ui_refuse.ogg", MONO, "64k"),
    Sound("ui_appear.wav", "ui_appear.ogg", MONO, "64k"),
    Sound("ui_return.wav", "ui_return.ogg", MONO, "64k"),
    Sound("countdown_beep.wav", "countdown_beep.ogg", MONO, "96k"),
    Sound("countdown_go.wav", "countdown_go.ogg", MONO, "96k"),
    Sound("star_catch.wav", "star_catch.ogg", MONO, "96k"),
    Sound("star_station.wav", "star_station.ogg", MONO, "64k"),
]


def decode(path, channels):
    raw = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", path, "-ac", str(channels), "-ar", str(RATE), "-f", "f32le", "-"],
        check=True,
        capture_output=True,
    ).stdout
    return np.frombuffer(raw, dtype=np.float32).reshape(-1, channels).astype(np.float64)


def encode(samples, path, channels, bitrate):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    subprocess.run(
        [
            "ffmpeg", "-v", "error", "-y",
            "-f", "f32le", "-ar", str(RATE), "-ac", str(channels), "-i", "-",
            "-c:a", "libopus", "-b:a", bitrate, "-vbr", "on", "-application", "audio",
            "-map_metadata", "-1", path,
        ],
        input=samples.astype(np.float32).tobytes(),
        check=True,
    )


def trimmed(samples, starts_above_db):
    level = np.abs(samples).max(axis=1)
    start = np.flatnonzero(level > level.max() * decibels(starts_above_db))[0]
    end = np.flatnonzero(level > level.max() * decibels(SILENCE_BELOW_PEAK_DB))[-1]
    fade_in = int(FADE_IN_SECONDS * RATE)
    fade_out = int(FADE_OUT_SECONDS * RATE)
    kept = samples[max(start - fade_in, 0) : end + fade_out].copy()
    kept[:fade_in] *= np.linspace(0, 1, fade_in)[:, None]
    kept[-fade_out:] *= np.linspace(1, 0, fade_out)[:, None]
    return kept


def decibels(db):
    return 10 ** (db / 20)


def normalized(samples):
    return samples * (decibels(PEAK_DB) / np.abs(samples).max())


def build(sound):
    samples = decode(os.path.join(SOURCES, sound.source), sound.channels)
    samples = normalized(trimmed(samples, sound.starts_above_db))
    output = os.path.join(OUTPUT, sound.output)
    encode(samples, output, sound.channels, sound.bitrate)
    loudest_at = np.abs(samples).max(axis=1).argmax() / RATE
    loudness = 20 * np.log10(np.sqrt((samples**2).mean()))
    print(
        f"{sound.output}: {len(samples) / RATE:.3f} s, {os.path.getsize(output) / 1024:.1f} KB, "
        f"loudest at {loudest_at:.3f} s, {loudness:.1f} dB RMS"
    )


def main(names):
    for sound in SOUNDS:
        if not names or sound.source in names:
            build(sound)


if __name__ == "__main__":
    main(sys.argv[1:])
