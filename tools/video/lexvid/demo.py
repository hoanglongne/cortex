"""Feature video from a recorded flow (studio/record.mjs): an opening title, the phone with
the recording and its steps, a closing card. Optional sound: your own narration or music."""

from __future__ import annotations

import json
import shutil
import subprocess
import tempfile
from dataclasses import dataclass
from pathlib import Path

from . import spec, studio
from .script import slug

FORMAT = 'lexica-flow/1'
INTRO = 2.2
OUTRO = 2.6


@dataclass
class Result:
    mp4: Path
    seconds: float


def load(path: str | Path) -> dict:
    p = Path(path)
    data = json.loads(p.read_text(encoding='utf-8'))
    if data.get('format') != FORMAT:
        raise ValueError(f'{p.name}: không phải file quay flow ({FORMAT}). Quay bằng: node tools/video/studio/record.mjs <flow>.ts')
    video = p.parent / data['video']
    if not video.exists():
        raise ValueError(f'Không thấy {video.name} cạnh {p.name}.')
    data['_video_path'] = video
    return data


def seconds_of(path: Path) -> float:
    out = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(path)], capture_output=True, text=True, check=True)
    return float(out.stdout)


def make_spec(flow: dict, *, size: str = '9:16', title: str | None = None, sub: str | None = None, outro: str | None = None, outro_sub: str | None = None, audio: str | None = None) -> dict:
    dur = float(flow['duration'])
    start = INTRO
    end = start + dur
    scenes = [
        {'type': 'title', 'start': 0, 'end': INTRO, 'title': title or flow['title'], **({'subtitle': sub} if sub else {})},
        {
            'type': 'phone',
            'start': start,
            'end': round(end, 3),
            'video': flow['video'],
            'screen': {'width': flow.get('width', 390), 'height': flow.get('height', 844)},
            'steps': [{k: v for k, v in s.items() if k in ('at', 'label', 'x', 'y', 'zoom')} for s in flow.get('steps', []) if s['at'] < dur],
        },
        {'type': 'outro', 'start': round(end, 3), 'end': round(end + OUTRO, 3), 'text': outro or 'Lexica', **({'sub': outro_sub} if outro_sub else {})},
    ]
    if size not in spec.SIZES:
        raise ValueError(f'Khung {size} không có.')
    out = {'format': spec.FORMAT, 'title': title or flow['title'], 'size': size, 'fps': 30, 'duration': round(end + OUTRO, 3), 'tag': 'tính năng', 'scenes': scenes, 'captions': []}
    if audio:
        out['audio'] = audio
    return out


def build(flow_path: str | Path, out_dir: str | Path, *, size: str = '9:16', title: str | None = None, sub: str | None = None, outro: str | None = None, outro_sub: str | None = None, audio: str | Path | None = None) -> Result:
    flow = load(flow_path)
    out = Path(out_dir)
    out.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        tmp = Path(tmp)
        shutil.copy(flow['_video_path'], tmp / flow['video'])
        name = None
        if audio:
            name = 'am-thanh' + Path(audio).suffix.lower()
            shutil.copy(audio, tmp / name)
        sp = make_spec(flow, size=size, title=title, sub=sub, outro=outro, outro_sub=outro_sub, audio=name)
        mp4 = out / f'{slug(sp["title"])}.mp4'
        studio.render(sp, tmp, mp4)
    return Result(mp4, sp['duration'])
