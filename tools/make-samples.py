"""Turns the clips that TuneLayer cleaned into the demo's sounds. Called by tools/run.sh.

    python3 tools/make-samples.py

Writes the voice and the background the app made as two MP3 files that play in sync, plus samples.js with their measured
bars and pauses. Needs ffmpeg.
"""
import array
import json
import math
import subprocess
from pathlib import Path

SITE = Path(__file__).resolve().parent.parent
CLIPS = SITE.parent / "TuneLayer" / ".build" / "site-samples"
RATE = 44_100
SLICES = 220  # as many as the app's SoundBars
SAMPLES = ["sea", "city", "hills", "song"]


def load(name):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(CLIPS / name), "-ac", "1", "-ar", str(RATE), "-f", "f32le", "-"],
                         check=True, capture_output=True).stdout
    return array.array("f", raw)


def pauses(voice, source):
    """The rules of the app's PauseFinder: 20 ms steps, 30 dB under the loud parts, at least 0.7 s, 0.15 s left on each side."""
    step, size = 0.02, int(RATE * 0.02)

    def levels(sound):
        return [10 * math.log10(max(sum(v * v for v in sound[i:i + size]) / size, 1e-12))
                for i in range(0, len(sound) - size + 1, size)]
    voice, source = levels(voice), levels(source)
    talking = sorted(v for v, s in zip(voice, source) if v - s > -24 and v > -60)
    limit = talking[int((len(talking) - 1) * 0.95)] - 30
    found, start = [], None
    for i in range(len(voice) + 1):
        if i < len(voice) and voice[i] < limit:
            start = i if start is None else start
        elif start is not None:
            if (i - start) * step >= 0.7 - step / 2:
                found.append([round(0 if start == 0 else start * step + 0.15, 3),
                              round(i * step - (0 if i == len(voice) else 0.15), 3)])
            start = None
    return found


def peaks(sound):
    size = len(sound) / SLICES
    return [max(map(abs, sound[int(i * size):int((i + 1) * size)])) for i in range(SLICES)]


def write(name, sound):
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(RATE), "-ac", "1", "-i", "-",
                    "-c:a", "libmp3lame", "-b:a", "96k", str(SITE / "samples" / name)], check=True, input=sound.tobytes())


def main():
    (SITE / "samples").mkdir(exist_ok=True)
    data = {}
    for name in SAMPLES:
        data[name] = add(name, load(f"{name}/stems/vocals.caf"), load(f"{name}/stems/other.caf"))
    (SITE / "samples.js").write_text(
        "// Written by tools/make-samples.py. Bars and pauses are measured from the sounds in samples/.\n"
        f"const SAMPLES = {json.dumps(data, separators=(',', ':'))};\n")


def add(name, voice, rest):
    count = min(len(voice), len(rest))
    voice, rest = voice[:count], rest[:count]
    mix = array.array("f", (v + r for v, r in zip(voice, rest)))
    # Room for the full mix, the same change for both parts.
    gain = 0.89 / max(map(abs, mix))
    voice, rest = (array.array("f", (v * gain for v in part)) for part in (voice, rest))
    write(f"{name}-voice.mp3", voice)
    write(f"{name}-rest.mp3", rest)
    mine, other = peaks(voice), peaks(rest)
    top = max(v + r for v, r in zip(mine, other))
    result = {"length": round(count / RATE, 3), "pauses": pauses(voice, mix),
              "voice": [round(v / top, 3) for v in mine], "rest": [round(v / top, 3) for v in other]}
    print(name, result["length"], "s, pauses", result["pauses"])
    return result


if __name__ == "__main__":
    main()
