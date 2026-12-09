#!/usr/bin/env python3
"""Write fixtures/specs.json: the spec lexvid makes for each script, with made-up part lengths.

The dashboard's TypeScript port (apps/dashboard/app/lib/video-spec.ts) must give the same
result (video-spec.test.ts); tests/test_spec.py checks this file is up to date.
  python tools/video/fixtures/make_specs.py
"""

from __future__ import annotations

import json
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent))

import numpy as np  # noqa: E402

from lexvid import audio, faceless, spec  # noqa: E402
from lexvid.script import Video, parse_script  # noqa: E402

# Every kind of scene, marks, names, a silent title, a scene without English
ALL_KINDS = """[0-2s]
KIỂU: mở đầu
CHỮ: Kẹt xe, nhắn sếp sao?
CHỮ: 2 câu là đủ

[2-8s]
KIỂU: tin nhắn
NHÃN: 🔥 Hay dùng
NÓI: Nhắn sếp vầy nè: {Running late, be there in 15.} Sếp rep: {No worries.}
CHỮ: Mình: Running late, be there in 15.
CHỮ: Sếp: No worries.

[8-14s]
KIỂU: sai đúng
NÓI: Đừng viết {I'm so sorry for the inconvenience.} Viết {Sorry for the delay.}
CHỮ: ✗ I'm so sorry for the inconvenience.
CHỮ: ✓ Sorry for the delay.
CHỮ: ngắn, đủ ý

[14-20s]
KIỂU: thư
NÓI: Mở thư thế này: {Hi Anna,} rồi {Quick update on the report.}
CHỮ: Tới: Anna
CHỮ: Tiêu đề: Report
CHỮ: Hi Anna,
CHỮ: Quick update on the report.

[20-26s]
KIỂU: hội thoại
NÓI: Khách hỏi {Can we meet Friday?} Bạn đáp {Friday works.}
CHỮ: Khách: Can we meet Friday?
CHỮ: Tôi: Friday works.
CHỮ: ✓ Great.

[26-32s]
KIỂU: danh sách
DÁNG: nhãn, nghiêng
NÓI: Ba câu nhớ nhanh.
CHỮ: Nhớ nhanh:
CHỮ: Running late
CHỮ: Heads up
CHỮ: No worries

[32-35s]
KIỂU: kết
DÁNG: tối, bay lượn
NÓI: Lưu lại nha.
CHỮ: Lưu lại
CHỮ: theo dõi để học tiếp

[35-41s]
KIỂU: so sánh
NÓI: Trước thì {I will discuss about it.} Sau thì {I will discuss it.}
CHỮ: Trước | Sau
CHỮ: discuss about it | discuss it
CHỮ: I will discuss about it. | I will discuss it.

[41-47s]
KIỂU: các bước
NÓI: Ba bước. {Say hi.} {Ask clearly.} {Say thanks.}
CHỮ: Viết thư trong 3 bước:
CHỮ: Say hi.
CHỮ: Ask clearly.
CHỮ: Say thanks.

[47-53s]
KIỂU: hỏi đáp
NÓI: Chọn câu đúng. {Running late.} {I am sorry for everything.}
CHỮ: Câu nào tự nhiên hơn?
CHỮ: ✓ Running late.
CHỮ: I am sorry for everything.

[53-58s]
KIỂU: số
CHỮ: 87%
CHỮ: người đi làm dùng câu ngắn
CHỮ: theo khảo sát tự bịa để thử

[58-63s]
KIỂU: trích dẫn
NÓI: {Short sentences sound confident.}
CHỮ: Short sentences sound confident.
CHỮ: — Lexica

[63-66s]
KIỂU: so sánh
CHỮ: chỉ một dòng

[66-72s]
KIỂU: biểu đồ
NÓI: {Short messages get answered faster.}
CHỮ: Ví dụ minh hoạ:
CHỮ: Tin dài: 40%
CHỮ: Tin vừa: 55%
CHỮ: Tin ngắn: 75%

[72-78s]
KIỂU: tin nhắn
DÁNG: thật
NÓI: {Running late, be there in 15.}
CHỮ: Sếp: Where are you?
CHỮ: Running late, be there in 15.

[78-84s]
KIỂU: danh sách
DÁNG: trần
NÓI: {Heads up, I am off tomorrow.}
CHỮ: Hay dùng:
CHỮ: Heads up, I am off tomorrow.
CHỮ: Let me know.

[84-88s]
KIỂU: tranh
NÓI: {Let us grab a coffee.}
CHỮ: cafe
CHỮ: Đi cà phê

[88-92s]
KIỂU: tranh
CHỮ: không-có-tranh-này

[92-98s]
KIỂU: từ vựng
NÓI: {Postpone means to delay.}
CHỮ: postpone
CHỮ: /pəʊstˈpəʊn/
CHỮ: dời lại, hoãn
CHỮ: VD: We postponed the meeting.

[98-104s]
KIỂU: kiểm tra
NÓI: {Check these three things.}
CHỮ: Trước khi gửi mail:
CHỮ: ✓ Có lời chào
CHỮ: ✓ Nêu rõ việc cần
CHỮ: ✗ Viết hoa toàn bộ

[104-110s]
KIỂU: mốc
NÓI: {First learn the basics. Then practise every day.}
CHỮ: Lộ trình 3 tuần:
CHỮ: Tuần 1: học 10 từ
CHỮ: Tuần 2: dùng trong câu
CHỮ: Tuần 3

[110-114s]
KIỂU: mẹo
NÓI: {Say it out loud.}
CHỮ: ✗ Đừng chỉ đọc thầm
CHỮ: Đọc to mỗi câu hai lần.

[114-120s]
KIỂU: lưới
CHỮ: Ba từ hay dùng:
CHỮ: Sorry | xin lỗi
CHỮ: Thanks | cảm ơn
CHỮ: Please | làm ơn

[120-126s]
KIỂU: phần trăm
NÓI: {Most people forget new words in a day.}
CHỮ: 75%
CHỮ: quên sau 1 ngày
CHỮ: nếu không ôn lại

[126-130s]
KIỂU: phần trăm
CHỮ: không có số
"""


# Every option set to something else than its default
OPTIONS = {'voice': 'bm_george', 'speed': 0.8, 'gap': 0.3, 'sceneGap': 0.8, 'lead': 0.5, 'captions': 'line', 'sfx': False, 'progress': True, 'aiLabel': False, 'tag': 'mẹo tiếng Anh', 'accent': 'sky', 'theme': 'so-tay', 'transition': 'tu-dong', 'motion': 'vui', 'shape': 'mem', 'progressStyle': 'doan', 'counter': True, 'watermark': 'chu', 'watermarkText': 'Lexica', 'watermarkPos': 'tren-phai', 'watermarkOpacity': 0.7, 'coverLayout': 'chu-lon', 'sceneStyle': 'dep', 'decor': 'it', 'drift': True, 'quality': 'nhe', 'musicLevel': 'to', 'fill': 'day', 'variety': 'tu-dong', 'backdrop': 'cham', 'font': 'be-vietnam', 'captionLook': 'karaoke', 'captionPos': 'giua', 'captionSize': 'lon', 'captionWords': 4}


def length(lang: str, text: str) -> float:
    """A made-up but fixed length for a said part, a whole number of samples.
"""
    d = (0.07 if lang == 'vi' else 0.06) * len(text) + 0.3
    return int(d * audio.SR) / audio.SR


class English:
    def say(self, text: str) -> np.ndarray:
        return np.zeros(int(length('en', text) * audio.SR), dtype='float32')


def one(name: str, script: str, hook: str | None, options: dict | None = None) -> dict:
    scenes = parse_script(script)
    video = Video(f'{name} (video ngắn)', 'x', scenes, None, hook, {})
    parts = [(lang, text) for s in scenes for lang, text in s.parts]
    pieces = [np.zeros(int(length('vi', t) * audio.SR), dtype='float32') for lang, t in parts if lang == 'vi']
    _chunks, spans, cues, spoken = faceless.timeline(video, pieces, English(), options)
    seconds = spans[-1][2] if spans else faceless.LEAD
    warnings: list[str] = []
    sp = spec.build(video, spans, cues, seconds, size='9:16', audio='mix.wav', ai_voice=any(lang == 'en' for lang, _ in parts), warnings=warnings, spoken=spoken, options=options)
    return {'name': name, **({'options': options} if options else {}), 'title': video.title, 'hook': hook, 'script': script, 'durations': [length(lang, t) for lang, t in parts], 'spec': sp, 'warnings': warnings}


def make() -> dict:
    cases = json.loads((HERE / 'scripts.json').read_text(encoding='utf-8'))['cases']
    out = [one(c['name'], c['script'], None) for c in cases if c['script'].strip()]
    out.append(one('mọi kiểu cảnh', ALL_KINDS, 'Kẹt xe nhắn sếp 2 câu là đủ'))
    out.append(one('mọi kiểu cảnh, tuỳ chỉnh', ALL_KINDS, None, OPTIONS))
    return {'_note': 'Made by make_specs.py. lexvid (Python) and video-spec.ts (dashboard) must both give these specs.', 'cases': out}


LINT_SCRIPTS = {
    'tiếng Anh ngoài ngoặc': '[0-5s]\nNÓI: Number one. Your boss asks where you are.\nKIỂU: tin nhắn\nCHỮ: Sếp: Where?',
    'tiếng Việt và tiếng Anh trong ngoặc': '[0-5s]\nNÓI: Kẹt xe mà nhắn sếp cả đoạn dài là hơi thừa nha. {Running late.}\nCHỮ: Running late.',
    'so sánh thiếu hàng, KIỂU lạ, cảnh trống': '[0-5s]\nKIỂU: so sánh\nCHỮ: chỉ một dòng\n\n[5-9s]\nKIỂU: bay lượn\nCHỮ: x\n\n[9-12s]\nCẢNH: chỉ có gợi ý quay',
    'sai đúng thiếu ✓, hỏi đáp thiếu lựa chọn': '[0-5s]\nKIỂU: sai đúng\nCHỮ: ✗ x\n\n[5-9s]\nKIỂU: hỏi đáp\nCHỮ: Chỉ có câu hỏi',
    'mọi kiểu cảnh (cảnh so sánh cuối cố ý thiếu hàng)': ALL_KINDS,
}


def lint_cases() -> list[dict]:
    from lexvid import lint

    return [{'name': n, 'script': sc, 'issues': lint.issues(Video(n, 'x', parse_script(sc), None, None, {}))} for n, sc in LINT_SCRIPTS.items()]


if __name__ == '__main__':
    (HERE / 'lint.json').write_text(json.dumps({'_note': 'Made by make_specs.py. lexvid.lint and script-lint.ts must give these issues.', 'cases': lint_cases()}, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    (HERE / 'specs.json').write_text(json.dumps(make(), ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    print('✓ fixtures/specs.json')
