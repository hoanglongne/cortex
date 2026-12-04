"""Filmed video: clean the sound, cut the pauses (auto-editor), add the on-screen text and subtitles."""

from __future__ import annotations

import json
import shutil
import subprocess
import tempfile
from dataclasses import dataclass, field
from fractions import Fraction
from pathlib import Path

from . import audio, frames, subs
from .script import Video

FPS = 30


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


def cues_for(video: Video, spans: list[tuple[float, float]]) -> list[tuple[float, float, str, str, int]]:
    """Subtitle cues (start, end, text, lang, scene) inside each scene's speech, shared by length."""
    out = []
    spoken = [i for i, s in enumerate(video.scenes) if s.parts]
    for si, (a, b) in zip(spoken, spans):
        parts = video.scenes[si].parts
        total = sum(len(t) for _, t in parts) or 1
        t = a
        for lang, text in parts:
            d = (b - a) * len(text) / total
            out += [(x, y, z, lang, si) for x, y, z in subs.spread(t, t + d, text)]
            t += d
    return out


def build(video: Video, clip: str | Path, out_dir: str | Path, cuts: list[float] | None = None, deep: bool = False, margin: float = 0.2, kdenlive: bool = True) -> Result:
    out = Path(out_dir)
    out.mkdir(parents=True, exist_ok=True)
    spoken = [s for s in video.scenes if s.parts]
    if not spoken:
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
            if len(cuts) != len(spoken) - 1:
                raise audio.SplitError(f'--cuts có {len(cuts)} chỗ cắt, cần {len(spoken) - 1} (cho {len(spoken)} cảnh).')
            at, warnings = sorted(cuts), []
        else:
            at, warnings = audio.boundaries(a, len(spoken), 'cảnh')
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
        cut = tmp / 'cut.mp4'
        subprocess.run([*common, '-o', str(cut)], check=True, capture_output=True)
        project = None
        if kdenlive:
            project = out / f'{video.slug}.kdenlive'
            subprocess.run([*common, '--export', 'kdenlive', '-o', str(project)], check=True, capture_output=True)
        length = clips[-1].out + clips[-1].dur if clips else len(a) / audio.SR

        # 4. Subtitles and on-screen text, in edited time
        spans = [(map_time(s, clips), map_time(e, clips)) for s, e in src_spans]
        cues = cues_for(video, spans)
        spoken_idx = [i for i, s in enumerate(video.scenes) if s.parts]
        scene_at = []  # (start, scene index): each scene's text shows from its start until the next
        for si, (s, _e) in zip(spoken_idx, spans):
            scene_at.append((s, si))

        def scene_for(t: float) -> int:
            cur = scene_at[0][1]
            for s, si in scene_at:
                if t >= s - 0.05:
                    cur = si
            return cur

        marks = sorted({0.0, length, *(c[0] for c in cues), *(c[1] for c in cues), *(s for s, _ in scene_at)})
        lst = tmp / 'overlay.txt'
        cache: dict[tuple, Path] = {}
        with open(lst, 'w', encoding='utf-8') as f:
            last = None
            for t0, t1 in zip(marks, marks[1:]):
                if t1 - t0 < 1e-3:
                    continue
                mid = (t0 + t1) / 2
                cue = next((c for c in cues if c[0] <= mid < c[1]), None)
                si = scene_for(mid)
                key = (video.scenes[si].on_screen, cue[2] if cue else '', cue[3] if cue else 'vi')
                if key not in cache:
                    cache[key] = tmp / f'o{len(cache):03d}.png'
                    frames.overlay(str(cache[key]), *key)
                f.write(f"file '{cache[key]}'\nduration {t1 - t0:.3f}\n")
                last = cache[key]
            f.write(f"file '{last}'\n")

        # 5. Put it together: 9:16, text on top
        mp4 = out / f'{video.slug}.mp4'
        audio.ffmpeg(
            '-i', str(cut), '-f', 'concat', '-safe', '0', '-i', str(lst),
            '-filter_complex',
            f'[0:v]scale={frames.W}:{frames.H}:force_original_aspect_ratio=increase,crop={frames.W}:{frames.H},setsar=1,fps={FPS}[b];'
            f'[1:v]fps={FPS},format=rgba[o];[b][o]overlay=0:0:format=auto,format=yuv420p[v]',
            '-map', '[v]', '-map', '0:a', '-c:v', 'libx264', '-preset', 'medium', '-crf', '20',
            '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', '-c:a', 'aac', '-b:a', '160k',
            '-t', f'{length:.3f}', '-movflags', '+faststart', str(mp4),
        )  # fmt: skip

    srt = out / f'{video.slug}.srt'
    srt.write_text(subs.srt([(a_, b_, t_) for a_, b_, t_, _l, _s in cues]), encoding='utf-8')
    return Result(mp4, srt, project, length, at, warnings)
