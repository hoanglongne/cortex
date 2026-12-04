"""Model files: where they live and how to fetch them (lexvid setup)."""

from __future__ import annotations

import os
import shutil
import subprocess
import urllib.request
from pathlib import Path

HOME = Path(os.environ.get('LEXVID_HOME', Path.home() / '.cache' / 'lexvid'))
KOKORO = 'https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/'
FILES = {
    # Kokoro-82M (Apache 2.0), the same voice family as the Lexica app
    'kokoro-v1.0.int8.onnx': KOKORO + 'kokoro-v1.0.int8.onnx',
    'voices-v1.0.bin': KOKORO + 'voices-v1.0.bin',
}


def path(name: str) -> Path:
    return HOME / name


def missing() -> list[str]:
    return [n for n in FILES if not path(n).exists()]


def fetch(name: str):
    HOME.mkdir(parents=True, exist_ok=True)
    dest, tmp = path(name), path(name + '.part')
    url = FILES[name]
    print(f'  tải {name} …', flush=True)
    if shutil.which('curl'):
        subprocess.run(['curl', '-fsSL', '-o', str(tmp), url], check=True)
    else:
        urllib.request.urlretrieve(url, tmp)
    tmp.rename(dest)


def setup():
    for n in missing():
        fetch(n)
    print(f'Model ở {HOME}')


def check() -> list[str]:
    """Problems that stop the tool from running, in plain words."""
    problems = []
    if not shutil.which('ffmpeg'):
        problems.append('Chưa có ffmpeg (Mac: brew install ffmpeg; Windows: winget install ffmpeg).')
    for mod, pip in [('numpy', 'numpy'), ('soundfile', 'soundfile'), ('kokoro_onnx', 'kokoro-onnx')]:
        try:
            __import__(mod)
        except ImportError:
            problems.append(f'Thiếu thư viện {pip}: pip install -r tools/video/requirements.txt')
    if not shutil.which('auto-editor'):
        problems.append('Chưa có auto-editor (chỉ cần cho chế độ quay mặt): pip install auto-editor')
    if missing():
        problems.append('Chưa tải model giọng Anh: python tools/video/lexvid.py setup')
    from .studio import problems as studio_problems

    return problems + studio_problems()
