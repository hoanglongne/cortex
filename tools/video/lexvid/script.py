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
FIELD = re.compile(r'^(NÓI|NOI|CHỮ|CHU|CẢNH|CANH|KIỂU|KIEU|NHÃN|NHAN|DÁNG|DANG|CHUYỂN|CHUYEN)\s*:\s*(.*)$', re.I)
BRACES = re.compile(r'\{([^{}]*)\}')


@dataclass
class Scene:
    start: float
    end: float
    say: str
    parts: list[tuple[str, str]]  # (lang 'vi'|'en', text)
    on_screen: str = ''
    shot: str = ''
    kind: str = 'card'  # KIỂU:, see SCENE_KINDS
    screen: list[str] = field(default_factory=list)  # each CHỮ line
    look: list[str] = field(default_factory=list)  # DÁNG: words (see LOOK_WORDS), as written
    sticker: str = ''  # NHÃN: a small tilted sticker in the corner of the scene
    transition: str = ''  # CHUYỂN: how this scene arrives (see TRANSITION_WORDS), as written


# DÁNG: keywords per look id. Same as LOOK_WORDS in apps/dashboard/app/lib/script.ts
LOOK_WORDS: dict[str, list[str]] = {
    'toi': ['tối', 'toi'],
    'nen-nhan': ['nhấn', 'nền nhấn', 'nhan nen', 'nen nhan'],
    'to': ['to'],
    'nghieng': ['nghiêng', 'nghieng'],
    'chip': ['nhãn', 'nhan'],
    'xep': ['thẻ', 'the', 'xếp', 'xep'],
    'that': ['thật', 'that', 'giống app', 'giong app', 'app'],
    'tran': ['trần', 'tran', 'không khung', 'khong khung', 'không hộp', 'khong hop'],
}


# CHUYỂN: keywords per transition id. Same as TRANSITION_WORDS in apps/dashboard/app/lib/script.ts
TRANSITION_WORDS: dict[str, list[str]] = {
    'mo': ['mờ', 'mo', 'mờ dần', 'mo dan'],
    'truot': ['trượt', 'truot'],
    'day-len': ['đẩy lên', 'day len', 'đẩy', 'day'],
    'phong': ['phóng', 'phong', 'phóng to', 'phong to', 'zoom'],
    'lat': ['lật', 'lat', 'lật thẻ', 'lat the'],
    'quet': ['quét', 'quet', 'quét màu', 'quet mau'],
    'cat': ['cắt', 'cat', 'cắt thẳng', 'cat thang'],
}


def transition_id(word: str) -> str | None:
    """CHUYỂN: word → transition id, or None when it matches nothing."""
    import unicodedata

    n = _space(unicodedata.normalize('NFC', word).lower())
    return next((k for k, al in TRANSITION_WORDS.items() if n in al), None)


def look_ids(words: list[str]) -> tuple[list[str], list[str]]:
    """DÁNG: words → (look ids in order, words that match nothing)."""
    import unicodedata

    ids: list[str] = []
    unknown: list[str] = []
    for w in words:
        n = _space(unicodedata.normalize('NFC', w).lower())
        hit = next((k for k, al in LOOK_WORDS.items() if n in al), None)
        if hit is None:
            unknown.append(w)
        elif hit not in ids:
            ids.append(hit)
    return ids, unknown


# Same as SCENE_KINDS in apps/dashboard/app/lib/script.ts
SCENE_KINDS: dict[str, list[str]] = {
    'card': ['thẻ', 'the', 'chữ', 'chu'],
    'title': ['mở đầu', 'mo dau', 'tiêu đề', 'tieu de'],
    'chat': ['tin nhắn', 'tin nhan', 'nhắn tin', 'nhan tin'],
    'email': ['thư', 'thu', 'mail'],
    'dialog': ['hội thoại', 'hoi thoai'],
    'wrong-right': ['sai-đúng', 'sai đúng', 'sai-dung', 'sai dung'],
    'list': ['danh sách', 'danh sach'],
    'compare': ['so sánh', 'so sanh', 'trước sau', 'truoc sau'],
    'steps': ['các bước', 'cac buoc', 'từng bước', 'tung buoc', 'bước', 'buoc'],
    'quiz': ['hỏi đáp', 'hoi dap', 'câu hỏi', 'cau hoi'],
    'number': ['số', 'so', 'con số', 'con so', 'số lớn', 'so lon'],
    'quote': ['trích dẫn', 'trich dan', 'câu nói', 'cau noi'],
    'artwork': ['tranh', 'artwork', 'hình vẽ', 'hinh ve', 'vẽ', 've'],
    'definition': ['từ vựng', 'tu vung', 'định nghĩa', 'dinh nghia', 'thẻ từ', 'the tu', 'từ điển', 'tu dien'],
    'checklist': ['kiểm tra', 'kiem tra', 'checklist', 'danh sách tích', 'tích', 'tich'],
    'timeline': ['mốc', 'moc', 'dòng thời gian', 'dong thoi gian', 'lộ trình', 'lo trinh', 'timeline'],
    'callout': ['ghi chú', 'ghi chu', 'mẹo', 'meo', 'lưu ý', 'luu y', 'callout'],
    'grid': ['lưới', 'luoi', 'ô', 'o', 'thẻ nhỏ', 'the nho', 'grid'],
    'percent': ['phần trăm', 'phan tram', 'vòng', 'vong', 'tỉ lệ', 'ti le', 'percent'],
    'chart': ['biểu đồ', 'bieu do', 'đồ thị', 'do thi', 'cột', 'cot'],
    'illustration': ['hình', 'hinh', 'minh hoạ', 'minh họa', 'minh hoa'],
    'clip': ['clip', 'quay', 'cảnh quay', 'canh quay', 'video quay'],
    'outro': ['kết', 'ket', 'kết thúc', 'ket thuc'],
}


def scene_kind(name: str) -> str:
    """'Hội thoại' → 'dialog'. Unknown names are kept (lower case) so the tool can say what is wrong."""
    import unicodedata

    n = _space(unicodedata.normalize('NFC', name).lower())
    if not n:
        return 'card'
    if n in SCENE_KINDS:
        return n
    return next((k for k, al in SCENE_KINDS.items() if n in al), n)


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
        if key.startswith('K'):
            cur['kind'] = f.group(2)
            continue
        if key.startswith('CHUY'):
            cur['transition'] = _space(f.group(2))
            continue
        if key.startswith('NH'):
            cur['sticker'] = _space(f.group(2))
            continue
        if key.startswith('D'):
            cur['look'] = [w.strip() for w in re.split(r'[,;]', f.group(2)) if w.strip()]
            continue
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
        scenes.append(Scene(start, end, say, parts, ' / '.join(r['scr']), ' / '.join(r['shot']), scene_kind(r.get('kind', '')), list(r['scr']), r.get('look', []), r.get('sticker', ''), r.get('transition', '')))
        clock = end
    return [s for s in scenes if s.say or s.on_screen or s.shot]


def slug(title: str) -> str:
    import unicodedata

    t = unicodedata.normalize('NFD', title)
    t = ''.join(c for c in t if unicodedata.category(c) != 'Mn').replace('đ', 'd').replace('Đ', 'd').lower()
    t = re.sub(r'[^a-z0-9]+', '-', t).strip('-')[:60]
    return t or 'video'


def _images(raw) -> dict[str, str]:
    """Pictures carried inside a package: name → data URL (png, jpeg, webp or svg), each at most 600 000 characters."""
    if not isinstance(raw, dict):
        return {}
    ok = ('data:image/png;base64,', 'data:image/jpeg;base64,', 'data:image/webp;base64,', 'data:image/svg+xml;base64,')
    return {k: v for k, v in raw.items() if isinstance(k, str) and isinstance(v, str) and v.startswith(ok) and len(v) <= 600_000}


def load(path: str | Path) -> Video:
    """A package from the dashboard (.video.json), a plain script (.txt) or slides (.md, see slides.py)."""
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
                scene_kind(s.get('kind') or ''),
                list(s['screen']) if 'screen' in s else [x.strip() for x in s.get('onScreen', '').split(' / ') if x.strip()],
                list(s.get('look') or []),
                s.get('sticker') or '',
                s.get('transition') or '',
            )
            for s in data['scenes']
        ]
        return Video(data['title'], data.get('slug') or slug(data['title']), scenes, data.get('pillar'), data.get('hook'), {'base': str(p.parent.resolve()), 'options': data.get('options') or {}, 'images': _images(data.get('images'))})
    if p.suffix.lower() == '.md':
        from .slides import load as slides

        v = slides(p)
    else:
        v = Video(p.stem, slug(p.stem), parse_script(text))
    v.extra['base'] = str(p.parent.resolve())
    return v
