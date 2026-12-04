"""The English lines, read by Kokoro. Cached, so re-rendering after a small edit is quick."""

from __future__ import annotations

import hashlib

import numpy as np
import soundfile as sf

from . import audio, models

VOICE = 'af_heart'
SPEED = 0.92


class English:
    def __init__(self, voice: str = VOICE, speed: float = SPEED):
        from kokoro_onnx import Kokoro

        if models.missing():
            raise RuntimeError('Chưa tải model giọng Anh. Chạy: python tools/video/lexvid.py setup')
        self.kokoro = Kokoro(str(models.path('kokoro-v1.0.int8.onnx')), str(models.path('voices-v1.0.bin')))
        self.voice, self.speed = voice, speed
        self.cache = models.HOME / 'tts'
        self.cache.mkdir(parents=True, exist_ok=True)

    def say(self, text: str) -> np.ndarray:
        key = hashlib.sha1(f'{self.voice}|{self.speed}|{text}'.encode()).hexdigest()[:16]
        f = self.cache / f'{key}.wav'
        if f.exists():
            a, _ = sf.read(f, dtype='float32')
            return a
        samples, sr = self.kokoro.create(text, voice=self.voice, speed=self.speed, lang='en-us')
        tmp = self.cache / f'{key}.raw.wav'
        sf.write(tmp, samples, sr)
        a = audio.trim(audio.load(tmp))
        tmp.unlink()
        sf.write(f, a, audio.SR)
        return a
