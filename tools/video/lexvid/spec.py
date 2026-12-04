"""Write the spec the Remotion studio draws (format lexica-video/2, schema: studio/src/spec.ts)."""

from __future__ import annotations

import re

from .script import Scene, Video

FORMAT = 'lexica-video/2'
SIZES = ('9:16', '16:9', '1:1')
AI_LABEL = 'Giọng tiếng Anh: AI'


def short_title(title: str) -> str:
    """'Nhắn sếp khi kẹt xe (video ngắn)' → 'Nhắn sếp khi kẹt xe'."""
    return re.sub(r'\s*\([^)]*\)\s*$', '', title).strip() or title


def screen_text(on_screen: str) -> str:
    """CHỮ lines are joined with ' / ' by the parser: one line each on screen."""
    return '\n'.join(x.strip() for x in on_screen.split(' / ') if x.strip())


def scene(s: Scene, start: float, end: float) -> dict | None:
    """One script scene → one studio scene. Scenes with nothing to show give None (only captions then)."""
    text = screen_text(s.on_screen)
    if not text:
        return None
    return {'type': 'card', 'start': round(start, 3), 'end': round(end, 3), 'text': text}


def build(
    video: Video,
    spans: list[tuple[int, float, float]],
    captions: list[tuple[float, float, str, str]],
    duration: float,
    *,
    size: str = '9:16',
    audio: str | None = None,
    background: str | None = None,
    ai_voice: bool = False,
    tag: str = 'câu chêm',
) -> dict:
    """spans: (scene index, start, end) in video time. captions: (start, end, text, lang)."""
    if size not in SIZES:
        raise ValueError(f'Khung {size} không có; chọn một trong: {", ".join(SIZES)}.')
    scenes = [x for si, a, b in spans if (x := scene(video.scenes[si], a, min(b, duration)))]
    out: dict = {
        'format': FORMAT,
        'title': short_title(video.title),
        'size': size,
        'fps': 30,
        'duration': round(duration, 3),
        'tag': tag,
        'scenes': scenes,
        'captions': [{'start': round(a, 3), 'end': round(min(b, duration), 3), 'text': t, 'lang': lang} for a, b, t, lang in captions if a < duration],
    }
    if ai_voice:
        out['label'] = AI_LABEL
    if audio:
        out['audio'] = audio
    if background:
        out['background'] = {'video': background, 'muted': False}
    return out
