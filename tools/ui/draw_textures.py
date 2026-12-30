import os
from dataclasses import dataclass

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
OUTPUT = os.path.join(HERE, "..", "..", "src", "ui", "art")

OVERSAMPLING = 3
INK = (74, 14, 26)
SHADE = np.array([222, 210, 219])
LIGHT = np.array([255, 252, 247])

FELT_SIZE = 192
FELT_FIBERS = 5200
FELT_STRENGTH = 26


@dataclass
class Fleece:
    name: str
    corner: int
    middle: int
    band_center: int
    corner_radius: int
    band_half_width: float
    tuft: tuple
    spacing: float
    ink_width: float
    tufts_deep: int = 5

    @property
    def size(self):
        return 2 * self.corner + self.middle


FLEECES = [
    Fleece("fleece.webp", 64, 128, 24, 18, 9, (5.5, 9.5), 4, 2.2),
    Fleece("fleece_pill.webp", 128, 128, 30, 98, 12, (9, 15), 7, 5),
]


def ring_points(random, fleece):
    middle, tuft = fleece.middle, fleece.tuft
    straight = []
    for along in np.arange(0, middle, fleece.spacing):
        for _ in range(fleece.tufts_deep):
            across = np.clip(random.normal(0, 0.55), -1, 1) * fleece.band_half_width
            straight.append((along + random.uniform(-2, 2), across, random.uniform(*tuft), random.random()))
    straight.sort(key=lambda tuft: tuft[3])
    points = []
    low, high = fleece.band_center, fleece.size - fleece.band_center
    start, end = low + fleece.corner_radius, high - fleece.corner_radius
    for along, across, radius, order in straight:
        for repeat in (-1, 0, 1):
            at = fleece.corner + along + repeat * middle
            if not start <= at <= end:
                continue
            points.append((at, low + across, radius, order))
            points.append((at, high + across, radius, order))
            points.append((low + across, at, radius, order))
            points.append((high + across, at, radius, order))
    arc_steps = int(fleece.corner_radius * np.pi / 2 / fleece.spacing) + 1
    for center_x, center_y, turn in ((start, start, 2), (end, start, 3), (end, end, 0), (start, end, 1)):
        for step in np.linspace(0, 1, arc_steps):
            angle = (turn + step) * np.pi / 2
            for _ in range(fleece.tufts_deep):
                reach = fleece.corner_radius + np.clip(random.normal(0, 0.55), -1, 1) * fleece.band_half_width
                points.append(
                    (
                        center_x + np.cos(angle) * reach,
                        center_y + np.sin(angle) * reach,
                        random.uniform(*tuft),
                        random.random(),
                    )
                )
    return sorted(points, key=lambda tuft: tuft[3])


def draw_fleece(shape):
    random = np.random.default_rng(24)
    size = shape.size * OVERSAMPLING
    fleece = Image.new("RGBA", (size, size))
    pen = ImageDraw.Draw(fleece)
    outline = Image.new("L", (size, size))
    outline_pen = ImageDraw.Draw(outline)

    def disc(target, x, y, radius, fill):
        box = [(value) * OVERSAMPLING for value in (x - radius, y - radius, x + radius, y + radius)]
        target.ellipse(box, fill=fill)

    points = ring_points(random, shape)
    for x, y, radius, _ in points:
        disc(outline_pen, x, y, radius + shape.ink_width, 255)
    for x, y, radius, order in points:
        for share in np.linspace(0, 1, 6):
            tone = SHADE + (LIGHT - SHADE) * (0.35 + 0.65 * share)
            shift = radius * 0.32 * share
            disc(pen, x - shift * 0.6, y - shift, radius * (1 - 0.62 * share), tuple(int(v) for v in tone))
    inked = Image.new("RGBA", (size, size), INK + (0,))
    inked.putalpha(outline)
    inked.alpha_composite(fleece)
    small = inked.resize((shape.size, shape.size), Image.LANCZOS)
    small.save(os.path.join(OUTPUT, shape.name), quality=88, method=6)


def draw_felt():
    random = np.random.default_rng(12)
    field = Image.new("L", (FELT_SIZE * 3, FELT_SIZE * 3), 128)
    pen = ImageDraw.Draw(field, "L")
    for _ in range(FELT_FIBERS):
        x, y = random.uniform(0, FELT_SIZE, 2)
        angle = random.uniform(0, np.pi)
        length = random.uniform(4, 13)
        tone = int(random.choice([70, 190]))
        for shift_x in (0, 1, 2):
            for shift_y in (0, 1, 2):
                at_x, at_y = x + shift_x * FELT_SIZE, y + shift_y * FELT_SIZE
                pen.line(
                    [at_x, at_y, at_x + np.cos(angle) * length, at_y + np.sin(angle) * length],
                    fill=tone,
                )
    soft = field.filter(ImageFilter.GaussianBlur(0.7))
    tile = np.asarray(soft.crop((FELT_SIZE, FELT_SIZE, 2 * FELT_SIZE, 2 * FELT_SIZE)), dtype=float)
    away = (tile - tile.mean()) / tile.std()
    pixels = np.zeros((FELT_SIZE, FELT_SIZE, 4), dtype=np.uint8)
    pixels[..., :3] = np.where(away[..., None] > 0, 255, 0)
    pixels[..., 3] = np.clip(np.abs(away) * FELT_STRENGTH * 0.5, 0, 60)
    Image.fromarray(pixels).save(os.path.join(OUTPUT, "felt.webp"), quality=80, method=6)


if __name__ == "__main__":
    os.makedirs(OUTPUT, exist_ok=True)
    for shape in FLEECES:
        draw_fleece(shape)
    draw_felt()
