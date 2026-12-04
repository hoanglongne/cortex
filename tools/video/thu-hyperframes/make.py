"""Thử (issue #192): cùng timeline faceless, dựng thành composition HTML có chuyển động cho HyperFrames.

Chưa gắn vào lexvid. Cách chạy: xem README.md cùng thư mục.
  python make.py goi.video.json giong.m4a proj/
"""
import html
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import numpy as np  # noqa: E402

from lexvid import audio, faceless, script, voices  # noqa: E402

pkg, rec, P = sys.argv[1], sys.argv[2], Path(sys.argv[3])
P.mkdir(parents=True, exist_ok=True)
v = script.load(pkg)
audio.clean(rec, P / 'clean.wav')
pieces, _, _ = audio.split(audio.load(P / 'clean.wav'), len(v.vi_pieces))
chunks, shots, cues = faceless.timeline(v, pieces, voices.English())
audio.save(np.concatenate(chunks), P / 'mix.wav')
total = sum(s[4] for s in shots)
# scene spans and part spans
t = 0.0; scenes = {}; parts = []
for si, pi, lang, text, d in shots:
    sc = scenes.setdefault(si, [t, t]); sc[1] = t + d
    parts.append((t, d, lang, text)); t += d
E = html.escape
els = []
for si, (a, b) in scenes.items():
    txt = '<br>'.join(E(x.strip()) for x in v.scenes[si].on_screen.split(' / '))
    els.append(f'<div class="card clip" id="c{si}" data-start="{a:.3f}" data-duration="{b-a:.3f}">{txt}</div>')
for i, (a, d, lang, text) in enumerate(parts):
    els.append(f'<div class="sub {lang} clip" id="s{i}" data-start="{a:.3f}" data-duration="{d:.3f}">{E(text)}</div>')
anim = []
for si, (a, b) in scenes.items():
    anim.append(f'tl.fromTo("#c{si}", {{scale:0.85, opacity:0}}, {{scale:1, opacity:1, duration:0.35, ease:"back.out(2)"}}, {a:.3f});')
for i, (a, d, lang, text) in enumerate(parts):
    anim.append(f'tl.fromTo("#s{i}", {{y:40, opacity:0}}, {{y:0, opacity:1, duration:0.25, ease:"power2.out"}}, {a:.3f});')
doc = f'''<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{{font-family:I;src:url(Inter-Bold.otf);font-weight:700}}@font-face{{font-family:I;src:url(Inter-Medium.otf);font-weight:500}}
html,body{{margin:0;background:#FFF8EE}}
#root{{position:relative;width:1080px;height:1920px;background:#FFF8EE;font-family:I,sans-serif;color:#161616;overflow:hidden}}
.tag{{position:absolute;top:200px;left:50%;transform:translateX(-50%);background:#C9F23A;border:5px solid #161616;border-radius:40px;padding:10px 32px;font:700 40px I;box-shadow:5px 5px 0 #161616}}
.title{{position:absolute;top:308px;width:100%;text-align:center;font:500 42px I;color:#6B6B6B}}
.card{{position:absolute;top:470px;left:90px;right:90px;padding:60px;background:#fff;border:6px solid #161616;border-radius:40px;box-shadow:8px 8px 0 #161616;font:700 76px/1.26 I;text-align:center}}
.sub{{position:absolute;top:1240px;left:70px;right:70px;padding:18px 24px;font:700 58px/1.3 I;text-align:center;border-radius:26px}}
.sub.en{{background:#C9F23A;border:5px solid #161616}}
.label{{position:absolute;top:1700px;width:100%;text-align:center;font:500 34px I;color:#6B6B6B}}
</style><script src="gsap.min.js"></script></head><body>
<div id="root" data-composition-id="root" data-width="1080" data-height="1920" data-fps="30" data-duration="{total:.3f}">
<div class="tag">câu chêm</div><div class="title">{E(v.title.split(" (")[0])}</div>
{''.join(els)}
<div class="label">Giọng tiếng Anh: AI</div>
<audio src="mix.wav" data-start="0" data-duration="{total:.3f}" data-volume="1"></audio>
</div>
<script>const tl=gsap.timeline({{paused:true}});{''.join(anim)}window.__timelines=window.__timelines||{{}};window.__timelines["root"]=tl;</script>
</body></html>'''
(P / 'index.html').write_text(doc, encoding='utf-8')
print('total', round(total, 2), 'elements', len(els))
