"""Filmed video: clean the sound, cut the pauses (auto-editor); the Remotion studio adds the on-screen text and subtitles."""

from __future__ import annotations

import json
import shutil
import subprocess
import tempfile
from dataclasses import dataclass, field
from fractions import Fraction
from pathlib import Path

from . import audio, spec, studio, subs
from .script import Video


@dataclass
class Clip:
    out: float  # where it starts in the edited video (seconds)
    src: float  # where it starts in the original
    dur: float


@dataclass
class Result:
    mp4: Path
    srt: Path
    kdenlive: Path | None
    seconds: float
    cuts: list[float] = field(default_factory=list)
    warnings: list[str] = field(default_factory=list)


def read_timeline(v3: dict) -> list[Clip]:
    """auto-editor's v3 timeline (frames) → kept clips in seconds."""
    tb = Fraction(v3['timebase'])
    track = v3['v'][0] if v3.get('v') else v3['a'][0]
    return [Clip(float(c['start'] / tb), float(c['offset'] / tb), float(c['dur'] / tb)) for c in track]


def map_time(t: float, clips: list[Clip]) -> float:
    """A time in the original → the same moment in the edited video. Cut-out moments land on the next kept clip."""
    for c in clips:
        if t < c.src:
            return c.out
        if t < c.src + c.dur:
            return c.out + (t - c.src)
    return clips[-1].out + clips[-1].dur if clips else t


def auto_editor() -> str:
    exe = shutil.which('auto-editor')
    if not exe:
        raise RuntimeError('Chưa có auto-editor: pip install auto-editor')
    return exe


def cues_for(video: Video, spans: list[tuple[float, float]], spoken: dict | None = None) -> list[tuple[float, float, str, str, int]]:
    """Subtitle cues (start, end, text, lang, scene) inside each scene's speech, shared by length.
    Fills spoken (scene → [(lang, text, start)]) when given."""
    out = []
    spoken = {} if spoken is None else spoken
    talking = [i for i, s in enumerate(video.scenes) if s.parts]
    for si, (a, b) in zip(talking, spans):
        parts = video.scenes[si].parts
        total = sum(len(t) for _, t in parts) or 1
        t = a
        for lang, text in parts:
            d = (b - a) * len(text) / total
            spoken.setdefault(si, []).append((lang, text, t))
            out += [(x, y, z, lang, si) for x, y, z in subs.spread(t, t + d, text)]
            t += d
    return out


def build(video: Video, clip: str | Path, out_dir: str | Path, cuts: list[float] | None = None, deep: bool = False, margin: float = 0.2, kdenlive: bool = True, size: str | None = None) -> Result:
    out = Path(out_dir)
    out.mkdir(parents=True, exist_ok=True)
    talking = [s for s in video.scenes if s.parts]
    if not talking:
        raise ValueError('Kịch bản không có dòng NÓI nào.')
    exe = auto_editor()

    with tempfile.TemporaryDirectory() as tmp:
        tmp = Path(tmp)
        # 1. Clean sound, put it back on the video (kept next to the output: the Kdenlive project uses it)
        clean_wav = tmp / 'clean.wav'
        audio.clean(clip, clean_wav, deep=deep)
        src = out / f'{video.slug}.goc-da-loc-on.mp4'
        audio.ffmpeg('-i', str(clip), '-i', str(clean_wav), '-map', '0:v:0', '-map', '1:a:0', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', str(src))

        # 2. Where scenes are, in the original: the longest pauses
        a = audio.load(clean_wav)
        if cuts is not None:
            if len(cuts) != len(talking) - 1:
                raise audio.SplitError(f'--cuts có {len(cuts)} chỗ cắt, cần {len(talking) - 1} (cho {len(talking)} cảnh).')
            at, warnings = sorted(cuts), []
        else:
            at, warnings = audio.boundaries(a, len(talking), 'cảnh')
        edges = [0.0, *at, len(a) / audio.SR]
        src_spans = []
        for s, e in zip(edges, edges[1:]):
            x, y = audio.speech_span(a[int(s * audio.SR) : int(e * audio.SR)], 0, 0)
            src_spans.append((s + x, s + y))

        # 3. Cut the pauses
        m = f'{margin}s'
        common = [exe, str(src), '--margin', m, '--no-open', '-q']
        subprocess.run([*common, '--export', 'v3', '-o', str(tmp / 'tl.v3')], check=True, capture_output=True)
        clips = read_timeline(json.loads((tmp / 'tl.v3').read_text()))
        cut = tmp / 'cut.mp4'  # stays in tmp: it is the studio's background
        subprocess.run([*common, '-o', str(cut)], check=True, capture_output=True)
        project = None
        if kdenlive:
            project = out / f'{video.slug}.kdenlive'
            subprocess.run([*common, '--export', 'kdenlive', '-o', str(project)], check=True, capture_output=True)
        length = clips[-1].out + clips[-1].dur if clips else len(a) / audio.SR

        # 4. Subtitles and on-screen text in edited time; each scene shows until the next starts
        spans = [(map_time(s, clips), map_time(e, clips)) for s, e in src_spans]
        spoken: dict = {}
        cues = cues_for(video, spans, spoken)
        spoken_idx = [i for i, s in enumerate(video.scenes) if s.parts]
        starts = [0.0, *(x for x, _ in spans[1:])]
        scene_spans = [(si, a, b) for si, a, b in zip(spoken_idx, starts, [*starts[1:], length])]

        # 5. Draw it over the cut clip
        sp = spec.build(video, scene_spans, [c[:4] for c in cues], length, size=size or video.extra.get('size', '9:16'), tag=video.extra.get('tag', 'câu chêm'), background='cut.mp4', warnings=warnings, spoken=spoken)
        mp4 = out / f'{video.slug}.mp4'
        studio.render(sp, tmp, mp4)

    srt = out / f'{video.slug}.srt'
    srt.write_text(subs.srt([(a_, b_, t_) for a_, b_, t_, _l, _s in cues]), encoding='utf-8')
    return Result(mp4, srt, project, length, at, warnings)
