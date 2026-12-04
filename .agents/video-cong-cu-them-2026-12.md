# Công cụ mở/miễn phí có thể thêm vào bộ máy video (2026-12-04)

**Bối cảnh:** bộ máy hiện có (PR #184, epic #201): bạn thu giọng Việt → Kokoro đọc câu Anh → Remotion vẽ cảnh → mp4 + srt; slide `.md`; quay app bằng Playwright.
**Câu hỏi:** còn công cụ free / mã nguồn mở nào giúp làm video nhanh hơn hoặc hay hơn?
**Cách tìm:** tìm web ngày 04/12/2026. Mình chưa chạy thử công cụ nào dưới đây. Giấy phép ghi theo trang nguồn; chỗ nào nguồn lệch nhau thì có ghi rõ.

## Xếp theo lợi ích / công sức

| # | Việc | Công cụ | Cần GPU? | Giấy phép (nguồn, ngày đọc 04/12) | Lợi ích | Độ tin |
|---|---|---|---|---|---|---|
| 1 | **Phụ đề sáng từng chữ** kiểu TikTok | `@remotion/captions` (`createTikTokStyleCaptions`), có sẵn trong Remotion ≥ 4.0.216 | Không | Như Remotion (đã dùng) | Phụ đề động giữ mắt người xem; faceless đã biết giờ từng đoạn nên làm được ngay | Cao (tài liệu chính thức) |
| 2 | **Tiếng "pop", "click"** khi mỗi ý hiện ra | Kenney *Interface Sounds* (100 file), *UI Audio* (50 file) | Không | CC0 (trang kenney.nl) | Video bớt khô, tự động theo `beats` | Cao về giấy phép; chưa nghe thử |
| 3 | **Ảnh bìa (thumbnail)** cho từng video | Remotion `renderStill` (đã có) | Không | – | Thêm một khung "bìa", khỏi phải làm tay trong Canva | Cao |
| 4 | **Hình người minh hoạ** cho cảnh hội thoại và cảnh `hình` | Open Peeps (SVG, ghép bộ phận được; DiceBear có kiểu `open-peeps` để sinh tự động) | Không | CC0, dùng thương mại được (openpeeps.com) | Có nhân vật vẽ tay thay cho vòng tròn chữ cái | Cao về giấy phép |
| 5 | **Nhạc nền tự tạo** | ACE-Step 1.5 (ra 28/01/2026) | Có (tác giả nói <10 giây/bài trên RTX 3090) | Nguồn ghi MIT / v1 ghi Apache 2.0; model card nói dùng thương mại được. **Chưa đọc file LICENSE gốc** | Nhạc riêng, khỏi lo bản quyền | Trung bình |
| 6 | **Nghe tiếng Việt, ra giờ từng chữ** (thay WhisperX ở #191) | PhoASR-whisper-small (Qualcomm AI Research, 03/2026) có `return_timestamps="word"`; PhoWhisper (VinAI, 2024) | Không bắt buộc (bản small chạy CPU được, chậm) | **Chưa rõ**, phải đọc model card | Phụ đề chữ-chạy cho video quay mặt; phát hiện bạn nói lệch kịch bản. Model card cảnh báo giọng miền Trung có thể kém | Trung bình-thấp |
| 7 | **Lọc ồn mạnh hơn** | ClearerVoice-Studio (Alibaba/ModelScope) | Nên có | Bản sao Gitee ghi Apache-2.0; **chưa xác nhận ở repo gốc** | Chỉ cần khi thu ở chỗ ồn; ffmpeg + DeepFilterNet có thể đã đủ | Thấp |

## Không khuyên lúc này

- **Tạo video bằng AI** (Wan, LTX-Video…), **tạo ảnh** (FLUX…): cần GPU mạnh, hình khó ra style C, dễ lộ "AI". Ngoài phạm vi đã chốt.
- **unDraw:** miễn phí dùng thương mại, nhưng giấy phép cấm "tạo tích hợp" và nhúng tự động, nên không đưa vào công cụ. Lấy tay từng hình thì được.
- **Giọng Việt AI:** bạn đã thử và bỏ (04/12).

## Đề xuất

- Làm ngay 1 + 2 + 3: không cần GPU, không cần tài khoản, giấy phép rõ, mỗi việc nhỏ.
- 4 làm khi bắt đầu dùng cảnh hội thoại nhiều.
- 5 và 6 để sau, làm ở môi trường có GPU hoặc mở được HuggingFace (môi trường "cortex"). Trước khi dùng phải đọc giấy phép gốc.

## Nguồn

- Remotion captions: https://remotion.dev/docs/captions/create-tiktok-style-captions, https://www.remotion.dev/elements/captions/word-highlight-captions/
- Kenney: https://kenney.nl/assets/interface-sounds, https://kenney.nl/assets/ui-audio
- Open Peeps: https://openpeeps.com, https://dicebear.com/styles/open-peeps; unDraw: https://undraw.co/license
- ACE-Step 1.5: https://github.com/ACE-Step/ACE-Step-1.5, https://arxiv.org/abs/2602.00744, https://huggingface.co/ACE-Step/ACE-Step-v1-3.5B
- PhoASR: https://arxiv.org/abs/2603.14779, https://huggingface.co/Qualcomm-AI-Research/PhoASR-whisper-small; PhoWhisper: https://arxiv.org/pdf/2406.02555
- ClearerVoice-Studio: https://github.com/modelscope/ClearerVoice-Studio
