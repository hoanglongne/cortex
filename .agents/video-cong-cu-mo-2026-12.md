# Công cụ mã nguồn mở để làm video (2026-12-04)

**Bối cảnh:** giọng Việt AI nghe không ổn (xem `faceless-thu-2026-12.md`), nên **bạn tự thu tiếng Việt**. Máy lo phần còn lại: lọc ồn, cắt khoảng lặng, phụ đề, chữ trên hình, giọng Anh (Kokoro) và xuất video.
**Nguồn:** tìm ngày 04/12/2026. Phần lớn là blog và bài tổng hợp, chỉ license Remotion và HyperFrames lấy từ trang gốc. **Chưa thử tay công cụ nào ở đây**, trừ ffmpeg và script `scripts/faceless/render.py` có sẵn.

## Theo từng bước

| Bước | Công cụ | License | Ghi chú | Độ tin |
|---|---|---|---|---|
| Lọc ồn giọng thu | ffmpeg (`afftdn`/`arnndn`), DeepFilterNet | LGPL/GPL; MIT/Apache | Chạy trên CPU. Thu bằng điện thoại trong phòng kín là đủ | Trung bình (chưa thử) |
| Cắt khoảng lặng, "ờ à" | **auto-editor** | Public domain, nhưng có phần không free trong bản build: đọc kỹ trước | CLI; xuất thẳng ra mp4 hoặc sang Kdenlive/Shotcut/Resolve | Trung bình |
| Phụ đề khớp từng chữ | **WhisperX** (căn thời gian theo âm) | BSD-2 | Có sẵn kịch bản thì chỉ cần **căn** lời đã biết vào giọng thu, không cần máy tự nghe chép. Tiếng Việt: chưa thấy ai đo chất lượng căn, phải thử | Thấp–trung bình |
| Chữ trên hình, template, xuất video | **render.py** đang có (Python + ffmpeg) | Của mình | Đã chạy được. Chỉ cần thêm chế độ "dùng file giọng bạn thu" thay cho TTS | Cao |
| Nếu cần hiệu ứng đẹp hơn | **HyperFrames** (HeyGen, mở nguồn 04/2026) | Apache 2.0 | Viết HTML/CSS → MP4 (Chrome headless + ffmpeg). Hợp với web dev | Trung bình |
| | Remotion | Source-available, **không phải** open source | Miễn phí cho cá nhân hoặc công ty ≤3 người; vượt mức thì trả phí | Cao (trang gốc) |
| | Motion Canvas / Revideo | MIT | Một nguồn nói ít commit gần đây (09/2026) | Thấp |
| Dựng tay | Kdenlive, Shotcut | GPL | Thay CapCut nếu muốn hoàn toàn mã nguồn mở | Trung bình |

## Không nên dùng lúc này

- **MoneyPrinterTurbo** (MIT): nhập chủ đề, tự ra video bằng cảnh stock và giọng AI. Đây đúng kiểu video "làm theo template, lặp lại" mà YouTube đang siết, và trái giọng thành thật.
- **Model tạo cảnh bằng AI** (Wan, LTX-2, HunyuanVideo, CogVideoX): cần GPU ~8–32 GB, bản đầy đủ cần 80 GB. Máy này không có GPU. Chỉ đáng thử khi cần cảnh phụ không quay được.

## Đề xuất

Giữ `render.py` và thêm chế độ dùng giọng thu:

1. Bạn thu phần tiếng Việt của từng cảnh. Cách dễ nhất: mỗi cảnh một file, hoặc một file đọc liền, giữa các cảnh nghỉ 1 giây.
2. Máy lọc ồn và cắt khoảng lặng thừa.
3. Máy ghép với câu tiếng Anh do Kokoro đọc, giữ layout như bản thử, dựng ra mp4 và .srt.

Mỗi video bạn mất khoảng 10 phút thu, máy dựng trong khoảng 1 phút. Không thêm thư viện nặng; WhisperX chỉ thêm vào nếu phụ đề bị lệch.

## Nguồn

**Video bằng code**
- [pkgpulse: Remotion vs Motion Canvas vs Revideo 2026](https://www.pkgpulse.com/guides/remotion-vs-motion-canvas-vs-revideo-programmatic-video-2026)
- [autoae: Open Source Remotion Alternatives 2026](https://autoae.online/blog/open-source-remotion-alternatives-2026)
- [dev.to: OpenMontage, Remotion, auto-editor](https://dev.to/eliofbm/open-source-ai-video-tools-compared-openmontage-remotion-and-auto-editor-2odk)

**License**
- [Remotion: License FAQ](https://www.remotion.dev/docs/license/faq)
- [Remotion: Pricing](https://www.remotion.dev/docs/license/pricing)
- [heygen-com/hyperframes](https://github.com/heygen-com/hyperframes)

**Cắt và phụ đề**
- [auto-editor (GitHub)](https://github.com/wyattblue/auto-editor)
- [auto-editor (PyPI)](https://pypi.org/project/auto-editor)
- [WhisperX paper (arXiv 2303.00747)](https://arxiv.org/html/2303.00747v2)
- [dev.to: WhisperX 2026](https://dev.to/dibi8/whisperx-22k-stars-production-asr-setup-guide-2026-3o13)
- [VietLyrics (arXiv 2510.22295)](https://arxiv.org/html/2510.22295v2)

**Video tự động**
- [MoneyPrinterTurbo README](https://raw.githubusercontent.com/harry0703/MoneyPrinterTurbo/v1.3.11/README-en.md)

**Model tạo cảnh**
- [LTX: open-source video models guide](https://ltx.io/blog/open-source-video-generation-models-guide)
- [Thunder Compute: best open-source video models](https://www.thundercompute.com/blog/best-open-source-ai-video-generation-models)
- [dev.to: open-source AI video generators 2026](https://dev.to/jondavis/open-source-ai-video-generators-in-2026-a-developers-benchmark-stack-guide-54i3)
