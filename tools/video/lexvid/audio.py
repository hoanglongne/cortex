"""Your recording: clean it, find the pauses, split it into the pieces the script expects."""

from __future__ import annotations

import shutil
import subprocess
import tempfile
from dataclasses import dataclass
from pathlib import Path

import numpy as np
import soundfile as sf

SR = 24000
FRAME = 0.02  # seconds per analysis frame
MIN_GAP = 0.25  # shorter pauses never count as a break between pieces


class SplitError(Exception):
    """The recording does not split into the pieces the script needs; the message says why."""


def ffmpeg(*args: str):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', *args], check=True)


def load(path: str | Path) -> np.ndarray:
    """Any audio or video file → mono float32 at SR."""
    with tempfile.TemporaryDirectory() as tmp:
        out = Path(tmp) / 'a.wav'
        ffmpeg('-i', str(path), '-vn', '-ac', '1', '-ar', str(SR), str(out))
        a, _ = sf.read(out, dtype='float32')
    return a


def save(a: np.ndarray, path: str | Path):
    sf.write(str(path), a, SR)


def clean(path: str | Path, out: str | Path, deep: bool = False):
    """Remove rumble and steady noise, even out the level. deep=True uses DeepFilterNet (pip install deepfilternet)."""
    src = Path(path)
    with tempfile.TemporaryDirectory() as tmp:
        if deep:
            exe = shutil.which('deepFilter')
            if not exe:
                raise RuntimeError('Chưa cài DeepFilterNet: pip install deepfilternet (cần torch). Bỏ --denoise deep để dùng lọc ồn của ffmpeg.')
            wav = Path(tmp) / 'in.wav'
            ffmpeg('-i', str(src), '-vn', '-ac', '1', '-ar', '48000', str(wav))
            subprocess.run([exe, str(wav), '-o', tmp], check=True, capture_output=True)
            src = next(Path(tmp).glob('in*_DeepFilterNet*.wav'))
            chain = 'highpass=f=80,loudnorm=I=-16:TP=-1.5:LRA=11'
        else:
            chain = 'highpass=f=80,afftdn=nf=-25,loudnorm=I=-16:TP=-1.5:LRA=11'
        ffmpeg('-i', str(src), '-vn', '-af', chain, '-ac', '1', '-ar', str(SR), str(out))


def frame_db(a: np.ndarray) -> np.ndarray:
    n = int(FRAME * SR)
    k = len(a) // n
    if k == 0:
        return np.array([-120.0])
    rms = np.sqrt(np.mean(a[: k * n].reshape(k, n) ** 2, axis=1))
    return 20 * np.log10(rms + 1e-9)


def silence_mask(a: np.ndarray) -> np.ndarray:
    """True for frames quiet enough to be a pause, relative to this recording's own floor and peak."""
    db = frame_db(a)
    loud = np.percentile(db, 95)
    floor = np.percentile(db, 10)
    thr = max(floor + 10, loud - 35)
    return db < thr


def runs(mask: np.ndarray) -> list[tuple[int, int]]:
    """[start, end) frame ranges where mask is True."""
    out, start = [], None
    for i, m in enumerate(mask):
        if m and start is None:
            start = i
        elif not m and start is not None:
            out.append((start, i))
            start = None
    if start is not None:
        out.append((start, len(mask)))
    return out


@dataclass
class Gap:
    start: float
    end: float

    @property
    def length(self) -> float:
        return self.end - self.start

    @property
    def mid(self) -> float:
        return (self.start + self.end) / 2


def gaps(a: np.ndarray) -> list[Gap]:
    """Pauses inside the speech (not the silence before the first word or after the last)."""
    mask = silence_mask(a)
    n = len(mask)
    return [Gap(s * FRAME, e * FRAME) for s, e in runs(mask) if s > 0 and e < n and (e - s) * FRAME >= MIN_GAP]


def speech_span(a: np.ndarray, pad_in: float = 0.05, pad_out: float = 0.12) -> tuple[float, float]:
    mask = ~silence_mask(a)
    idx = np.flatnonzero(mask)
    if len(idx) == 0:
        return 0.0, len(a) / SR
    return max(0.0, idx[0] * FRAME - pad_in), min(len(a) / SR, (idx[-1] + 1) * FRAME + pad_out)


def trim(a: np.ndarray) -> np.ndarray:
    s, e = speech_span(a)
    return a[int(s * SR) : int(e * SR)]


def tighten(a: np.ndarray, longest: float = 0.6, keep: float = 0.3) -> np.ndarray:
    """Shorten pauses longer than `longest` seconds inside a piece to `keep` seconds."""
    out, at = [], 0
    for g in gaps(a):
        if g.length > longest:
            # Keep keep/2 of quiet on each side of the cut; the cut falls in silence, so no click
            out.append(a[at : int((g.start + keep / 2) * SR)])
            at = int((g.end - keep / 2) * SR)
    out.append(a[at:])
    return np.concatenate(out)


def boundaries(a: np.ndarray, n: int, what: str = 'đoạn') -> tuple[list[float], list[str]]:
    """Where to cut a recording of n pieces: the middles of the n-1 longest pauses.

    Returns the cut times and warnings. Raises SplitError when there are not enough pauses.
    """
    if n <= 1:
        return [], []
    found = gaps(a)
    if len(found) < n - 1:
        raise SplitError(
            f'Thu được {len(found) + 1} {what}, kịch bản cần {n}. '
            f'Có thể vài {what} bị dính nhau: nghỉ khoảng 1 giây giữa các {what} rồi thu lại, '
            f'hoặc tự chỉ chỗ cắt bằng --cuts (giây, cách nhau dấu phẩy).'
        )
    ranked = sorted(found, key=lambda g: g.length, reverse=True)
    chosen = sorted(ranked[: n - 1], key=lambda g: g.start)
    warnings = []
    if len(ranked) >= n:
        weakest, next_ = ranked[n - 2], ranked[n - 1]
        if weakest.length < next_.length * 1.3:
            warnings.append(
                f'Chỗ nghỉ ở giây {weakest.mid:.1f} ({weakest.length:.2f}s) gần bằng chỗ nghỉ trong câu ở giây {next_.mid:.1f} '
                f'({next_.length:.2f}s); xem lại video, nếu tách sai thì dùng --cuts.'
            )
    return [g.mid for g in chosen], warnings


def split(a: np.ndarray, n: int, cuts: list[float] | None = None) -> tuple[list[np.ndarray], list[float], list[str]]:
    """Split a recording into n pieces, each trimmed and with long inner pauses shortened."""
    if cuts is not None:
        if len(cuts) != n - 1:
            raise SplitError(f'--cuts có {len(cuts)} chỗ cắt, cần {n - 1} (cho {n} đoạn).')
        at, warnings = sorted(cuts), []
    else:
        at, warnings = boundaries(a, n)
    edges = [0.0, *at, len(a) / SR]
    pieces = [tighten(trim(a[int(s * SR) : int(e * SR)])) for s, e in zip(edges, edges[1:])]
    return pieces, at, warnings


def normalize(a: np.ndarray, target_db: float = -19.0) -> np.ndarray:
    rms = float(np.sqrt(np.mean(a**2))) or 1e-9
    a = a * (10 ** (target_db / 20) / rms)
    peak = float(np.max(np.abs(a))) if len(a) else 0
    return a / peak * 0.97 if peak > 0.97 else a


def silence(seconds: float) -> np.ndarray:
    return np.zeros(int(seconds * SR), dtype='float32')


# Linear volume of the music before it is ducked under the voice
MUSIC_VOLUME = {'nho': 0.08, 'vua': 0.14, 'to': 0.24}


def music_filter(level: str = 'vua') -> str:
    """ffmpeg filter for `-i voice -stream_loop -1 -i music`: the music (looped) sits under the voice and
    dips while someone speaks (side-chain compression), then both are levelled for social apps."""
    v = MUSIC_VOLUME.get(level, MUSIC_VOLUME['vua'])
    return (
        f'[1:a]volume={v}[m];[0:a]asplit=2[voice][key];'
        '[m][key]sidechaincompress=threshold=0.02:ratio=10:attack=30:release=600[duck];'
        '[voice][duck]amix=inputs=2:duration=first:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11[out]'
    )
