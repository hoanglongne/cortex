"""Faceless video: your Vietnamese recording + the English read by Kokoro; the picture is drawn by the Remotion studio."""

from __future__ import annotations

import tempfile
from dataclasses import dataclass, field
from pathlib import Path

import numpy as np

from . import audio, spec, studio, subs
from .script import Video

LEAD = 0.25  # quiet before the first word
GAP = 0.15  # between parts of a scene
SCENE_GAP = 0.45  # after each scene


@dataclass
class Result:
    mp4: Path
    srt: Path
    seconds: float
    cuts: list[float] = field(default_factory=list)
    warnings: list[str] = field(default_factory=list)


def timeline(video: Video, pieces: list[np.ndarray], english) -> tuple[list[np.ndarray], list[tuple[int, float, float]], list[tuple[float, float, str, str]]]:
    """Order the audio. Returns audio chunks, scene spans (scene, start, end) and subtitle cues (start, end, text, lang)."""
    chunks = [audio.silence(LEAD)]
    spans, cues = [], []
    t = LEAD
    vi = iter(pieces)
    for si, scene in enumerate(video.scenes):
        if not scene.parts:
            continue
        s0 = t
        for lang, text in scene.parts:
            a = audio.normalize(next(vi) if lang == 'vi' else english.say(text))
            dur = len(a) / audio.SR
            cues += [(x, y, z, lang) for x, y, z in subs.spread(t, t + dur, text)]
            chunks += [a, audio.silence(GAP)]
            t += dur + GAP
        chunks.append(audio.silence(SCENE_GAP))
        t += SCENE_GAP
        spans.append((si, 0.0 if not spans else s0, t))
    return chunks, spans, cues


def build(video: Video, recording: str | Path | None, out_dir: str | Path, english, cuts: list[float] | None = None, deep: bool = False, size: str = '9:16') -> Result:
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

        chunks, spans, cues = timeline(video, pieces, english)
        audio.save(np.concatenate(chunks), tmp / 'mix.wav')
        seconds = spans[-1][2] if spans else LEAD
        ai = any(lang == 'en' for s in video.scenes for lang, _ in s.parts)
        sp = spec.build(video, spans, cues, seconds, size=size, audio='mix.wav', ai_voice=ai)
        mp4 = out / f'{video.slug}.mp4'
        studio.render(sp, tmp, mp4)
    srt = out / f'{video.slug}.srt'
    srt.write_text(subs.srt([c[:3] for c in cues]), encoding='utf-8')
    return Result(mp4, srt, seconds, at, warnings)
