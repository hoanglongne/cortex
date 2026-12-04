"""Faceless video: your Vietnamese recording + the English read by Kokoro, on drawn frames."""

from __future__ import annotations

import re
import tempfile
from dataclasses import dataclass, field
from pathlib import Path

import numpy as np

from . import audio, frames, subs
from .script import Video

LEAD = 0.25  # quiet before the first word
GAP = 0.15  # between parts of a scene
SCENE_GAP = 0.45  # after each scene
FPS = 30


@dataclass
class Result:
    mp4: Path
    srt: Path
    seconds: float
    cuts: list[float] = field(default_factory=list)
    warnings: list[str] = field(default_factory=list)


def timeline(video: Video, pieces: list[np.ndarray], english) -> tuple[list[np.ndarray], list[tuple[int, int, str, str, float]], list[tuple[float, float, str]]]:
    """Order the audio. Returns audio chunks, shots (scene, part, lang, text, seconds) and subtitle cues."""
    chunks = [audio.silence(LEAD)]
    shots, cues = [], []
    t = LEAD
    vi = iter(pieces)
    for si, scene in enumerate(video.scenes):
        for pi, (lang, text) in enumerate(scene.parts):
            a = audio.normalize(next(vi) if lang == 'vi' else english.say(text))
            dur = len(a) / audio.SR
            cues += subs.spread(t, t + dur, text)
            chunks += [a, audio.silence(GAP)]
            shots.append((si, pi, lang, text, dur + GAP))
            t += dur + GAP
        if scene.parts:
            chunks.append(audio.silence(SCENE_GAP))
            si_, pi_, lang_, text_, d = shots[-1]
            shots[-1] = (si_, pi_, lang_, text_, d + SCENE_GAP)
            t += SCENE_GAP
    if shots:
        s0 = shots[0]
        shots[0] = (*s0[:4], s0[4] + LEAD)
    return chunks, shots, cues


def build(video: Video, recording: str | Path | None, out_dir: str | Path, english, cuts: list[float] | None = None, deep: bool = False) -> Result:
    out = Path(out_dir)
    out.mkdir(parents=True, exist_ok=True)
    need = len(video.vi_pieces)
    if not video.scenes:
        raise ValueError('Kịch bản trống.')
    if need and recording is None:
        raise ValueError(f'Kịch bản có {need} đoạn tiếng Việt: cần file giọng bạn thu.')

    with tempfile.TemporaryDirectory() as tmp:
        tmp = Path(tmp)
        pieces, at, warnings = [], [], []
        if need:
            clean = tmp / 'clean.wav'
            audio.clean(recording, clean, deep=deep)
            pieces, at, warnings = audio.split(audio.load(clean), need, cuts)

        chunks, shots, cues = timeline(video, pieces, english)
        wav = tmp / 'mix.wav'
        audio.save(np.concatenate(chunks), wav)

        label = 'Giọng tiếng Anh: AI' if any(lang == 'en' for s in video.scenes for lang, _ in s.parts) else ''
        lst = tmp / 'frames.txt'
        with open(lst, 'w', encoding='utf-8') as f:
            last = ''
            for i, (si, _pi, lang, text, dur) in enumerate(shots):
                png = tmp / f'f{i:03d}.png'
                frames.faceless(str(png), re.sub(r'\s*\([^)]*\)\s*$', '', video.title), video.scenes[si].on_screen, text, lang, label)
                f.write(f"file '{png}'\nduration {dur:.3f}\n")
                last = str(png)
            f.write(f"file '{last}'\n")

        mp4 = out / f'{video.slug}.mp4'
        audio.ffmpeg(
            '-f', 'concat', '-safe', '0', '-i', str(lst), '-i', str(wav),
            '-vf', f'fps={FPS},format=yuv420p', '-c:v', 'libx264', '-preset', 'medium', '-crf', '20',
            '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', '-c:a', 'aac', '-b:a', '160k',
            '-shortest', '-movflags', '+faststart', str(mp4),
        )  # fmt: skip
    srt = out / f'{video.slug}.srt'
    srt.write_text(subs.srt(cues), encoding='utf-8')
    return Result(mp4, srt, sum(s[4] for s in shots), at, warnings)
