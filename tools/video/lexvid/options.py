"""Build options set in the dashboard (tab Nội dung → Tuỳ chỉnh dựng). The same names, defaults and
limits as apps/dashboard/app/lib/video-options.ts; the package carries them as "options"."""

from __future__ import annotations

# English voices of the Kokoro model (listed from voices-v1.0.bin on 06/12/2026); same in video-options.ts
VOICES = ('af_heart', 'af_alloy', 'af_aoede', 'af_bella', 'af_jessica', 'af_kore', 'af_nicole', 'af_nova', 'af_river', 'af_sarah', 'af_sky', 'am_adam', 'am_echo', 'am_eric', 'am_fenrir', 'am_liam', 'am_michael', 'am_onyx', 'am_puck', 'am_santa', 'bf_alice', 'bf_emma', 'bf_isabella', 'bf_lily', 'bm_daniel', 'bm_fable', 'bm_george', 'bm_lewis')
ACCENTS = ('lime', 'sky', 'peach', 'mint', 'violet', 'vang', 'cam', 'hong', 'xanh-duong', 'do')
CAPTIONS = ('word', 'line', 'off')
CAPTION_LOOKS = ('khung', 'vien-chu', 'karaoke', 'bong-bong', 'toi-gian')
CAPTION_POS = ('duoi', 'giua', 'tren')
FILLS = ('chuan', 'day')  # portrait layout: as it was, or a taller stage with content grown to fill it
MUSIC_LEVELS = ('nho', 'vua', 'to')  # how loud the music you add sits under the voice
QUALITIES = ('cao', 'nhe')  # 1080 on the short side, or 720 (a smaller file)
CAPTION_SIZES = ('nho', 'vua', 'lon')
THEMES = ('kem', 'toi', 'toi-gian', 'so-tay', 'pastel', 'tuong-phan')
SHAPES = ('auto', 'khoi', 'mem', 'vuong', 'vien')
BACKDROPS = ('doi-mau', 'tron', 'cham', 'ke-dong', 'luoi', 'vet-mau', 'hat')
PROGRESS_STYLES = ('thanh', 'doan', 'cham')
WATERMARKS = ('khong', 'chu', 'anh')
WATERMARK_POS = ('duoi-trai', 'tren-phai', 'tren-trai', 'duoi-phai')
VARIETIES = ('tat', 'tu-dong', 'da-dang')
DECORS = ('khong', 'it', 'nhieu')
SCENE_STYLES = ('goc', 'dep')
COVER_LAYOUTS = ('khoi', 'chu-lon')
IMAGE_PREFIXES = ('data:image/png;base64,', 'data:image/svg+xml;base64,', 'data:image/webp;base64,')
IMAGE_MAX = 280_000  # characters of data URL, about 200 KB of file
FONTS = ('inter', 'be-vietnam', 'lexend', 'nunito', 'mono')
TRANSITIONS = ('mo', 'truot', 'day-len', 'phong', 'lat', 'quet', 'cat', 'tu-dong')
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
    'transition': 'mo',  # between scenes: mo (fade), truot, day-len, phong, lat, quet, cat; tu-dong changes kind at every cut
    'shape': 'auto',  # shape of blocks: auto (the look decides), khoi, mem, vuong, vien
    'backdrop': 'doi-mau',  # background: doi-mau (changes with the scene), tron, cham, ke-dong, luoi, vet-mau, hat
    'font': 'inter',  # inter, be-vietnam, lexend, nunito, mono
    'progressStyle': 'thanh',  # the progress bar: thanh (along the top), doan (a piece per scene), cham (a dot per scene)
    'fill': 'chuan',  # chuan, or day: portrait only
    'musicLevel': 'vua',  # only matters when a music file is given
    'quality': 'cao',  # picture size of the mp4: cao (1080) or nhe (720, about half the file)
    'counter': False,  # a "2/5" badge on the content scenes
    'watermark': 'khong',  # a corner mark: khong, chu (text) or anh (an image)
    'watermarkText': 'Lexica',
    'watermarkPos': 'duoi-trai',
    'watermarkOpacity': 0.8,  # 0.4 to 1
    'watermarkImage': '',  # a data URL (png, svg or webp), only with watermark = anh
    'drift': False,  # a slow camera drift over each scene
    'variety': 'tat',  # layout variants: tat (always the original), tu-dong (one per scene), da-dang (turns between the card, app and no-box drawings of each kind)
    'decor': 'khong',  # small hand-drawn marks around the scene (and rings, confetti with a lively motion): khong, it, nhieu
    'sceneStyle': 'goc',  # scene detail: goc (the original look) or dep (typing dots, count-up numbers, typed emails...)
    'coverLayout': 'khoi',  # the cover: khoi (two tilted blocks), chu-lon (huge title)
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
    for k, allowed in (('progressStyle', PROGRESS_STYLES), ('watermark', WATERMARKS), ('watermarkPos', WATERMARK_POS), ('coverLayout', COVER_LAYOUTS), ('sceneStyle', SCENE_STYLES), ('decor', DECORS), ('variety', VARIETIES), ('quality', QUALITIES), ('musicLevel', MUSIC_LEVELS), ('fill', FILLS)):
        if raw.get(k) in allowed:
            o[k] = raw[k]
    for k in ('counter', 'drift'):
        if isinstance(raw.get(k), bool):
            o[k] = raw[k]
    wt = raw.get('watermarkText')
    if isinstance(wt, str) and wt.strip():
        o['watermarkText'] = wt.strip()[:20]
    wo = raw.get('watermarkOpacity')
    if isinstance(wo, (int, float)) and not isinstance(wo, bool) and wo == wo:
        o['watermarkOpacity'] = round(min(1.0, max(0.4, float(wo))), 2)
    wi = raw.get('watermarkImage')
    if isinstance(wi, str) and len(wi) <= IMAGE_MAX and wi.startswith(IMAGE_PREFIXES):
        o['watermarkImage'] = wi
    if o['watermark'] == 'anh' and not o['watermarkImage']:
        o['watermark'] = 'chu'  # no picture to show: fall back to the text
    if raw.get('accent') in ACCENTS:
        o['accent'] = raw['accent']
    for k in ('sfx', 'progress', 'aiLabel'):
        if isinstance(raw.get(k), bool):
            o[k] = raw[k]
    tag = raw.get('tag')
    if isinstance(tag, str) and tag.strip():
        o['tag'] = tag.strip()[:24]
    return o
