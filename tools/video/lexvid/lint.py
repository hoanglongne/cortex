"""Check a script before building: what the builder would warn about, plus mistakes that only show
after a build (English left outside { }, so the tool asks for a recording). The same rules as
apps/dashboard/app/lib/script-lint.ts (tests/test_lint.py checks both give the same issues).

  python tools/video/lexvid.py lint kich-ban.txt        (also .video.json)
Exit code 1 when there is an error ("lỗi"); notes ("lưu ý") alone exit 0.
"""

from __future__ import annotations

import math
import re
import sys
from pathlib import Path

from .script import SCENE_KINDS, Video, parse_script
from .spec import scene as spec_scene

VI = re.compile(r'[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]', re.I)
WORD = re.compile(r"^[a-z']+[.,?!]?$", re.I)


def looks_english(text: str) -> bool:
    """A stretch of speech with no Vietnamese letters and several English-looking words."""
    return not VI.search(text) and bool(re.search('[a-z]', text, re.I)) and sum(1 for w in text.split() if WORD.match(w)) >= 3


def issues(video: Video) -> list[dict]:
    out: list[dict] = []
    for i, s in enumerate(video.scenes):
        at = math.floor(s.start + 0.5)
        warn: list[str] = []
        spec_scene(s, s.start, s.end, video.title, warn)
        for w in warn:
            out.append({'scene': i + 1, 'at': at, 'level': 'luu-y', 'text': re.sub(r'^cảnh [\d.]+s: ', '', w)})
        if len(s.sticker) > 24:
            out.append({'scene': i + 1, 'at': at, 'level': 'luu-y', 'text': f'NHÃN dài {len(s.sticker)} ký tự; chỉ giữ 24 ký tự đầu.'})
        if s.kind not in SCENE_KINDS:
            continue  # the builder already said so
        for lang, text in s.parts:
            if lang == 'vi' and looks_english(text):
                shown = text[:48] + ('…' if len(text) > 48 else '')
                out.append({'scene': i + 1, 'at': at, 'level': 'loi', 'text': f'"{shown}" trông như tiếng Anh nhưng đang nằm ngoài {{ }}, nên máy sẽ đòi bạn thu giọng. Đặt trong {{ }} để AI đọc.'})
        if not s.say and not s.screen and not s.on_screen:
            out.append({'scene': i + 1, 'at': at, 'level': 'luu-y', 'text': 'Cảnh trống (không NÓI, không CHỮ), sẽ bị bỏ qua.'})
    return out


def main(argv: list[str]) -> int:
    if not argv:
        print(__doc__)
        return 2
    p = Path(argv[0])
    if not p.exists():
        print(f'✗ Không thấy {p}', file=sys.stderr)
        return 2
    if p.suffix == '.json':
        from .script import load

        video = load(p)
    else:
        video = Video(p.stem, p.stem, parse_script(p.read_text(encoding='utf-8')))
    found = issues(video)
    pieces = len(video.vi_pieces)
    for x in found:
        print(f'{"✗ Lỗi" if x["level"] == "loi" else "⚠ Lưu ý"} · cảnh {x["scene"]} ({x["at"]}s): {x["text"]}')
    secs = round(video.scenes[-1].end) if video.scenes else 0
    print(f'{len(video.scenes)} cảnh · ~{secs} giây · {pieces} đoạn tiếng Việt cần thu')
    if not found:
        print('✓ Không thấy vấn đề.')
    return 1 if any(x['level'] == 'loi' for x in found) else 0
