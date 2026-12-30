import os
import wave

import numpy as np

RATE = 48000
HERE = os.path.dirname(os.path.abspath(__file__))
SOURCES = os.path.join(HERE, "sources")
PEAK = 0.9
BELL_PARTIALS = ((1.0, 1.0, 1.0), (2.76, 0.32, 0.55), (5.4, 0.12, 0.3))


def clock(seconds):
    return np.arange(int(seconds * RATE)) / RATE


def noise(seconds, seed):
    return np.random.default_rng(seed).normal(0, 1, int(seconds * RATE))


def band(samples, low, high):
    spectrum = np.fft.rfft(samples)
    hertz = np.fft.rfftfreq(len(samples), 1 / RATE)
    shape = 1 / (1 + (low / np.maximum(hertz, 1)) ** 4) / (1 + (hertz / high) ** 4)
    return np.fft.irfft(spectrum * shape, len(samples))


def struck(seconds, hertz, decay, partials=BELL_PARTIALS):
    time = clock(seconds)
    ring = sum(
        level * np.sin(2 * np.pi * hertz * ratio * time) * np.exp(-time / (decay * lasting))
        for ratio, level, lasting in partials
    )
    return ring * np.minimum(time / 0.002, 1)


def pat(seconds, low, high, decay, seed):
    soft = band(noise(seconds, seed), low, high)
    time = clock(seconds)
    return soft / np.abs(soft).max() * np.exp(-time / decay) * np.minimum(time / 0.003, 1)


def wood(seconds, start_hertz, end_hertz, decay):
    time = clock(seconds)
    hertz = end_hertz + (start_hertz - end_hertz) * np.exp(-time / 0.012)
    return np.sin(2 * np.pi * np.cumsum(hertz) / RATE) * np.exp(-time / decay)


def placed(length, *parts):
    mixed = np.zeros(int(length * RATE))
    for at, samples in parts:
        start = int(at * RATE)
        kept = samples[: len(mixed) - start]
        mixed[start : start + len(kept)] += kept
    return mixed


def hover():
    return placed(0.08, (0, 0.8 * pat(0.08, 500, 2600, 0.012, 1)), (0, 0.35 * wood(0.08, 900, 720, 0.014)))


def press():
    return placed(0.16, (0, wood(0.16, 760, 430, 0.03)), (0, 0.5 * pat(0.16, 300, 3000, 0.012, 2)))


def confirm():
    return placed(
        0.9,
        (0, 0.5 * wood(0.16, 760, 430, 0.03)),
        (0.02, 0.6 * struck(0.8, 1046.5, 0.16)),
        (0.1, 0.7 * struck(0.8, 1568.0, 0.2)),
    )


def back():
    return placed(0.3, (0, wood(0.2, 520, 300, 0.04)), (0.0, 0.45 * pat(0.2, 200, 1500, 0.02, 3)))


def jingle():
    random = np.random.default_rng(7)
    bells = [
        (at + random.uniform(0, 0.02), random.uniform(0.3, 0.8) * struck(0.5, hertz, 0.07))
        for at, hertz in zip(
            np.arange(12) * 0.045, random.choice([2093, 2349, 2637, 3136, 3520, 4186], 12)
        )
    ]
    return placed(1.1, *bells)


def curtain():
    seconds = 0.75
    time = clock(seconds)
    swell = np.sin(np.pi * np.clip(time / seconds, 0, 1)) ** 1.6
    low = band(noise(seconds, 4), 150, 900)
    high = band(noise(seconds, 5), 900, 3500)
    return (low / np.abs(low).max() + 0.4 * high / np.abs(high).max() * swell) * swell


SOUNDS = {
    "ui_hover": hover,
    "ui_press": press,
    "ui_confirm": confirm,
    "ui_back": back,
    "ui_jingle": jingle,
    "ui_curtain": curtain,
}


def save(name, samples):
    with wave.open(os.path.join(SOURCES, f"{name}.wav"), "wb") as file:
        file.setnchannels(1)
        file.setsampwidth(2)
        file.setframerate(RATE)
        level = samples / np.abs(samples).max() * PEAK
        file.writeframes((level * 32767).astype("<i2").tobytes())


if __name__ == "__main__":
    for name, make in SOUNDS.items():
        save(name, make())
