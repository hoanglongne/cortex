"""Hand a spec to the Remotion studio (tools/video/studio) and finish the sound."""

from __future__ import annotations

import json
import shutil
import subprocess
from pathlib import Path

from . import audio

STUDIO = Path(__file__).resolve().parent.parent / 'studio'


def problems() -> list[str]:
    out = []
    if not shutil.which('node'):
        out.append('Chưa có Node.js (cần bản 20 trở lên) để dựng hình.')
    if not (STUDIO / 'node_modules' / 'remotion').exists():
        out.append(f'Chưa cài phần dựng hình: cd {STUDIO} && npm ci')
    return out


def cover_path(mp4: Path) -> Path:
    """The cover image (thumbnail) written next to a video."""
    return mp4.with_name(mp4.stem + '.cover.png')


# The free Supabase bucket refuses files over 50 MB: above this the picture is rendered again at 720p
MAX_MP4 = 45 * 1024 * 1024


def render(spec: dict, assets: Path, mp4: Path, quiet: bool = True, cover: bool = True, music: str | Path | None = None) -> str | None:
    """assets: folder holding the files the spec names. The spec is written there too.
    cover: also write <name>.cover.png next to the mp4.
    music: a music file (yours to use) mixed under the voice, quieter while someone speaks.
    Returns a note (Vietnamese) when the picture had to be lowered to 720p to fit the size limit, else None."""
    p = problems()
    if p:
        raise RuntimeError(' '.join(p))
    for name, src in spec.pop('_files', {}).items():
        shutil.copy(src, assets / name)
    spec_path = assets / 'spec.json'
    spec_path.write_text(json.dumps(spec, ensure_ascii=False, indent=1), encoding='utf-8')
    raw = assets / 'remotion.mp4'
    _node(spec_path, raw, assets, quiet)
    if cover:
        _node(spec_path, cover_path(mp4), assets, quiet, '--cover')
    note = None
    _finish(raw, mp4, music, spec.get('musicLevel', 'vua'))
    if mp4.stat().st_size > MAX_MP4 and spec.get('quality', 'cao') != 'nhe':
        mb = mp4.stat().st_size / 1024 / 1024
        spec['quality'] = 'nhe'
        spec_path.write_text(json.dumps(spec, ensure_ascii=False, indent=1), encoding='utf-8')
        _node(spec_path, raw, assets, quiet)
        _finish(raw, mp4, music, spec.get('musicLevel', 'vua'))
        note = f'File ở 1080p nặng {mb:.0f} MB (quá giới hạn 50 MB), nên đã dựng lại ở 720p.'
    return note


def _finish(raw: Path, mp4: Path, music: str | Path | None = None, level: str = 'vua') -> None:
    # The picture is copied as is
    if music:
        audio.ffmpeg(
            '-i', str(raw), '-stream_loop', '-1', '-i', str(music), '-filter_complex', audio.music_filter(level),
            '-map', '0:v:0', '-map', '[out]', '-c:v', 'copy', '-ar', '48000', '-c:a', 'aac', '-b:a', '160k', '-shortest',
            '-movflags', '+faststart', str(mp4),
        )  # fmt: skip
        return
    # Loudness for social apps
    audio.ffmpeg(
        '-i', str(raw), '-c:v', 'copy', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', '-c:a', 'aac', '-b:a', '160k',
        '-movflags', '+faststart', str(mp4),
    )  # fmt: skip


def _node(spec_path: Path, out: Path, assets: Path, quiet: bool, *extra: str) -> None:
    r = subprocess.run(['node', str(STUDIO / 'render.mjs'), str(spec_path), str(out), '--assets', str(assets), *extra], capture_output=True, text=True)
    if r.returncode != 0:
        msg = (r.stderr or r.stdout).strip().splitlines()
        raise RuntimeError('Dựng hình lỗi:\n' + '\n'.join(msg[-12:]))
    if not quiet:
        print(r.stdout.strip())
