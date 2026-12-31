import json
import os
import re
import subprocess

RATE = 48000
BITRATE = "128k"
LOUDNESS_LUFS = -16.0
HERE = os.path.dirname(os.path.abspath(__file__))
SOURCES = os.path.join(HERE, "songs")
OUTPUT = os.path.join(HERE, "..", "..", "public", "music")
PIXABAY_ID = re.compile(r"-\d+$")
NOT_IN_A_URL = re.compile(r"[^a-z0-9]+")


def output_name(source):
    name = PIXABAY_ID.sub("", os.path.splitext(source)[0])
    return NOT_IN_A_URL.sub("-", name.lower()).strip("-") + ".ogg"


def loudness_of(path):
    report = subprocess.run(
        ["ffmpeg", "-hide_banner", "-nostats", "-i", path, "-vn", "-af", "loudnorm=print_format=json", "-f", "null", "-"],
        check=True,
        capture_output=True,
        text=True,
    ).stderr
    return float(json.loads(report[report.rindex("{") : report.rindex("}") + 1])["input_i"])


def encode(source):
    path = os.path.join(SOURCES, source)
    output = os.path.join(OUTPUT, output_name(source))
    gain = LOUDNESS_LUFS - loudness_of(path)
    subprocess.run(
        [
            "ffmpeg", "-v", "error", "-y", "-i", path, "-vn",
            "-af", f"volume={gain:.2f}dB:precision=float", "-ar", str(RATE),
            "-c:a", "libopus", "-b:a", BITRATE, "-vbr", "on", "-application", "audio",
            "-map_metadata", "-1", output,
        ],
        check=True,
    )
    print(
        f"{os.path.basename(output)}: {os.path.getsize(path) / 1e6:.2f} MB to "
        f"{os.path.getsize(output) / 1e6:.2f} MB, {gain:+.1f} dB"
    )


def main():
    os.makedirs(OUTPUT, exist_ok=True)
    for source in sorted(os.listdir(SOURCES)):
        encode(source)


if __name__ == "__main__":
    main()
