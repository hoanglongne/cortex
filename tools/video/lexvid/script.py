"""Read video scripts. Same rules as apps/dashboard/app/lib/script.ts; both are tested
against fixtures/scripts.json so they stay in step."""

from __future__ import annotations

import json
import re
from dataclasses import dataclass, field
from pathlib import Path

PACKAGE_FORMAT = 'lexica-video/1'
WORDS_PER_SEC = 2.5
TIME = re.compile(r'^\[\s*(\d+(?:\.\d+)?)\s*[-–]\s*(\d+(?:\.\d+)?)\s*s?\s*\]', re.I)
FIELD = re.compile(r'^(NÓI|NOI|CHỮ|CHU|CẢNH|CANH)\s*:\s*(.*)$', re.I)
BRACES = re.compile(r'\{([^{}]*)\}')


@dataclass
class Scene:
    start: float
    end: float
    say: str
    parts: list[tuple[str, str]]  # (lang 'vi'|'en', text)
    on_screen: str = ''
    shot: str = ''


@dataclass
class Video:
    title: str
    slug: str
    scenes: list[Scene]
    pillar: str | None = None
    hook: str | None = None
    extra: dict = field(default_factory=dict)

    @property
    def vi_pieces(self) -> list[tuple[int, str]]:
        """The Vietnamese pieces you record, in order: (scene index, text)."""
        return [(i, t) for i, s in enumerate(self.scenes) for lang, t in s.parts if lang == 'vi']


def _space(t: str) -> str:
    return re.sub(r'\s+', ' ', t).strip()


def split_parts(text: str) -> list[tuple[str, str]]:
    parts: list[list[str]] = []

    def push(lang: str, t: str):
        t = _space(t)
        if not t:
            return
        if parts and parts[-1][0] == lang:
            parts[-1][1] += ' ' + t
        else:
            parts.append([lang, t])

    at = 0
    for m in BRACES.finditer(text):
        push('vi', text[at:m.start()])
        push('en', m.group(1))
        at = m.end()
    push('vi', text[at:])
    return [(a, b) for a, b in parts]


def _estimate(text: str) -> float:
    return max(1.5, len(text.split()) / WORDS_PER_SEC)


def parse_script(script: str | None) -> list[Scene]:
    if not script or not script.strip():
        return []
    raw: list[dict] = []
    cur: dict | None = None
    for line in re.split(r'\r?\n', script):
        t = line.strip()
        tm = TIME.match(t)
        if tm:
            cur = {'start': float(tm.group(1)), 'end': float(tm.group(2)), 'say': [], 'scr': [], 'shot': []}
            raw.append(cur)
            rest = t[tm.end():].strip()
            if rest:
                cur['say'].append(rest)
            continue
        if not t:
            cur = None
            continue
        if cur is None:
            cur = {'say': [], 'scr': [], 'shot': []}
            raw.append(cur)
        f = FIELD.match(t)
        if not f:
            cur['say'].append(t)
            continue
        key = f.group(1).upper()
        target = cur['say'] if key.startswith('N') else cur['scr'] if key.startswith('CH') else cur['shot']
        if f.group(2).strip():
            target.append(f.group(2).strip())

    scenes: list[Scene] = []
    clock = 0.0
    for r in raw:
        parts = split_parts(' '.join(r['say']))
        say = ' '.join(t for _, t in parts)
        start = r.get('start', clock)
        end = r.get('end')
        if end is None or end <= start:
            end = start + _estimate(say or ' '.join(r['scr']))
        scenes.append(Scene(start, end, say, parts, ' / '.join(r['scr']), ' / '.join(r['shot'])))
        clock = end
    return [s for s in scenes if s.say or s.on_screen or s.shot]


def slug(title: str) -> str:
    import unicodedata

    t = unicodedata.normalize('NFD', title)
    t = ''.join(c for c in t if unicodedata.category(c) != 'Mn').replace('đ', 'd').replace('Đ', 'd').lower()
    t = re.sub(r'[^a-z0-9]+', '-', t).strip('-')[:60]
    return t or 'video'


def load(path: str | Path) -> Video:
    """A package from the dashboard (.video.json) or a plain script (.txt)."""
    p = Path(path)
    text = p.read_text(encoding='utf-8')
    if p.suffix == '.json':
        data = json.loads(text)
        if data.get('format') != PACKAGE_FORMAT:
            raise ValueError(f'{p.name}: không phải gói dựng ({PACKAGE_FORMAT}). Tải lại bằng nút "Tải gói dựng".')
        scenes = [
            Scene(
                float(s['start']),
                float(s['end']),
                s['say'],
                [(x['lang'], x['text']) for x in s['parts']],
                s.get('onScreen', ''),
                s.get('shot', ''),
            )
            for s in data['scenes']
        ]
        return Video(data['title'], data.get('slug') or slug(data['title']), scenes, data.get('pillar'), data.get('hook'))
    title = p.stem
    return Video(title, slug(title), parse_script(text))
