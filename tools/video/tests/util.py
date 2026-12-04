import sys
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

from lexvid import audio  # noqa: E402


def fake_speech(seconds: float, seed: int = 0) -> np.ndarray:
    """Noise shaped like syllables (~4 a second): loud enough to count as speech."""
    rng = np.random.default_rng(seed)
    n = int(seconds * audio.SR)
    t = np.arange(n) / audio.SR
    env = 0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 2 * t))
    return (rng.standard_normal(n) * 0.2 * env).astype('float32')


def recording(pieces: list[list[float]], gap: float = 1.0, inner: float = 0.3, noise_db: float = -55, seed: int = 0) -> np.ndarray:
    """pieces: each a list of speech lengths separated by `inner` pauses; pieces separated by `gap`."""
    rng = np.random.default_rng(seed)
    out = [audio.silence(0.5)]
    for i, words in enumerate(pieces):
        for j, w in enumerate(words):
            out.append(fake_speech(w, seed + i * 10 + j))
            if j < len(words) - 1:
                out.append(audio.silence(inner))
        out.append(audio.silence(gap if i < len(pieces) - 1 else 0.6))
    a = np.concatenate(out)
    return a + (rng.standard_normal(len(a)) * 10 ** (noise_db / 20)).astype('float32')
