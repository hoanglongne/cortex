"""Build options set in the dashboard (tab Nội dung → Tuỳ chỉnh dựng). The same names, defaults and
limits as apps/dashboard/app/lib/video-options.ts; the package carries them as "options"."""

from __future__ import annotations

ACCENTS = ('lime', 'sky', 'peach', 'mint', 'violet')
CAPTIONS = ('word', 'line', 'off')

DEFAULTS: dict = {
    'speed': 0.92,  # English voice speed
    'gap': 0.15,  # seconds between parts of a scene
    'sceneGap': 0.45,  # seconds after each scene
    'lead': 0.25,  # quiet before the first word
    'captions': 'word',
    'sfx': True,
    'progress': True,
    'aiLabel': True,
    'tag': 'câu chêm',
    'accent': 'lime',
}
LIMITS = {'speed': (0.6, 1.3), 'gap': (0.0, 1.5), 'sceneGap': (0.0, 2.0), 'lead': (0.0, 2.0)}


def _num(v, key: str) -> float:
    lo, hi = LIMITS[key]
    try:
        x = float(v)
    except (TypeError, ValueError):
        return DEFAULTS[key]
    return round(min(hi, max(lo, x)), 3) if x == x else DEFAULTS[key]


def normalize(raw: dict | None) -> dict:
    """Anything missing or out of range falls back to the default; unknown keys are dropped."""
    raw = raw if isinstance(raw, dict) else {}
    o = dict(DEFAULTS)
    for k in LIMITS:
        if k in raw:
            o[k] = _num(raw[k], k)
    if raw.get('captions') in CAPTIONS:
        o['captions'] = raw['captions']
    if raw.get('accent') in ACCENTS:
        o['accent'] = raw['accent']
    for k in ('sfx', 'progress', 'aiLabel'):
        if isinstance(raw.get(k), bool):
            o[k] = raw[k]
    tag = raw.get('tag')
    if isinstance(tag, str) and tag.strip():
        o['tag'] = tag.strip()[:24]
    return o
