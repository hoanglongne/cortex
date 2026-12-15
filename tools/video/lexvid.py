#!/usr/bin/env python3
"""Lexica video tool. Plan: .agents/cong-cu-video-plan-2026-12.md, guide: tools/video/README.md.

  python tools/video/lexvid.py setup                                    # once: English voice model
  python tools/video/lexvid.py check
  python tools/video/lexvid.py lint kich-ban.txt                        # check a script before building (no extra libraries)
  python tools/video/lexvid.py faceless goi.video.json giong.m4a        # you recorded the Vietnamese
  python tools/video/lexvid.py cam goi.video.json clip.mp4              # you filmed the whole script
  python tools/video/lexvid.py faceless slide.md [giong.m4a]            # explainer slides (Markdown)
  node tools/video/studio/record.mjs tools/video/flows/bat-dau.ts       # record the app (dev server on :3001)
  python tools/video/lexvid.py demo out/bat-dau.flow.json               # feature video from that recording
"""

from __future__ import annotations

import argparse
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

if sys.argv[1:2] == ['lint']:  # needs no audio libraries, so an AI author can run it anywhere
    from lexvid import lint

    sys.exit(lint.main(sys.argv[2:]))

from lexvid import audio, models, script, studio  # noqa: E402


def cuts_arg(v: str | None) -> list[float] | None:
    if not v:
        return None
    try:
        return [float(x) for x in v.replace(' ', '').split(',') if x]
    except ValueError:
        raise argparse.ArgumentTypeError('--cuts: các số giây cách nhau dấu phẩy, ví dụ 3.2,7.9')


def report(r, video, what):
    print(f'\n✓ {r.mp4}  ({r.seconds:.1f} giây)')
    print(f'✓ {r.srt}')
    cover = studio.cover_path(Path(r.mp4))
    if cover.exists():
        print(f'✓ {cover}  (ảnh bìa)')
    if getattr(r, 'kdenlive', None):
        print(f'✓ {r.kdenlive}  (mở bằng Kdenlive để chỉnh tay)')
    if r.cuts:
        print(f'  Cắt {what} ở giây: {",".join(f"{c:.2f}" for c in r.cuts)}  (sửa được bằng --cuts)')
    for w in r.warnings:
        print(f'  ⚠ {w}')


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(prog='lexvid', description='Kịch bản dashboard + giọng bạn thu → video (9:16, 16:9, 1:1) + phụ đề.')
    sub = ap.add_subparsers(dest='cmd', required=True)
    sub.add_parser('setup', help='tải model giọng Anh (một lần)')
    sub.add_parser('check', help='kiểm tra ffmpeg, thư viện, model')

    def common(p):
        p.add_argument('script', help='gói dựng .video.json (nút "Tải gói dựng"), kịch bản .txt hoặc slide .md')
        p.add_argument('-o', '--out', default='out', help='thư mục ra (mặc định: out)')
        p.add_argument('--cuts', type=cuts_arg, help='tự chỉ chỗ cắt (giây), khi máy tách sai')
        p.add_argument('--denoise', choices=['ffmpeg', 'deep'], default='ffmpeg', help='lọc ồn: ffmpeg (mặc định) hoặc DeepFilterNet')
        p.add_argument('--size', choices=['9:16', '16:9', '1:1'], help='khung: 9:16 (Reels, TikTok, Shorts; mặc định), 16:9 (YouTube; mặc định cho slide .md), 1:1')

    f = sub.add_parser('faceless', help='bạn thu tiếng Việt, máy đọc câu tiếng Anh')
    common(f)
    f.add_argument('recording', nargs='?', help='file giọng (m4a, mp3, wav…); bỏ trống nếu kịch bản chỉ có tiếng Anh')
    f.add_argument('--music', help='file nhạc nền (bạn có quyền dùng): nhỏ lại khi có lời nói')
    f.add_argument('--en-voice', default=None, help='giọng Kokoro cho câu tiếng Anh (mặc định: giọng chọn trong gói dựng, không có thì af_heart)')

    c = sub.add_parser('cam', help='video bạn quay cả kịch bản')
    common(c)
    c.add_argument('clip', help='file video quay bằng điện thoại')
    c.add_argument('--margin', type=float, default=0.2, help='giữ bao nhiêu giây quanh lời nói khi cắt khoảng lặng')
    c.add_argument('--no-kdenlive', action='store_true', help='không xuất project Kdenlive')

    d = sub.add_parser('demo', help='video giới thiệu tính năng từ flow đã quay (studio/record.mjs)')
    d.add_argument('flow', help='file <tên>.flow.json do record.mjs tạo (mp4 nằm cạnh)')
    d.add_argument('-o', '--out', default='out', help='thư mục ra (mặc định: out)')
    d.add_argument('--size', choices=['9:16', '16:9', '1:1'], default='9:16', help='khung (mặc định 9:16)')
    d.add_argument('--title', help='tựa mở đầu (mặc định: title trong flow)')
    d.add_argument('--sub', help='dòng nhỏ dưới tựa')
    d.add_argument('--outro', help='chữ to ở cảnh cuối (mặc định: Lexica)')
    d.add_argument('--outro-sub', help='chữ nhỏ ở cảnh cuối')
    d.add_argument('--audio', help='tiếng đi kèm: lời bạn thu hoặc nhạc (có quyền dùng)')

    a = ap.parse_args(argv)
    if a.cmd == 'demo':
        from lexvid import demo

        try:
            r = demo.build(a.flow, a.out, size=a.size, title=a.title, sub=a.sub, outro=a.outro, outro_sub=a.outro_sub, audio=a.audio)
        except (ValueError, RuntimeError) as e:
            print(f'✗ {e}', file=sys.stderr)
            return 2
        print(f'✓ {r.mp4}  ({r.seconds:.1f} giây)')
        print(f'✓ {studio.cover_path(Path(r.mp4))}  (ảnh bìa)')
        return 0
    if a.cmd == 'setup':
        models.setup()
        return 0
    if a.cmd == 'check':
        problems = models.check()
        print('\n'.join(f'✗ {p}' for p in problems) or '✓ Đủ cả.')
        return 1 if problems else 0

    video = script.load(a.script)
    try:
        if a.cmd == 'faceless':
            from lexvid import faceless, options, voices

            print(f'{video.title}: {len(video.scenes)} cảnh, {len(video.vi_pieces)} đoạn tiếng Việt cần thu')
            r = faceless.build(video, a.recording, a.out, voices.English(a.en_voice or options.normalize(video.extra.get('options'))['voice'], options.normalize(video.extra.get('options'))['speed']), a.cuts, a.denoise == 'deep', a.size, music=a.music)
            report(r, video, 'đoạn')
        else:
            from lexvid import cam

            print(f'{video.title}: {len(video.scenes)} cảnh')
            r = cam.build(video, a.clip, a.out, a.cuts, a.denoise == 'deep', a.margin, not a.no_kdenlive, a.size)
            report(r, video, 'cảnh')
    except (audio.SplitError, ValueError, RuntimeError) as e:
        print(f'✗ {e}', file=sys.stderr)
        return 2
    return 0


if __name__ == '__main__':
    sys.exit(main())
