"""Build options set in the dashboard (tab Nội dung → Tuỳ chỉnh dựng). The same names, defaults and
limits as apps/dashboard/app/lib/video-options.ts; the package carries them as "options"."""

from __future__ import annotations

# English voices of the Kokoro model (listed from voices-v1.0.bin on 06/12/2026); same in video-options.ts
VOICES = ('af_heart', 'af_alloy', 'af_aoede', 'af_bella', 'af_jessica', 'af_kore', 'af_nicole', 'af_nova', 'af_river', 'af_sarah', 'af_sky', 'am_adam', 'am_echo', 'am_eric', 'am_fenrir', 'am_liam', 'am_michael', 'am_onyx', 'am_puck', 'am_santa', 'bf_alice', 'bf_emma', 'bf_isabella', 'bf_lily', 'bm_daniel', 'bm_fable', 'bm_george', 'bm_lewis')
ACCENTS = ('lime', 'sky', 'peach', 'mint', 'violet', 'vang', 'cam', 'hong', 'xanh-duong', 'do')
CAPTIONS = ('word', 'line', 'off')
CAPTION_LOOKS = ('khung', 'vien-chu', 'karaoke', 'bong-bong', 'toi-gian')
CAPTION_POS = ('duoi', 'giua', 'tren')
CAPTION_SIZES = ('nho', 'vua', 'lon')
THEMES = ('kem', 'toi', 'toi-gian', 'so-tay', 'pastel', 'tuong-phan')
SHAPES = ('auto', 'khoi', 'mem', 'vuong', 'vien')
BACKDROPS = ('doi-mau', 'tron', 'cham', 'ke-dong', 'luoi', 'vet-mau', 'hat')
FONTS = ('inter', 'be-vietnam', 'lexend', 'nunito', 'mono')
TRANSITIONS = ('mo', 'truot', 'day-len', 'phong', 'lat', 'quet', 'cat')
MOTIONS = ('nhe', 'vua', 'vui', 'manh')

DEFAULTS: dict = {
    'voice': 'af_heart',  # English voice
    'speed': 0.92,  # English voice speed
    'gap': 0.15,  # seconds between parts of a scene
    'sceneGap': 0.45,  # seconds after each scene
    'lead': 0.25,  # quiet before the first word
    'captions': 'word',
    'sfx': True,
    'progress': True,
    'aiLabel': True,
    'tag': '',
    'accent': 'lime',
    'captionLook': 'khung',  # how captions are drawn
    'captionPos': 'duoi',  # under the scene (duoi), just under it (giua) or at the top (tren)
    'captionSize': 'vua',
    'captionWords': 0,  # most words per caption page, 3 to 8; 0 = automatic
    'theme': 'kem',  # the look: kem (default), toi, toi-gian, so-tay
    'transition': 'mo',  # between scenes: mo (fade), truot, day-len, phong, lat, quet, cat
    'shape': 'auto',  # shape of blocks: auto (the look decides), khoi, mem, vuong, vien
    'backdrop': 'doi-mau',  # background: doi-mau (changes with the scene), tron, cham, ke-dong, luoi, vet-mau, hat
    'font': 'inter',  # inter, be-vietnam, lexend, nunito, mono
    'motion': 'vua',  # how bouncy things appear: nhe, vua, vui, manh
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
    if raw.get('voice') in VOICES:
        o['voice'] = raw['voice']
    if raw.get('captionLook') in CAPTION_LOOKS:
        o['captionLook'] = raw['captionLook']
    if raw.get('captionPos') in CAPTION_POS:
        o['captionPos'] = raw['captionPos']
    if raw.get('captionSize') in CAPTION_SIZES:
        o['captionSize'] = raw['captionSize']
    n = raw.get('captionWords')
    if isinstance(n, (int, float)) and not isinstance(n, bool) and n == n:
        o['captionWords'] = 0 if n < 3 else min(8, int(round(n)))
    if raw.get('theme') in THEMES:
        o['theme'] = raw['theme']
    for k, allowed in (('transition', TRANSITIONS), ('motion', MOTIONS), ('shape', SHAPES), ('backdrop', BACKDROPS), ('font', FONTS)):
        if raw.get(k) in allowed:
            o[k] = raw[k]
    if raw.get('accent') in ACCENTS:
        o['accent'] = raw['accent']
    for k in ('sfx', 'progress', 'aiLabel'):
        if isinstance(raw.get(k), bool):
            o[k] = raw[k]
    tag = raw.get('tag')
    if isinstance(tag, str) and tag.strip():
        o['tag'] = tag.strip()[:24]
    return o
