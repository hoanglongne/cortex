#!/usr/bin/env python3
"""Render the faceless test videos (text on screen + AI voice) from videos.json.

Experiment only (see .agents/faceless-thu-2026-12.md). Vietnamese lines are read by a
Piper voice, English lines by Kokoro, then each spoken piece gets its own frame:
the scene's on-screen text in a card, and what is being said as a subtitle below.

Needs: ffmpeg, Pillow, numpy, soundfile, piper-tts, kokoro-onnx (pip), plus model files:
  --vi   Piper .onnx (with its .onnx.json next to it)
  --kokoro / --voices   kokoro-v1.0 .onnx and voices-v1.0.bin

  python render.py --vi vi.onnx --kokoro kokoro.onnx --voices voices.bin --out ./out
"""

import argparse
import json
import os
import subprocess
import sys
import tempfile

import numpy as np
import soundfile as sf
from PIL import Image, ImageDraw, ImageFont

SR = 24000
W, H = 1080, 1920
CREAM, INK, LIME, SKY, MUTED = '#FFF8EE', '#161616', '#C9F23A', '#A9C8F0', '#6B6B6B'
FONT_BOLD = '/usr/share/fonts/opentype/inter/Inter-Bold.otf'
FONT_REG = '/usr/share/fonts/opentype/inter/Inter-Medium.otf'

GAP = 0.15  # silence between spoken pieces
SCENE_GAP = 0.45  # silence after each scene
LEAD = 0.25  # silence at the start


def font(path, size):
    return ImageFont.truetype(path, size)


def wrap(draw, text, fnt, width):
    """Greedy word wrap by pixel width; keeps explicit newlines."""
    lines = []
    for para in text.split('\n'):
        if not para.strip():
            lines.append('')
            continue
        cur = ''
        for word in para.split(' '):
            trial = f'{cur} {word}'.strip()
            if draw.textlength(trial, font=fnt) <= width:
                cur = trial
            else:
                if cur:
                    lines.append(cur)
                cur = word
        lines.append(cur)
    return lines


def text_block(draw, lines, fnt, cx, top, line_h, fill):
    y = top
    for ln in lines:
        w = draw.textlength(ln, font=fnt)
        draw.text((cx - w / 2, y), ln, font=fnt, fill=fill)
        y += line_h if ln else line_h * 0.5
    return y


def block_height(lines, line_h):
    return sum(line_h if ln else line_h * 0.5 for ln in lines)


def frame(title, screen, say, lang, path):
    img = Image.new('RGB', (W, H), CREAM)
    d = ImageDraw.Draw(img)

    # Top tag
    tag_f = font(FONT_BOLD, 40)
    tag = 'câu chêm'
    tw = d.textlength(tag, font=tag_f)
    x0, y0 = (W - tw) / 2 - 32, 200
    d.rounded_rectangle((x0 + 5, y0 + 5, x0 + tw + 64 + 5, y0 + 76 + 5), 38, fill=INK)
    d.rounded_rectangle((x0, y0, x0 + tw + 64, y0 + 76), 38, fill=LIME, outline=INK, width=5)
    d.text((x0 + 32, y0 + 12), tag, font=tag_f, fill=INK)
    t_f = font(FONT_REG, 42)
    tw = d.textlength(title, font=t_f)
    d.text(((W - tw) / 2, y0 + 108), title, font=t_f, fill=MUTED)

    # Card with the on-screen text
    card_f = font(FONT_BOLD, 76)
    lines = wrap(d, screen, card_f, 820)
    lh = 96
    bh = block_height(lines, lh)
    pad = 64
    cy0 = 470
    cy1 = cy0 + bh + pad * 2
    d.rounded_rectangle((90 + 8, cy0 + 8, W - 90 + 8, cy1 + 8), 40, fill=INK)
    d.rounded_rectangle((90, cy0, W - 90, cy1), 40, fill='white', outline=INK, width=6)
    text_block(d, lines, card_f, W / 2, cy0 + pad, lh, INK)

    # Subtitle: what is being said right now. English gets a lime highlight.
    sub_f = font(FONT_BOLD, 58)
    sl = wrap(d, say, sub_f, 880)
    slh = 76
    top = max(cy1 + 110, 1220)
    if lang == 'en':
        sbh = block_height(sl, slh)
        d.rounded_rectangle((70, top - 24, W - 70, top + sbh + 18), 26, fill=LIME, outline=INK, width=5)
    text_block(d, sl, sub_f, W / 2, top, slh, INK)

    # Honest label
    lab_f = font(FONT_REG, 34)
    lab = 'Giọng đọc AI'
    lw = d.textlength(lab, font=lab_f)
    d.text(((W - lw) / 2, 1700), lab, font=lab_f, fill=MUTED)
    img.save(path)


def to_mono_sr(path):
    out = path + '.24k.wav'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', path, '-ac', '1', '-ar', str(SR), out], check=True)
    a, _ = sf.read(out, dtype='float32')
    return a


def trim(a, thr=0.01):
    idx = np.where(np.abs(a) > thr)[0]
    if len(idx) == 0:
        return a
    return a[max(0, idx[0] - int(0.03 * SR)) : idx[-1] + int(0.06 * SR)]


def normalize(a, target_db=-19.0):
    rms = np.sqrt(np.mean(a**2)) or 1e-9
    a = a * (10 ** (target_db / 20) / rms)
    peak = np.max(np.abs(a))
    return a / peak * 0.97 if peak > 0.97 else a


class Voices:
    def __init__(self, args, tmp):
        from kokoro_onnx import Kokoro

        self.args, self.tmp, self.n = args, tmp, 0
        self.kokoro = Kokoro(args.kokoro, args.voices)
        self.piper = os.path.join(os.path.dirname(sys.executable), 'piper')

    def say(self, lang, text):
        self.n += 1
        if lang == 'en':
            a, sr = self.kokoro.create(text, voice=self.args.en_voice, speed=0.92, lang='en-us')
            p = os.path.join(self.tmp, f'{self.n}.wav')
            sf.write(p, a, sr)
        else:
            p = os.path.join(self.tmp, f'{self.n}.wav')
            subprocess.run(
                [self.piper, '-m', self.args.vi, '-s', str(self.args.speaker), '--length-scale', str(self.args.vi_pace), '-f', p],
                input=text.encode(),
                check=True,
                stderr=subprocess.DEVNULL,
            )
        return normalize(trim(to_mono_sr(p)))


def render(video, voices, out_dir, tmp):
    silence = lambda s: np.zeros(int(s * SR), dtype='float32')
    audio = [silence(LEAD)]
    shots = []  # (png, seconds)
    t = LEAD
    first = None
    for si, scene in enumerate(video['scenes']):
        for pi, (lang, text) in enumerate(scene['say']):
            a = voices.say(lang, text)
            dur = len(a) / SR + GAP
            png = os.path.join(tmp, f"{video['id']}_{si}_{pi}.png")
            frame(video['title'], scene['screen'], text, lang, png)
            first = first or png
            audio += [a, silence(GAP)]
            shots.append([png, dur])
            t += dur
        audio.append(silence(SCENE_GAP))
        shots[-1][1] += SCENE_GAP
    shots[0][1] += LEAD

    wav = os.path.join(tmp, f"{video['id']}.wav")
    sf.write(wav, np.concatenate(audio), SR)
    lst = os.path.join(tmp, f"{video['id']}.txt")
    with open(lst, 'w') as f:
        for png, dur in shots:
            f.write(f"file '{png}'\nduration {dur:.3f}\n")
        f.write(f"file '{shots[-1][0]}'\n")
    mp4 = os.path.join(out_dir, f"{video['id']}.mp4")
    subprocess.run(
        ['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', lst, '-i', wav,
         '-vf', 'fps=30,format=yuv420p', '-c:v', 'libx264', '-preset', 'medium', '-crf', '20',
         '-c:a', 'aac', '-b:a', '160k', '-shortest', '-movflags', '+faststart', mp4],
        check=True,
    )
    total = sum(d for _, d in shots)
    print(f"{mp4}  {total:.1f}s")


def main():
    here = os.path.dirname(os.path.abspath(__file__))
    ap = argparse.ArgumentParser()
    ap.add_argument('--spec', default=os.path.join(here, 'videos.json'))
    ap.add_argument('--vi', required=True)
    ap.add_argument('--kokoro', required=True)
    ap.add_argument('--voices', required=True)
    ap.add_argument('--out', required=True)
    ap.add_argument('--speaker', type=int, default=0, help='Piper speaker id (multi-speaker models)')
    ap.add_argument('--vi-pace', type=float, default=1.0, help='>1 slower, <1 faster')
    ap.add_argument('--en-voice', default='af_heart')
    ap.add_argument('--only', help='render one video id')
    args = ap.parse_args()

    spec = json.load(open(args.spec, encoding='utf-8'))
    os.makedirs(args.out, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        voices = Voices(args, tmp)
        for v in spec['videos']:
            if not args.only or v['id'] == args.only:
                render(v, voices, args.out, tmp)


if __name__ == '__main__':
    main()
