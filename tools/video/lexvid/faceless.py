"""Faceless video: your Vietnamese recording + the English read by Kokoro; the picture is drawn by the Remotion studio."""

from __future__ import annotations

import tempfile
from dataclasses import dataclass, field
from pathlib import Path

import numpy as np

from . import audio, spec, studio, subs
from .options import normalize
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


def timeline(video: Video, pieces: list[np.ndarray], english, options: dict | None = None):
    """Order the audio. Returns audio chunks, scene spans (scene, start, end), subtitle cues (start, end, text, lang)
    and when each part is said, per scene."""
    o = normalize(options)
    lead, gap, scene_gap = o['lead'], o['gap'], o['sceneGap']
    chunks = [audio.silence(lead)]
    spans, cues = [], []
    spoken: dict[int, list[tuple[str, str, float]]] = {}
    t = lead
    vi = iter(pieces)
    for si, scene in enumerate(video.scenes):
        s0 = t
        if not scene.parts:
            # Nothing said (a title, a silent wrong/right): show it for its scripted time
            if scene.screen or scene.on_screen:
                hold = min(max(scene.end - scene.start, 1.5), 6.0)
                chunks.append(audio.silence(hold))
                t += hold
                spans.append((si, 0.0 if not spans else s0, t))
            continue
        for lang, text in scene.parts:
            a = audio.normalize(next(vi) if lang == 'vi' else english.say(text))
            dur = len(a) / audio.SR
            spoken.setdefault(si, []).append((lang, text, t))
            cues += [(x, y, z, lang) for x, y, z in subs.spread(t, t + dur, text)]
            chunks += [a, audio.silence(gap)]
            t += dur + gap
        chunks.append(audio.silence(scene_gap))
        t += scene_gap
        spans.append((si, 0.0 if not spans else s0, t))
    return chunks, spans, cues, spoken


def build(video: Video, recording: str | Path | None, out_dir: str | Path, english, cuts: list[float] | None = None, deep: bool = False, size: str | None = None, options: dict | None = None, music: str | Path | None = None) -> Result:
    options = options if options is not None else video.extra.get('options')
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

        chunks, spans, cues, spoken = timeline(video, pieces, english, options)
        audio.save(np.concatenate(chunks), tmp / 'mix.wav')
        seconds = spans[-1][2] if spans else normalize(options)['lead']
        ai = any(lang == 'en' for s in video.scenes for lang, _ in s.parts)
        sp = spec.build(video, spans, cues, seconds, size=size or video.extra.get('size', '9:16'), tag=video.extra.get('tag', ''), audio='mix.wav', ai_voice=ai, warnings=warnings, spoken=spoken, options=options)
        mp4 = out / f'{video.slug}.mp4'
        note = studio.render(sp, tmp, mp4, music=music)
        if note:
            warnings.append(note)
    srt = out / f'{video.slug}.srt'
    srt.write_text(subs.srt([c[:3] for c in cues]), encoding='utf-8')
    return Result(mp4, srt, seconds, at, warnings)
