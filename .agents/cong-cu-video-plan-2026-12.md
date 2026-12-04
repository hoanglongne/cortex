# Plan: công cụ làm video (2026-12-04)

**Mục tiêu:** từ kịch bản trong dashboard và file giọng bạn thu, **một lệnh** ra video dọc 9:16 (mp4) kèm phụ đề (.srt). Có 2 chế độ:
- **Faceless:** bạn thu tiếng Việt; câu tiếng Anh do máy đọc bằng Kokoro, cùng giọng với app Lexica; chữ hiện trên nền.
- **Quay mặt:** bạn quay cả kịch bản bằng điện thoại; máy lọc ồn, cắt khoảng lặng, gắn phụ đề và chữ trên hình.

**Không làm:** giọng Việt AI (đã thử, dở); tạo cảnh bằng AI (cần GPU); tự đăng lên mạng; tool chạy trên web.
**Bạn đã duyệt:** ffmpeg, DeepFilterNet, auto-editor, WhisperX, HyperFrames, Kdenlive/Shotcut (`video-cong-cu-mo-2026-12.md`).
**Remotion không dùng:** HyperFrames làm được việc tương tự, có giấy phép mở hơn.

---

## 1. Bạn dùng thế nào

1. **Viết kịch bản trong dashboard.** Cú pháp như hiện tại, thêm một quy ước: câu tiếng Anh đặt trong ngoặc nhọn.
   ```
   [4-12s]
   NÓI: Người ta nhắn gọn vầy thôi: {Running late, be there in 15.}
   CHỮ: Running late, be there in 15.
   ```
   Teleprompter và file .srt tự bỏ dấu ngoặc.
2. **Bấm "Tải gói dựng"** để tải file `<tên>.video.json` (kịch bản đã tách cảnh và đoạn).
3. **Thu hoặc quay:**
   - **Faceless:** mở Teleprompter ở chế độ **"Thu tiếng Việt"**. Màn hình chỉ hiện các đoạn tiếng Việt, mỗi đoạn một dòng; câu Anh hiện mờ để bạn biết mạch. Đọc lần lượt, **nghỉ khoảng 1 giây giữa các đoạn**. Thu bằng app ghi âm của điện thoại.
   - **Quay mặt:** Teleprompter như thường, quay cả kịch bản, nghỉ khoảng 1 giây giữa các cảnh.
4. **Chạy lệnh**, trên máy bạn hoặc gửi file cho Claude trong một phiên:
   ```
   python tools/video/lexvid.py faceless goi.video.json giong.m4a
   python tools/video/lexvid.py cam goi.video.json clip.mp4
   ```
   Lệnh ra `out/<tên>.mp4` và `out/<tên>.srt`. Chế độ quay mặt ra thêm `out/<tên>.kdenlive` để chỉnh tay nếu cần.
5. Xem lại, chỉnh nếu cần, rồi tự đăng. Ghi số liệu vào dashboard như cũ.

---

## 2. Các khối và công cụ

```
dashboard (kịch bản + {tiếng Anh}) ──► goi.video.json
                                            │
giong.m4a ─► lọc ồn ─► tách đoạn ─► gọn khoảng lặng ─┐
                       (ffmpeg / DeepFilterNet)       ├─► ghép thời gian ─► khung hình ─► mp4 + srt
câu tiếng Anh ─► Kokoro ─────────────────────────────┘    (timeline)     (Pillow / HyperFrames)

clip.mp4 ─► lọc ồn ─► auto-editor (cắt lặng) ─► thời gian cảnh (tách theo khoảng nghỉ │ WhisperX)
                                     └─► .kdenlive          ─► chữ trên hình + phụ đề (ffmpeg overlay) ─► mp4 + srt
```

| Khối | Việc | Công cụ | Ghi chú |
|---|---|---|---|
| `script` | Đọc kịch bản, tách cảnh, đoạn Việt và Anh | Python, cùng luật với `lib/script.ts` | Một file mẫu dùng chung cho test TS và test Python, để hai bên không lệch nhau |
| `audio` | Lọc ồn, chuẩn âm lượng, tách đoạn, thu gọn khoảng lặng | ffmpeg (`highpass`, `afftdn`, `loudnorm`); DeepFilterNet nếu bật `--denoise deep` | Tách đoạn: biết trước có N đoạn thì lấy **N−1 khoảng lặng dài nhất**. Không cần máy nghe chép |
| `voices` | Đọc câu tiếng Anh | Kokoro (giọng `af_heart`), có cache | Model tải 1 lần bằng `lexvid setup` |
| `timeline` | Xếp đoạn, tính giờ từng đoạn | Python | Faceless biết giờ chính xác, nên phụ đề khớp tuyệt đối |
| `frames` | Vẽ khung (nhãn, thẻ chữ, phụ đề, nhãn "giọng AI" khi có) | Pillow, mặc định; HyperFrames nếu thử đẹp hơn | Style C giống dashboard |
| `cam` | Cắt lặng, chèn chữ trên hình và phụ đề, cắt khung 9:16 | auto-editor, ffmpeg overlay | Xuất thêm project Kdenlive/Shotcut |
| `align` | Căn phụ đề khớp từng chữ | WhisperX, tuỳ chọn | Cần HuggingFace: chạy ở môi trường "cortex" hoặc máy bạn. Mặc định: chia theo khoảng nghỉ giữa cảnh và số chữ |
| `encode` | Xuất mp4 H.264 1080×1920 30fps, AAC, .srt | ffmpeg | |

**Nơi đặt code:** `tools/video/`, thay cho `scripts/faceless/` (đã xoá). Có `README.md` theo kiểu `tools/voice-v0`.

---

## 3. Thứ tự và issue

| # | Việc | Phụ thuộc | Ước lượng |
|---|---|---|---|
| 1 | Cú pháp `{tiếng Anh}`: parser TS, teleprompter và .srt bỏ ngoặc, mẫu kịch bản, 6 kịch bản đã nạp, file mẫu dùng chung | – | nhỏ |
| 2 | Dashboard: nút "Tải gói dựng" và Teleprompter chế độ "Thu tiếng Việt" | 1 | nhỏ |
| 3 | Khung CLI `tools/video`: `setup`, `check`, parser Python, chuyển renderer sang, test | 1 | vừa |
| 4 | Xử lý giọng thu: lọc ồn, tách N đoạn, gọn khoảng lặng | 3 | vừa |
| 5 | Chế độ faceless trọn vẹn | 3, 4 | vừa |
| 6 | Chế độ quay mặt: auto-editor, thời gian cảnh, chữ trên hình, phụ đề, 9:16, Kdenlive | 3, 4 | lớn |
| 7 | Căn phụ đề bằng WhisperX (tuỳ chọn) | 6 | vừa, **không test được trong phiên này** (HuggingFace bị chặn) |
| 8 | Thử HyperFrames cho chữ có chuyển động; giữ nếu đẹp hơn và không chậm quá 3 lần | 5 | vừa, có thể bỏ |
| 9 | Hướng dẫn dùng, cập nhật `he-thong-noi-dung` và tab Hướng dẫn trong dashboard | 5, 6 | nhỏ |

---

## 4. Thế nào là xong

- Faceless: từ một file giọng thu (test dùng giọng tổng hợp có thêm tiếng ồn và khoảng nghỉ thay cho giọng thật), lệnh `faceless` ra mp4 đúng số cảnh và đoạn, đúng thứ tự; phụ đề .srt khớp giờ.
- Quay mặt: từ một clip thử, lệnh `cam` ra mp4 9:16 đã cắt bớt khoảng lặng, có chữ trên hình đúng cảnh, có .srt và .kdenlive.
- Khi số đoạn thu được không khớp kịch bản, báo lỗi dễ hiểu (ví dụ "thu được 5 đoạn, kịch bản cần 6; đoạn 3 có thể bị dính, nghỉ lâu hơn chút"). Không im lặng ra video sai.
- Test: vitest (dashboard) và unittest (Python) chạy xanh, cùng một file mẫu.
- Không đẩy video, giọng thu hay model vào repo.

## 5. Rủi ro và điều chưa biết

- **Tách đoạn theo khoảng lặng** hỏng khi bạn nghỉ giữa câu lâu hơn nghỉ giữa đoạn. Cách giảm: lấy khoảng lặng dài nhất, báo lỗi rõ, và cho phép sửa tay bằng `--cuts 3.2,7.9,...`. Độ tin: trung bình.
- **WhisperX với tiếng Việt:** chưa thấy ai đo, phải thử. Vì vậy chỉ là tuỳ chọn.
- **auto-editor:** giấy phép có phần không free trong bản build; chỉ dùng qua `pip`, không đóng gói lại.
- **DeepFilterNet:** chưa thử; nếu cài khó thì dùng ffmpeg `afftdn` là đủ.
- **Thời gian:** việc này nằm ngoài 8–10 giờ marketing mỗi tuần (là việc của Claude). Phần của bạn chỉ là thu giọng và xem lại.
