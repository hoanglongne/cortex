"""Subtitles: split text into readable pieces and write SubRip."""

from __future__ import annotations

import re


def chunk(text: str, max_len: int = 42) -> list[str]:
    """Same as chunk() in apps/dashboard/app/lib/script.ts: pieces of similar length, ≤ max_len where possible."""
    words = text.split()
    total = len(' '.join(words))
    if total <= max_len:
        return [' '.join(words)] if words else []
    n = -(-total // max_len)
    target = total / n
    out, line = [], ''
    for i, w in enumerate(words):
        line = f'{line} {w}' if line else w
        left = len(words) - 1 - i
        at_punct = bool(re.search(r'[,.:;?!]$', w)) and len(line) >= target * 0.6
        nxt = words[i + 1] if i + 1 < len(words) else ''
        full = len(line) >= target or len(f'{line} {nxt}') > max_len
        if left > 0 and (at_punct or full):
            out.append(line)
            line = ''
    if line:
        out.append(line)
    return out


def spread(start: float, end: float, text: str, max_len: int = 42) -> list[tuple[float, float, str]]:
    """Cues for one stretch of speech, time shared by length."""
    pieces = chunk(text, max_len)
    total = sum(len(p) for p in pieces) or 1
    out, t = [], start
    for p in pieces:
        d = (end - start) * len(p) / total
        out.append((t, t + d, p))
        t += d
    return out


def stamp(sec: float) -> str:
    ms = round(sec * 1000)
    return f'{ms // 3_600_000:02d}:{ms % 3_600_000 // 60_000:02d}:{ms % 60_000 // 1000:02d},{ms % 1000:03d}'


def srt(cues: list[tuple[float, float, str]]) -> str:
    return '\n'.join(f'{i}\n{stamp(a)} --> {stamp(b)}\n{t}\n' for i, (a, b, t) in enumerate(cues, 1))
