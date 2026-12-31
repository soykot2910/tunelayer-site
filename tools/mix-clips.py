"""Makes the noisy clips for the demo: public-domain speech with noise behind it. Called by tools/run.sh.

    python3 tools/mix-clips.py <work folder>

Speech: LibriVox readers (public domain, any use). Street: "Sunday in the city street noise1" by cori, released into
the public domain on Wikimedia Commons. Wind, hiss and the music are generated, so nobody else has rights in them.
Only the needed part of each recording is downloaded, once.
"""
import array
import math
import random
import subprocess
import sys
import wave
from pathlib import Path

WORK = Path(sys.argv[1])
MUSIC = Path(__file__).resolve().parents[2] / "TuneLayer" / ".build" / "demo" / "music.wav"
RATE = 48_000
STEP = 0.02
BOOKS = "https://www.archive.org/download"
VOICES = {
    "klett": f"{BOOKS}/prideandprejudice_1005_librivox/prideandprejudice_01_austen_64kb.mp3",
    "bulka": f"{BOOKS}/walden_version_2_nb_1501_librivox/walden_06_thoreau_64kb.mp3",
    "savage": f"{BOOKS}/pride_prejudice_krs_librivox/pride_and_prejudice_02_austen_64kb.mp3",
}
STREET = "https://upload.wikimedia.org/wikipedia/commons/5/5d/Sunday_in_the_city_street_noise1.ogg"
# clip: reader, noise, how far the noise is under the voice in dB, which matching piece of speech to take
CLIPS = {"sea": ("klett", "wind", 9, 0), "city": ("bulka", "street", 8, 0), "hills": ("savage", "hiss", 13, 0),
         "song": ("savage", "music", 7, 1)}


def fetch(name, url, start, length):
    path = WORK / f"{name}.wav"
    if not path.exists() or path.stat().st_size < length * RATE:
        print("downloading", name, flush=True)
        part = path.with_suffix(".part.wav")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(start), "-i", url,
                        "-t", str(length), "-ac", "1", "-ar", str(RATE), "-c:a", "pcm_s16le", str(part)], check=True, stdin=subprocess.DEVNULL)
        if part.stat().st_size < length * RATE:
            raise SystemExit(f"The download of {name} came out empty or too short. Run this again.")
        part.rename(path)
    return read(path)


def street(count):
    """The real street if Wikimedia lets us have it, else a generated rumble. Says which in street.txt."""
    path, note = WORK / "street.ogg", WORK / "street.txt"
    if not path.exists():
        print("downloading street", flush=True)
        # Waits as long as the server asks when it is busy, but not longer than two minutes.
        done = subprocess.run(["curl", "-fsSL", "--retry", "3", "--retry-max-time", "120", "--max-time", "120",
                               "-A", "sample-maker/1.0", "-o", str(path) + ".part", STREET])
        if done.returncode == 0:
            Path(str(path) + ".part").rename(path)
    if path.exists():
        sound = read(path)[20 * RATE:20 * RATE + count]
        if len(sound) == count:
            note.write_text("recorded")
            return sound
    print("the street recording isn't available, using a generated rumble", flush=True)
    note.write_text("generated")
    return generated("rumble", count)


def read(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-ac", "1", "-ar", str(RATE), "-f", "f32le", "-"],
                         check=True, capture_output=True, stdin=subprocess.DEVNULL).stdout
    return array.array("f", raw)


def db(sound):
    return 10 * math.log10(max(sum(v * v for v in sound) / max(1, len(sound)), 1e-12))


def sentences(sound, gap):
    """Start and end of every stretch of speech between pauses of `gap` seconds or more."""
    size = int(RATE * STEP)
    levels = [db(sound[i:i + size]) for i in range(0, len(sound) - size + 1, size)]
    limit = sorted(levels)[int(len(levels) * 0.95)] - 28
    found, start, quiet = [], None, 0
    for i, level in enumerate(levels):
        if level > limit:
            start = i if start is None else start
            quiet = 0
        elif start is not None:
            quiet += 1
            if quiet * STEP >= gap:
                found.append((max(0, start * STEP - 0.08), (i - quiet) * STEP + 0.2))
                start, quiet = None, 0
    return found[1:]  # the first may have begun before the download did


def speech(sound, pick):
    """Three sentences in a row, 7 to 10.5 s of talking, with one longer and one long pause between them."""
    # Pauses this long usually end a sentence; shorter ones only if a reader hardly rests.
    for gap in (0.6, 0.5, 0.4, 0.3):
        spoken = sentences(sound, gap)
        fits = [spoken[i:i + 3] for i in range(len(spoken) - 2)
                if 6.5 <= sum(b - a for a, b in spoken[i:i + 3]) <= 11 and all(b - a >= 1 for a, b in spoken[i:i + 3])]
        if len(fits) > pick:
            break
    else:
        raise SystemExit(f"No fitting speech found; sentences: {[(round(a, 1), round(b, 1)) for a, b in spoken]}")
    chosen = fits[-1] if pick else fits[0]
    out = array.array("f", bytes(4 * int(0.5 * RATE)))
    for (a, b), pause in zip(chosen, (1.1, 2.2, 0.5)):
        piece = sound[int(a * RATE):int(b * RATE)]
        edge = int(0.03 * RATE)
        for i in range(edge):
            piece[i] *= i / edge
            piece[-1 - i] *= i / edge
        out.extend(piece)
        out.extend(bytes_of_silence(pause))
    loud = [v for a in range(0, len(out), RATE // 50) if db(part := out[a:a + RATE // 50]) > -45 for v in part]
    gain = 10 ** ((-20 - db(loud)) / 20)
    return array.array("f", (v * gain for v in out)), [(round(a, 1), round(b, 1)) for a, b in chosen]


def bytes_of_silence(seconds):
    return array.array("f", bytes(4 * int(seconds * RATE)))


def generated(kind, count):
    """Wind: low, rumbling noise whose strength and color swing in gusts. Hiss: flat noise. Rumble: steady and low."""
    random.seed(12)
    out, low, lower, gust = array.array("f"), 0.0, 0.0, 0.5
    for i in range(count):
        white = random.uniform(-1, 1)
        if kind == "hiss":
            low += 0.55 * (white - low)
            out.append(low)
            continue
        if kind == "rumble":
            low += 0.03 * (white - low)
            out.append(low + 0.02 * white)
            continue
        if i % 480 == 0:
            t = i / RATE
            gust = 0.55 + 0.28 * math.sin(t * 1.9) + 0.17 * math.sin(t * 4.7 + 1)
        low += (0.012 + 0.05 * gust * gust) * (white - low)
        lower += 0.2 * (low - lower)
        out.append(lower * gust)
    return out


def main():
    WORK.mkdir(parents=True, exist_ok=True)
    for clip, (reader, noise, under, pick) in CLIPS.items():
        voice, where = speech(fetch(reader, VOICES[reader], 45, 110), pick)
        if noise == "street":
            behind = street(len(voice))
        elif noise == "music":
            behind = read(MUSIC)
            behind = (behind + behind)[:len(voice)]
        else:
            behind = generated(noise, len(voice))
        gain = 10 ** ((-20 - under - db(behind)) / 20)
        mix = [v + b * gain for v, b in zip(voice, behind)]
        top = max(1.0, max(map(abs, mix)) / 0.97)
        with wave.open(str(WORK / f"{clip}-before.wav"), "wb") as out:
            out.setparams((1, 2, RATE, 0, "NONE", ""))
            out.writeframes(array.array("h", (int(v / top * 32767) for v in mix)).tobytes())
        print(f"{clip}: {reader} {where}, {noise} {under} dB under, {len(mix) / RATE:.1f} s", flush=True)


if __name__ == "__main__":
    main()
