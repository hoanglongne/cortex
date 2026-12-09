"""Write the spec the Remotion studio draws (format lexica-video/2, schema: studio/src/spec.ts)."""

from __future__ import annotations

import re
from pathlib import Path

from .options import DEFAULTS, normalize
from .script import Scene, Video, look_ids, transition_id

FORMAT = 'lexica-video/2'
SIZES = ('9:16', '16:9', '1:1')
AI_LABEL = 'Giọng tiếng Anh: AI'


def short_title(title: str) -> str:
    """'Nhắn sếp khi kẹt xe (video ngắn)' → 'Nhắn sếp khi kẹt xe'."""
    return re.sub(r'\s*\([^)]*\)\s*$', '', title).strip() or title


def screen_text(on_screen: str) -> str:
    """CHỮ lines are joined with ' / ' by the parser: one line each on screen."""
    return '\n'.join(x.strip() for x in on_screen.split(' / ') if x.strip())


WRONG = ('✗', '✘', '❌')
RIGHT = ('✓', '✔', '✅')
ME = {'tôi', 'mình', 'bạn', 'me', 'i', 'em', 'anh', 'chị'}
WHO = re.compile(r'^([^:{}]{1,24}?)\s*:\s+(.+)$')


def item(line: str) -> tuple[str | None, str | None, str]:
    """'✗ Minh: Hello' → ('wrong', 'Minh', 'Hello')."""
    t = line.strip()
    mark = None
    if t.startswith(WRONG):
        mark, t = 'wrong', t[1:].strip()
    elif t.startswith(RIGHT):
        mark, t = 'right', t[1:].strip()
    m = WHO.match(t)
    if m and len(m.group(1).split()) <= 3:
        return mark, m.group(1).strip(), m.group(2).strip()
    return mark, None, t


def _marked(d: dict, mark: str | None) -> dict:
    if mark:
        d['mark'] = mark
    return d


CLIP_EXT = ('.mp4', '.mov', '.webm', '.m4v')
# "ten-file.mp4" or "ten-file.mp4 @2.5" (start playing 2.5 s into the clip)
CLIP_LINE = re.compile(r'^(.+?\.(?:mp4|mov|webm|m4v))(?:\s*@\s*(\d+(?:[.,]\d+)?))?$', re.I)
# Keep in step with ARTWORK_NAMES in studio/src/artwork/index.tsx and apps/dashboard/app/lib/script.ts.
ARTWORK_NAMES = ['cafe', 'laptop', 'phone', 'lich', 'dong-ho', 'may-bay', 'vali', 'tui', 'bong-den', 'sach', 'thu', 'xe', 'nha', 'mua', 'hoi-thoai', 'micro', 'kinh-lup', 'tick']
PICTURE_EXT = ('.svg', '.png', '.jpg', '.jpeg', '.webp')
STICKER_MAX = 24  # characters


def scene(s: Scene, start: float, end: float, title: str = '', warnings: list[str] | None = None) -> dict | None:
    """One script scene → one studio scene, by its KIỂU. CHỮ lines become the content.
    Scenes with nothing to show give None (only captions then)."""
    warn = warnings if warnings is not None else []
    lines = [y for x in (s.screen or [s.on_screen]) for y in screen_text(x).split('\n') if y]
    base = {'start': round(start, 3), 'end': round(end, 3)}
    kind = s.kind
    where = f'cảnh {start:.1f}s'
    _, unknown_look = look_ids(s.look)
    for w in unknown_look:
        warn.append(f'{where}: DÁNG không có từ khoá "{w}". Có: tối, nhấn, to, nghiêng, nhãn, thẻ, thật, trần.')

    if s.transition and transition_id(s.transition) is None:
        warn.append(f'{where}: CHUYỂN không có từ khoá "{s.transition}". Có: mờ, trượt, đẩy lên, phóng, lật, quét, cắt.')
    if kind == 'clip':
        hit = next(((x, m) for x in lines if (m := CLIP_LINE.match(x.strip()))), None)
        if hit:
            line, m = hit
            trim = float(m.group(2).replace(',', '.')) if m.group(2) else 0.0
            caption = ' '.join(x for x in lines if x is not line)
            return {**base, 'type': 'clip', 'src': m.group(1).strip(), **({'caption': caption} if caption else {}), **({'trim': trim} if trim > 0 else {})}
        warn.append(f'{where}: KIỂU clip cần một dòng "CHỮ: ten-file.mp4" (mp4, mov, webm); vẽ thành thẻ chữ.')
    if kind == 'illustration':
        svg = next((x for x in lines if x.lower().endswith(PICTURE_EXT)), None)
        if svg:
            caption = ' '.join(x for x in lines if x is not svg)
            return {**base, 'type': 'illustration', 'svg': svg, 'recolor': svg.lower().endswith('.svg'), **({'caption': caption} if caption else {})}
        warn.append(f'{where}: KIỂU hình cần một dòng "CHỮ: tên-file.png" (png, jpg, webp hoặc svg); vẽ thành thẻ chữ.')
    if kind == 'title':
        return {**base, 'type': 'title', 'title': lines[0] if lines else title, **({'subtitle': lines[1]} if len(lines) > 1 else {})}
    if kind == 'outro':
        if not lines:
            return None
        return {**base, 'type': 'outro', 'text': lines[0], **({'sub': ' '.join(lines[1:])} if len(lines) > 1 else {})}
    if kind == 'list':
        head = lines[0][:-1].strip() if lines and lines[0].endswith(':') else None
        items = [item(x)[2] for x in (lines[1:] if head else lines)]
        if items:
            return {**base, 'type': 'list', 'items': items, **({'title': head} if head else {})}
    if kind == 'compare':
        got = [[c.strip() for c in x.split('|', 1)] for x in lines if '|' in x]
        if len(got) >= 2 and all(a and b for a, b in got):
            return {**base, 'type': 'compare', 'headers': got[0], 'rows': [{'left': a, 'right': b} for a, b in got[1:]]}
        warn.append(f'{where}: KIỂU so sánh cần dòng đầu là hai tiêu đề "CHỮ: Trước | Sau" rồi mỗi dòng "CHỮ: trái | phải"; vẽ thành thẻ chữ.')
    if kind == 'steps':
        head = lines[0][:-1].strip() if lines and lines[0].endswith(':') else None
        steps = [item(x)[2] for x in (lines[1:] if head else lines)]
        if steps:
            return {**base, 'type': 'steps', 'steps': steps, **({'title': head} if head else {})}
    if kind == 'quiz':
        got = [item(x) for x in lines]
        if len(got) >= 2:
            return {**base, 'type': 'quiz', 'question': got[0][2], 'options': [_marked({'text': t}, m) for m, _w, t in got[1:]]}
        warn.append(f'{where}: KIỂU hỏi đáp cần dòng đầu là câu hỏi, các dòng sau là lựa chọn (đánh ✓ ở đáp án đúng); vẽ thành thẻ chữ.')
    if kind == 'number' and lines:
        return {**base, 'type': 'number', 'value': lines[0], **({'label': lines[1]} if len(lines) > 1 else {}), **({'sub': ' '.join(lines[2:])} if len(lines) > 2 else {})}
    if kind == 'chart' and lines:
        head = lines[0][:-1].strip() if lines[0].endswith(':') else None
        bars = []
        for x in lines[1:] if head else lines:
            m = re.match(r'^(.+?)\s*[:|]\s*([-+]?\d.*)$', x.strip())
            if m:
                bars.append({'label': m.group(1).strip(), 'value': float(re.match(r'[-+]?\d+(?:[.,]\d+)?', m.group(2)).group().replace(',', '.')), 'text': m.group(2).strip()})
        if len(bars) >= 2:
            return {**base, 'type': 'chart', 'bars': bars, **({'title': head} if head else {})}
        warn.append(f'{where}: KIỂU biểu đồ cần ít nhất hai dòng "CHỮ: Nhãn: số" (ví dụ "Tháng 1: 40%"), dòng đầu có thể là tiêu đề kết thúc bằng ":"; vẽ thành thẻ chữ.')
    if kind == 'artwork' and lines:
        name = re.sub(r'\s+', '-', lines[0].strip().lower())
        if name in ARTWORK_NAMES:
            caption = ' '.join(lines[1:])
            return {**base, 'type': 'artwork', 'name': name, **({'caption': caption} if caption else {})}
        warn.append(f'{where}: KIỂU tranh cần dòng đầu là tên tranh ({", ".join(ARTWORK_NAMES)}); vẽ thành thẻ chữ.')
    if kind == 'definition' and lines:
        word, phonetic, meaning, example = lines[0], None, [], None
        for x in lines[1:]:
            t = x.strip()
            ex = re.match(r'^(?:vd|ví dụ|vi du|e\.g\.?)\s*:\s*(.+)$', t, re.I)
            if ex:
                example = ex.group(1).strip()
            elif len(t) > 2 and t.startswith('/') and t.endswith('/') and phonetic is None:
                phonetic = t
            else:
                meaning.append(t)
        m = ' '.join(meaning)
        return {**base, 'type': 'definition', 'word': word, **({'phonetic': phonetic} if phonetic else {}), **({'meaning': m} if m else {}), **({'example': example} if example else {})}
    if kind == 'checklist' and lines:
        head = lines[0][:-1].strip() if lines[0].endswith(':') else None
        items = [_marked({'text': (f'{w}: {t}' if w else t)}, m) for m, w, t in (item(x) for x in (lines[1:] if head else lines))]
        if items:
            return {**base, 'type': 'checklist', 'items': items, **({'title': head} if head else {})}
    if kind == 'timeline' and lines:
        head = lines[0][:-1].strip() if lines[0].endswith(':') else None
        steps = []
        for x in lines[1:] if head else lines:
            when, _, text = x.strip().partition(':')
            steps.append({'when': when.strip(), **({'text': text.strip()} if text.strip() else {})} if text.strip() else {'when': x.strip()})
        if len(steps) >= 2:
            return {**base, 'type': 'timeline', 'steps': steps, **({'title': head} if head else {})}
        warn.append(f'{where}: KIỂU mốc cần ít nhất hai dòng "CHỮ: Mốc: mô tả" (dòng đầu kết thúc bằng ":" là tiêu đề); vẽ thành thẻ chữ.')
    if kind == 'callout' and lines:
        mark, who, t = item(lines[0])
        body = ' '.join(lines[1:])
        return _marked({**base, 'type': 'callout', 'label': f'{who}: {t}' if who else t, **({'text': body} if body else {})}, mark)
    if kind == 'grid' and lines:
        head = lines[0][:-1].strip() if lines[0].endswith(':') else None
        cells = []
        for x in lines[1:] if head else lines:
            big, bar, sub = x.partition('|')
            cells.append({'text': big.strip(), **({'sub': sub.strip()} if bar and sub.strip() else {})})
        if 2 <= len(cells) <= 6 and all(c['text'] for c in cells):
            return {**base, 'type': 'grid', 'cells': cells, **({'title': head} if head else {})}
        warn.append(f'{where}: KIỂU lưới cần 2–6 dòng "CHỮ: chữ to | chữ nhỏ" (dòng đầu kết thúc bằng ":" là tiêu đề); vẽ thành thẻ chữ.')
    if kind == 'percent' and lines:
        m = re.search(r'[-+]?\d+(?:[.,]\d+)?', lines[0])
        if m:
            label = lines[1] if len(lines) > 1 else ''
            sub = ' '.join(lines[2:])
            return {**base, 'type': 'percent', 'value': float(m.group().replace(',', '.')), 'text': lines[0], **({'label': label} if label else {}), **({'sub': sub} if sub else {})}
        warn.append(f'{where}: KIỂU phần trăm cần dòng đầu có con số (ví dụ "75%"); vẽ thành thẻ chữ.')
    if kind == 'quote' and lines:
        by = lines[1].lstrip('—–- ').strip() if len(lines) > 1 else ''
        return {**base, 'type': 'quote', 'text': lines[0], **({'by': by} if by else {})}
    if kind == 'chat' and lines:
        msgs, header = [], None
        for x in lines:
            mark, who, text = item(x)
            if who and who.lower() not in ME:
                header = header or who
                msgs.append(_marked({'text': text, 'from': who}, mark))
            else:
                msgs.append(_marked({'text': text, 'me': True}, mark))
        return {**base, 'type': 'chat', 'messages': msgs, **({'header': header} if header else {})}
    if kind == 'dialog' and lines:
        out, last = [], 'Bạn'
        for x in lines:
            mark, who, text = item(x)
            last = who or last
            d = {'who': last, 'text': text}
            if last.lower() in ME:
                d['me'] = True
            out.append(_marked(d, mark))
        return {**base, 'type': 'dialog', 'lines': out}
    if kind == 'email' and lines:
        e: dict = {**base, 'type': 'email', 'lines': []}
        for x in lines:
            mark, who, text = item(x)
            key = (who or '').lower()
            if key in ('tới', 'to', 'gửi'):
                e['to'] = text
            elif key in ('tiêu đề', 'subject', 'chủ đề'):
                e['subject'] = text
            else:
                e['lines'].append(_marked({'text': f'{who}: {text}' if who else text}, mark))
        if e['lines']:
            return e
    if kind == 'wrong-right':
        got = [item(x) for x in lines]
        wrong = next((t for m, _w, t in got if m == 'wrong'), None)
        right = next((t for m, _w, t in got if m == 'right'), None)
        if wrong and right:
            note = ' '.join(t for m, _w, t in got if not m)
            return {**base, 'type': 'wrong-right', 'wrong': wrong, 'right': right, **({'note': note} if note else {})}
        warn.append(f'{where}: KIỂU sai đúng cần một dòng "CHỮ: ✗ …" và một dòng "CHỮ: ✓ …"; vẽ thành thẻ chữ.')
    elif kind not in ('card', 'title', 'outro', 'list', 'chat', 'dialog', 'email', 'illustration', 'compare', 'steps', 'quiz', 'number', 'quote', 'chart', 'artwork', 'definition', 'checklist', 'timeline', 'callout', 'grid', 'percent'):
        warn.append(f'{where}: chưa có KIỂU "{kind}"; vẽ thành thẻ chữ.')
    text = '\n'.join(lines)
    if not text:
        return None
    return {**base, 'type': 'card', 'text': text}


def _norm(t: str) -> str:
    return re.sub(r'[^a-z0-9]+', ' ', t.lower()).strip()


def beats(texts: list[str], start: float, end: float, spoken: list[tuple[str, str, float]]) -> list[float]:
    """When each item appears: when its English sentence is said, if it is; the others spread between.
    spoken: (lang, text, start) for the scene's parts."""
    said = [(_norm(t), at) for lang, t, at in spoken if lang == 'en' and _norm(t)]
    got: list[float | None] = []
    for x in texts:
        n = _norm(x)
        hit = next((at for t, at in said if n and (n.startswith(t[:18]) or t.startswith(n[:18]))), None)
        got.append(hit)
    out: list[float] = []
    last = start + 0.15
    for i, g in enumerate(got):
        if g is not None and g >= last - 0.01:
            last = g
        else:
            nxt = next((x for x in got[i + 1 :] if x is not None and x > last), None)
            room = (nxt if nxt is not None else end - 0.3) - last
            step = 0 if not out else min(0.9, max(room, 0) / 2)
            last = last + step
        out.append(round(min(last, end - 0.2), 3))
    return out


def _items(x: dict) -> list[str] | None:
    t = x['type']
    if t == 'chat':
        return [m['text'] for m in x['messages']]
    if t in ('dialog', 'email'):
        return [m['text'] for m in x['lines']]
    if t == 'list':
        return x['items']
    if t == 'steps':
        return x['steps']
    if t == 'compare':
        return [r['right'] for r in x['rows']]
    if t == 'quiz':
        return [o['text'] for o in x['options']]
    if t == 'wrong-right':
        return [x['wrong'], x['right'], x.get('note', '')]
    return None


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
    tag: str = '',
    warnings: list[str] | None = None,
    spoken: dict[int, list[tuple[str, str, float]]] | None = None,
    options: dict | None = None,
) -> dict:
    """spans: (scene index, start, end) in video time. captions: (start, end, text, lang).
    spoken: per scene, when each part (lang, text) starts; items then appear as they are said."""
    if size not in SIZES:
        raise ValueError(f'Khung {size} không có; chọn một trong: {", ".join(SIZES)}.')
    title = short_title(video.title)
    scenes = []
    files: dict[str, Path] = {}
    for si, a, b in spans:
        x = scene(video.scenes[si], a, min(b, duration), title, warnings)
        if not x:
            continue
        ids, _ = look_ids(video.scenes[si].look)
        if ids:
            x['look'] = ids
        tid = transition_id(video.scenes[si].transition) if video.scenes[si].transition else None
        if tid and si > 0:
            x['transition'] = tid
        sticker = video.scenes[si].sticker[:STICKER_MAX].strip()
        if sticker:
            x['sticker'] = sticker
        if x['type'] == 'illustration':
            # The file is copied next to the spec (studio.render); the spec names it by its file name
            # A picture that came inside the package (dashboard "Hình của tôi") goes into the spec as a data URL
            embedded = (video.extra.get('images') or {}).get(x['svg'].strip().lower().replace(' ', '-'))
            if embedded:
                x['svg'] = embedded
            else:
                src = Path(video.extra.get('base', '.')) / x['svg']
                if not src.exists():
                    raise ValueError(f'Không thấy file hình {x["svg"]} (tìm ở {src.parent}).')
                name = f'hinh-{len(files)}-{src.name}'
                files[name] = src
                x['svg'] = name
        if x['type'] == 'clip':
            # A filmed clip is copied next to the spec like a picture, and named by its file name
            src = Path(video.extra.get('base', '.')) / x['src']
            if not src.exists():
                raise ValueError(f'Không thấy file clip {x["src"]} (tìm ở {src.parent}).')
            name = f'clip-{len(files)}-{src.name}'
            files[name] = src
            x['src'] = name
        texts = _items(x)
        if texts and spoken and spoken.get(si):
            x['beats'] = beats(texts, x['start'], x['end'], spoken[si])
        scenes.append(x)
    o = normalize(options)
    out: dict = {
        'format': FORMAT,
        'title': title,
        'size': size,
        'fps': 30,
        'duration': round(duration, 3),
        'tag': o['tag'] if options and options.get('tag') else tag,
        'scenes': scenes,
        'captions': [{'start': round(a, 3), 'end': round(min(b, duration), 3), 'text': t, 'lang': lang} for a, b, t, lang in captions if a < duration],
    }
    # Cover: the 3-second hook grabs more than the working title, when it is short enough
    hook = (video.hook or '').strip()
    out['cover'] = {'title': hook if hook and len(hook) <= 60 else title}
    if o['captions'] != 'word':
        out['captionStyle'] = o['captions']
    if not o['sfx']:
        out['sfx'] = False
    if not o['progress']:
        out['progress'] = False
    if o['accent'] != 'lime':
        out['accent'] = o['accent']
    for key in ('captionLook', 'captionPos', 'captionSize', 'captionWords'):
        if o[key] != DEFAULTS[key]:
            out[key] = o[key]
    for key in ('transition', 'motion', 'shape', 'backdrop', 'font', 'progressStyle', 'coverLayout', 'sceneStyle', 'decor', 'variety', 'quality', 'musicLevel', 'fill'):
        if o[key] != DEFAULTS[key]:
            out[key] = o[key]
    if o['counter']:
        out['counter'] = True
    if o['drift']:
        out['drift'] = True
    if o['watermark'] != 'khong':
        mark = {'kind': o['watermark'], 'text': o['watermarkText'], 'pos': o['watermarkPos'], 'opacity': o['watermarkOpacity']}
        if o['watermark'] == 'anh':
            mark['image'] = o['watermarkImage']
        out['watermark'] = mark
    if o['theme'] != 'kem':
        out['theme'] = o['theme']
    if ai_voice and o['aiLabel']:
        out['label'] = AI_LABEL
    if audio:
        out['audio'] = audio
    if background:
        out['background'] = {'video': background, 'muted': False}
    if files:
        out['_files'] = files  # copied into the assets folder by studio.render, not written to the spec
    return out
