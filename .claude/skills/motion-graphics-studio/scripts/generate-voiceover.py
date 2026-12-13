#!/usr/bin/env python3
"""Tạo giọng đọc bằng Fish Audio TTS và in độ dài (giây) của file âm thanh.

Cần biến môi trường FISH_AUDIO_API_KEY (có thể nằm trong .env ở thư mục hiện tại).

Ví dụ:
    python generate-voiceover.py --text "Xin chào" --out build/audio/scene-01.mp3
    python generate-voiceover.py --text-file script.txt --out vo.wav --format wav --voice-id <reference_id>

Kết quả in ra: DURATION_SECONDS=<số giây>
"""
import argparse
import json
import os
import shutil
import subprocess
import sys
import urllib.error
import urllib.request
import wave
from pathlib import Path

API_URL = "https://api.fish.audio/v1/tts"


def load_dotenv(path=".env"):
    p = Path(path)
    if not p.is_file():
        return
    for line in p.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        k, v = line.split("=", 1)
        os.environ.setdefault(k.strip(), v.strip().strip('"').strip("'"))


def synthesize(text, api_key, fmt, voice_id):
    payload = {"text": text, "format": fmt}
    if fmt == "mp3":
        payload["mp3_bitrate"] = 128
    if voice_id:
        payload["reference_id"] = voice_id
    req = urllib.request.Request(
        API_URL,
        data=json.dumps(payload).encode("utf-8"),
        headers={
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json",
        },
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=120) as resp:
            return resp.read()
    except urllib.error.HTTPError as e:
        sys.exit(f"Fish Audio API lỗi {e.code}: {e.read().decode('utf-8', 'replace')[:300]}")
    except urllib.error.URLError as e:
        sys.exit(f"Không kết nối được Fish Audio: {e.reason}")


def duration_seconds(path):
    if path.suffix.lower() == ".wav":
        with wave.open(str(path), "rb") as w:
            return w.getnframes() / float(w.getframerate())
    if shutil.which("ffprobe"):
        out = subprocess.run(
            ["ffprobe", "-v", "error", "-show_entries", "format=duration",
             "-of", "default=nw=1:nk=1", str(path)],
            capture_output=True, text=True, check=True,
        ).stdout.strip()
        return float(out)
    sys.exit("Cần ffprobe (đi kèm FFmpeg) để đo độ dài file mp3.")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    src = ap.add_mutually_exclusive_group(required=True)
    src.add_argument("--text", help="Nội dung cần đọc")
    src.add_argument("--text-file", help="File văn bản chứa nội dung cần đọc")
    ap.add_argument("--out", required=True, help="File đầu ra (.mp3 hoặc .wav)")
    ap.add_argument("--format", choices=["mp3", "wav"], help="Mặc định suy ra từ đuôi file --out")
    ap.add_argument("--voice-id", default=os.environ.get("FISH_AUDIO_VOICE_ID"),
                    help="reference_id của giọng (tùy chọn)")
    args = ap.parse_args()

    load_dotenv()
    api_key = os.environ.get("FISH_AUDIO_API_KEY")
    if not api_key:
        sys.exit("Thiếu FISH_AUDIO_API_KEY. Đặt trong .env hoặc biến môi trường; "
                 "hoặc dùng kịch bản kèm timing ước lượng để chèn giọng sau.")

    text = args.text if args.text is not None else Path(args.text_file).read_text(encoding="utf-8")
    text = text.strip()
    if not text:
        sys.exit("Nội dung rỗng.")

    out = Path(args.out)
    fmt = args.format or out.suffix.lstrip(".").lower() or "mp3"
    if fmt not in ("mp3", "wav"):
        sys.exit("Chỉ hỗ trợ .mp3 hoặc .wav")
    out.parent.mkdir(parents=True, exist_ok=True)

    out.write_bytes(synthesize(text, api_key, fmt, args.voice_id))
    print(f"FILE={out}")
    print(f"DURATION_SECONDS={duration_seconds(out):.3f}")


if __name__ == "__main__":
    main()
