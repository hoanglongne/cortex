# Thử bản faceless cho 3 kịch bản (2026-12-03, cập nhật 04/12)

**04/12:** bạn nghe bản 1, thấy giọng Việt (vivos) "siêu không tự nhiên". Đã dựng lại bằng giọng **vais1000** (Piper, chất lượng trung bình, 22 kHz, 1 giọng nữ, giấy phép CC BY 4.0, dùng thương mại được nếu ghi nguồn). Lấy từ bản sao trên GitHub của sherpa-onnx, vì HuggingFace bị chặn trong phiên này. Bạn không muốn dùng key Gemini, nên chưa thử Gemini TTS. Giọng 25hours cũng có bản nghe mẫu, nhưng giấy phép không rõ, nên không dùng để đăng.

Giới hạn còn lại: cả hai giọng đều dùng espeak-ng để đọc dấu tiếng Việt, nên thanh điệu vẫn có thể lệch. Các model tốt hơn (VieNeu-TTS, viXTTS, F5-TTS tiếng Việt) chỉ có trên HuggingFace; dùng được trong môi trường "cortex" của bạn, vì môi trường đó có mở HuggingFace.

**Trạng thái:** đã dựng 3 video thử. **Chưa đăng ở đâu, chưa trả tiền, chưa tạo tài khoản.** Chờ bạn nghe và duyệt.
**Bối cảnh:** đề xuất 2 trong `video-ai-2026-12.md`.

## Đã làm

- 3 video dọc 1080×1920, gồm chữ trên nền kem, phụ đề lời đang đọc và nhãn "Giọng đọc AI":
  - Video 1: Nhắn sếp khi kẹt xe, 25 giây.
  - Video 3: Push back có hai nghĩa, 20 giây.
  - Video 6: Look forward to + V-ing, 28 giây.
- Giọng đọc:
  - Câu tiếng Anh: Kokoro, cùng họ model với giọng trong app Lexica.
  - Câu tiếng Việt: Piper, giọng `vi-vivos-x-low`, chất lượng thấp nhất (16 kHz).
- Chạy hoàn toàn trong máy, 0 đồng, không gửi kịch bản ra dịch vụ ngoài.
- Cách dựng lại nằm ở cuối file này.

**Mình chưa nghe được tiếng** (môi trường không có loa, cũng không có công cụ nhận dạng giọng nói). Vì vậy hiện **chưa biết** giọng Việt nghe thật hay giả. Phải chờ bạn nghe.

## Khác với kịch bản gốc

- Vài chữ tiếng Anh nằm giữa câu tiếng Việt đã đổi sang tiếng Việt, vì giọng Việt đọc chữ Anh sai:
  - team → nhóm, đồng nghiệp;
  - plan → kế hoạch;
  - email → thư công việc;
  - file → tài liệu.
- Mỗi câu chuyển qua lại giữa hai giọng (một giọng Việt, một giọng Anh). Đây là điểm dễ nghe giả nhất.

## ⚠️ Giấy phép giọng Việt

**Bản 2 (vais1000):** CC BY 4.0. Nếu đăng, ghi nguồn trong caption, ví dụ: "Giọng đọc AI: Piper vi_VN-vais1000 (VAIS-1000, CC BY 4.0)".

**Bản 1 (vivos), bỏ:**

Giọng `vi-vivos` được huấn luyện trên bộ dữ liệu VIVOS có giấy phép **CC BY-NC-SA 4.0 (phi thương mại)**. Video quảng bá Lexica là dùng cho mục đích thương mại. Do đó bản này **chỉ dùng để nghe thử xem kiểu video này có ổn không**. Độ tin: trung bình (chưa hỏi luật sư; mình đọc theo model card).

Nếu muốn đăng thật:
- FPT.AI hoặc Vbee (cần bạn tự tạo tài khoản; có gói miễn phí, đọc điều khoản dùng thương mại trước).
- Hoặc **bạn tự thu phần tiếng Việt**, máy chỉ đọc câu tiếng Anh. Kokoro có giấy phép Apache 2.0, dùng thương mại được.

## Cách thử (nếu bạn duyệt)

1. Nghe 3 video và 6 giọng mẫu. Nếu tự nghe thấy giả hoặc ngại thì **dừng**, không đăng. Đó cũng là một kết quả.
2. Nếu ổn: đổi giọng Việt sang bản được dùng thương mại (xem trên), dựng lại.
3. Đăng xen kẽ với bản bạn quay mặt **cùng chủ đề, cùng kênh**, cách nhau vài ngày.
4. Sau 7 ngày, ghi số vào dashboard (Nội dung → Số liệu): % xem hết, comment, bấm link.
5. Ba cặp video là quá ít để kết luận. Kết quả chỉ ghi Learnings với trạng thái "watch".

## Caption nháp

Có ghi rõ giọng AI, đúng giọng thành thật:

- Mỗi caption thêm dòng nguồn giọng (xem phần giấy phép).
- **Video 1:** Nhắn sếp khi kẹt xe, gọn mà vẫn lịch sự. (giọng đọc AI)
- **Video 3:** Một cụm, hai nghĩa ngược nhau. (giọng đọc AI)
- **Video 6:** Lỗi email gặp hoài: look forward to. (giọng đọc AI)

## Dựng lại

Bản thử này dùng `scripts/faceless/` (đã xoá ngày 04/12; thay bằng `tools/video`, xem `tools/video/README.md`). File video và model không đưa vào repo.

```
python3 -m venv venv && ./venv/bin/pip install piper-tts kokoro-onnx soundfile pillow numpy
# model Việt (bản 2): github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/vits-piper-vi_VN-vais1000-medium.tar.bz2
# (bản 1, bỏ): github.com/rhasspy/piper/releases/download/v0.0.2/voice-vi-vivos-x-low.tar.gz
#        github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/{kokoro-v1.0.int8.onnx,voices-v1.0.bin}
./venv/bin/python scripts/faceless/render.py --vi vi_VN-vais1000-medium.onnx --kokoro kokoro-v1.0.int8.onnx --voices voices-v1.0.bin --out out --speaker 0
```

- `--speaker`: chỉ dùng cho model nhiều giọng (vivos có 0–64; vais1000 chỉ có 1 giọng).
- `--vi-pace 1.1`: đọc tiếng Việt chậm hơn.
- `--en-voice`: đổi giọng Anh (mặc định `af_heart`).

Thời gian: khoảng 40 giây cho cả 3 video trên máy này.
