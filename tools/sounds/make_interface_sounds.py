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


def star_catch():
    climb = [523.3, 587.3, 659.3, 784.0, 880.0, 1046.5, 1174.7, 1318.5, 1568.0]
    starts = np.linspace(0, 1, len(climb)) ** 0.7 * 0.9
    rising = [(at, (0.25 + 0.05 * step) * struck(0.6, hertz, 0.09)) for step, (at, hertz) in enumerate(zip(starts, climb))]
    seconds = 0.6
    time = clock(seconds)
    hertz = 500 + 2600 * (time / seconds) ** 0.6
    whoosh = band(noise(seconds, 11), 700, 5000)
    whoosh = whoosh / np.abs(whoosh).max() * np.sin(np.pi * time / seconds) ** 0.7
    whistle = 0.3 * np.sin(2 * np.pi * np.cumsum(hertz) / RATE) * np.exp(-time / 0.22)
    chord = [(1.24, 0.5 * struck(1.4, hertz, 0.4)) for hertz in (1046.5, 1318.5, 1568.0, 2093.0)]
    return placed(2.7, *rising, (1.2, 0.55 * whoosh + whistle), *chord)


def star_count():
    return placed(1.0, (0, 0.5 * struck(0.8, 1318.5, 0.14)), (0.09, 0.8 * struck(0.9, 2093.0, 0.22)))


def star_station():
    hum_seconds = 0.9
    time = clock(hum_seconds)
    hertz = 110 + 220 * (time / hum_seconds) ** 1.5
    hum = 0.5 * np.sin(2 * np.pi * np.cumsum(hertz) / RATE) * (time / hum_seconds) * np.minimum((hum_seconds - time) / 0.1, 1)
    notes = [(0.7 + 0.11 * step, 0.7 * struck(1.6, hertz, 0.35)) for step, hertz in enumerate((784.0, 987.8, 1174.7, 1568.0))]
    return placed(2.6, (0, hum), *notes)


def refuse():
    return placed(0.35, (0, wood(0.16, 300, 210, 0.045)), (0.12, 0.9 * wood(0.2, 240, 165, 0.055)))


def appear():
    seconds = 0.22
    time = clock(seconds)
    hertz = 320 + 760 * (time / seconds) ** 1.6
    pop = np.sin(2 * np.pi * np.cumsum(hertz) / RATE) * np.sin(np.pi * time / seconds) ** 0.8
    return placed(
        1.0,
        (0, 0.6 * pop),
        (0.17, 0.5 * struck(0.8, 1174.7, 0.13)),
        (0.25, 0.65 * struck(0.75, 1760.0, 0.2)),
    )


def go_back():
    seconds = 0.42
    time = clock(seconds)
    rush = band(noise(seconds, 13), 500, 3800)
    rush = rush / np.abs(rush).max() * np.sin(np.pi * time / seconds) ** 1.3
    hertz = 260 + 900 * np.exp(-time / 0.14)
    slide = 0.45 * np.sin(2 * np.pi * np.cumsum(hertz) / RATE) * np.sin(np.pi * time / seconds)
    return placed(
        1.1,
        (0, 0.5 * wood(0.16, 760, 430, 0.03)),
        (0.02, 0.5 * rush + slide),
        (0.4, 0.6 * struck(0.7, 1046.5, 0.17)),
    )


def buzz(seconds, hertz, sweep=0.0):
    time = clock(seconds)
    voices = np.zeros(len(time))
    for detune, level in ((0.994, 0.7), (1.0, 1.0), (1.006, 0.7), (0.5, 0.55)):
        pitch = hertz * detune * (1 + sweep * np.exp(-time / 0.05))
        phase = 2 * np.pi * np.cumsum(pitch) / RATE
        for partial in range(1, 22):
            if hertz * detune * partial > 9000:
                break
            voices += level * np.sin(phase * partial) / partial
    return np.tanh(1.5 * voices / np.abs(voices).max())


def held(samples, attack, release):
    time = clock(len(samples) / RATE)
    length = len(samples) / RATE
    rise = np.minimum(time / attack, 1)
    fall = np.clip((length - time[: len(samples)]) / release, 0, 1) ** 1.5
    return samples * rise[: len(samples)] * fall


def countdown_beep():
    return held(buzz(0.42, 392.0), 0.004, 0.16)


def countdown_go():
    fifth = 0.45 * buzz(1.0, 1174.7, 0.02)
    return held(buzz(1.0, 784.0, 0.02) + fifth, 0.004, 0.6)


SOUNDS = {
    "ui_hover": hover,
    "ui_press": press,
    "ui_confirm": confirm,
    "ui_back": back,
    "ui_jingle": jingle,
    "ui_curtain": curtain,
    "ui_star_count": star_count,
    "ui_refuse": refuse,
    "ui_appear": appear,
    "ui_return": go_back,
    "countdown_beep": countdown_beep,
    "countdown_go": countdown_go,
    "star_catch": star_catch,
    "star_station": star_station,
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
