"""Pictures for the video, in the dashboard's style C (cream, ink outlines, lime)."""

from __future__ import annotations

import os

from PIL import Image, ImageDraw, ImageFont

W, H = 1080, 1920
CREAM, INK, LIME, MUTED, WHITE = '#FFF8EE', '#161616', '#C9F23A', '#6B6B6B', '#FFFFFF'
_FONT_DIRS = ['/usr/share/fonts/opentype/inter', '/usr/share/fonts/truetype/inter', '/Library/Fonts', os.path.expanduser('~/Library/Fonts'), 'C:/Windows/Fonts']


def _font(bold: bool, size: int):
    names = ['Inter-Bold.otf', 'Inter-Bold.ttf', 'Inter_18pt-Bold.ttf', 'arialbd.ttf', 'Arial Bold.ttf'] if bold else ['Inter-Medium.otf', 'Inter-Medium.ttf', 'Inter-Regular.ttf', 'arial.ttf', 'Arial.ttf']
    for d in _FONT_DIRS:
        for n in names:
            p = os.path.join(d, n)
            if os.path.exists(p):
                return ImageFont.truetype(p, size)
    for n in ['DejaVuSans-Bold.ttf' if bold else 'DejaVuSans.ttf']:
        try:
            return ImageFont.truetype(n, size)
        except OSError:
            pass
    return ImageFont.load_default(size)


def screen_text(on_screen: str) -> str:
    """CHỮ lines joined with ' / ' in the script become separate lines on screen."""
    return '\n'.join(x.strip() for x in on_screen.split(' / '))


def wrap(d: ImageDraw.ImageDraw, text: str, font, width: int) -> list[str]:
    lines = []
    for para in text.split('\n'):
        cur = ''
        for word in para.split(' '):
            trial = f'{cur} {word}'.strip()
            if d.textlength(trial, font=font) <= width or not cur:
                cur = trial
            else:
                lines.append(cur)
                cur = word
        lines.append(cur)
    return lines


def _block(d, lines, font, cx, top, lh, fill):
    y = top
    for ln in lines:
        d.text((cx - d.textlength(ln, font=font) / 2, y), ln, font=font, fill=fill)
        y += lh
    return y


def _card(d, text, top, font_size=76, max_w=820, bg=WHITE):
    f = _font(True, font_size)
    lines = wrap(d, text, f, max_w)
    lh = int(font_size * 1.26)
    pad = 60
    bottom = top + lh * len(lines) + pad * 2
    d.rounded_rectangle((90 + 8, top + 8, W - 90 + 8, bottom + 8), 40, fill=INK)
    d.rounded_rectangle((90, top, W - 90, bottom), 40, fill=bg, outline=INK, width=6)
    _block(d, lines, f, W / 2, top + pad, lh, INK)
    return bottom


def _subtitle(d, text, lang, top, boxed=False):
    f = _font(True, 58)
    lines = wrap(d, text, f, 880)
    lh = 76
    h = lh * len(lines)
    if lang == 'en' or boxed:
        d.rounded_rectangle((70, top - 22, W - 70, top + h + 16), 26, fill=LIME if lang == 'en' else WHITE, outline=INK, width=5)
    _block(d, lines, f, W / 2, top, lh, INK)


def faceless(path: str, title: str, on_screen: str, say: str, lang: str, label: str):
    """A full frame: tag + title, the on-screen card, what is being said, a small label."""
    img = Image.new('RGB', (W, H), CREAM)
    d = ImageDraw.Draw(img)
    tf = _font(True, 40)
    tag = 'câu chêm'
    tw = d.textlength(tag, font=tf)
    x0, y0 = (W - tw) / 2 - 32, 200
    d.rounded_rectangle((x0 + 5, y0 + 5, x0 + tw + 69, y0 + 81), 38, fill=INK)
    d.rounded_rectangle((x0, y0, x0 + tw + 64, y0 + 76), 38, fill=LIME, outline=INK, width=5)
    d.text((x0 + 32, y0 + 12), tag, font=tf, fill=INK)
    sf = _font(False, 42)
    d.text(((W - d.textlength(title, font=sf)) / 2, y0 + 108), title, font=sf, fill=MUTED)
    bottom = _card(d, screen_text(on_screen), 470) if on_screen else 470
    _subtitle(d, say, lang, max(bottom + 110, 1220))
    lf = _font(False, 34)
    d.text(((W - d.textlength(label, font=lf)) / 2, 1700), label, font=lf, fill=MUTED)
    img.save(path)


def overlay(path: str, on_screen: str, say: str, lang: str):
    """A transparent frame to lay over filmed video: card at the top, subtitle in the lower third."""
    img = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    if on_screen:
        _card(d, screen_text(on_screen), 230, font_size=64)
    if say:
        _subtitle(d, say, lang, 1330, boxed=True)
    img.save(path)
