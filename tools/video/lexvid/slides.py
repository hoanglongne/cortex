"""Explainer slides from a small Markdown file. Each slide becomes a script scene, so slides
use everything scripts do: your recording or Kokoro, KIỂU:, timing, captions.

    # Video title                  (becomes the opening slide; NÓI: under it is said there)
    KHUNG: 16:9                    (optional: 9:16, 16:9, 1:1; default 16:9)
    GIỌNG: en                      (optional: every NÓI line is English, read by Kokoro; no recording needed)
    NHÃN: giải thích               (optional: the tag at the top)

    ## Slide heading
    - a point                      (bullets → a list slide)
    - another point
    NÓI: what is said on this slide

    ## A slide with no bullets     (heading alone → a title slide; a line of text under it → its subtitle)
    Short line

    ## Wrong or right?
    KIỂU: sai đúng                 (any KIỂU: from scripts; CHỮ: lines as in scripts)
    CHỮ: ✗ I very like it.
    CHỮ: ✓ I really like it.
"""

from __future__ import annotations

import re
from pathlib import Path

from .script import FIELD, Video, parse_script, slug

HEAD = re.compile(r'^(#{1,2})\s+(.*)$')
BULLET = re.compile(r'^\s*(?:[-*+]|\d+[.)])\s+(.*)$')
META = re.compile(r'^(KHUNG|GIỌNG|GIONG|NHÃN|NHAN)\s*:\s*(.*)$', re.I)
SIZES = {'9:16', '16:9', '1:1'}


def to_script(md: str) -> tuple[str, str, dict]:
    """Markdown slides → (title, script text, options)."""
    title, opts = '', {'size': '16:9', 'english': False, 'tag': 'giải thích'}
    slides: list[dict] = []
    cur: dict | None = None
    for line in md.splitlines():
        t = line.strip()
        if not t or t.startswith('<!--'):
            continue
        h = HEAD.match(t)
        if h:
            cur = {'head': h.group(2).strip(), 'level': len(h.group(1)), 'bullets': [], 'text': [], 'fields': []}
            if cur['level'] == 1:
                title = cur['head']
            slides.append(cur)
            continue
        m = META.match(t)
        if m and (cur is None or cur['level'] == 1):
            key, val = m.group(1).upper(), m.group(2).strip()
            if key == 'KHUNG':
                if val not in SIZES:
                    raise ValueError(f'KHUNG: {val} không có; chọn 9:16, 16:9 hoặc 1:1.')
                opts['size'] = val
            elif key.startswith('GI'):
                opts['english'] = val.lower() in ('en', 'anh', 'tiếng anh', 'english')
            else:
                opts['tag'] = val
            continue
        if cur is None:
            continue
        if FIELD.match(t):
            cur['fields'].append(t)
        elif (b := BULLET.match(t)):
            cur['bullets'].append(b.group(1).strip())
        else:
            cur['text'].append(t)

    blocks = []
    for s in slides:
        fields = list(s['fields'])
        if opts['english']:
            fields = [re.sub(r'^(NÓI|NOI)\s*:\s*(.*)$', lambda m: f'NÓI: {{{m.group(2).strip()}}}' if '{' not in m.group(2) else m.group(0), f, flags=re.I) for f in fields]
        has_kind = any(re.match(r'^(KIỂU|KIEU)\s*:', f, re.I) for f in fields)
        has_screen = any(re.match(r'^(CHỮ|CHU)\s*:', f, re.I) for f in fields)
        out = []
        if has_kind or has_screen:
            out += fields  # written like a script: keep as is
            if not has_screen:
                out += [f'CHỮ: {x}' for x in [s['head'], *s['text']]]
        elif s['bullets']:
            out += ['KIỂU: danh sách', f"CHỮ: {s['head']}:", *[f'CHỮ: {b}' for b in s['bullets']], *fields]
        else:
            out += ['KIỂU: mở đầu', f"CHỮ: {s['head']}", *[f'CHỮ: {x}' for x in s['text'][:1]], *fields]
        blocks.append('\n'.join(out))
    if not blocks:
        raise ValueError('File slide trống: cần ít nhất một dòng "# Tựa" hoặc "## Slide".')
    return title, '\n\n'.join(blocks), opts


def load(path: str | Path) -> Video:
    p = Path(path)
    title, text, opts = to_script(p.read_text(encoding='utf-8'))
    title = title or p.stem
    return Video(title, slug(title), parse_script(text), extra=opts)
