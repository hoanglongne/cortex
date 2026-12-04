# Plan: bộ máy làm video (2026-12-04)

**Vì sao:** công cụ `lexvid` (#194) chỉ ra một kiểu video: chữ trên nền. Bạn cần một công cụ **dùng lâu dài, làm được nhiều kiểu**: câu chêm có cảnh, slide giải thích, giới thiệu tính năng app. Sau này thêm kiểu mới mà không phải viết lại.

**Bạn đã chọn (04/12):**
- Dựng hình bằng **Remotion** (React).
- Làm cả 3 kiểu: giới thiệu tính năng, câu chêm có cảnh, slide giải thích.

**Giữ lại từ #194:**
- Phần tiếng: lọc ồn, tách giọng thu, Kokoro đọc tiếng Anh, auto-editor.
- Cú pháp kịch bản `{tiếng Anh}`, gói dựng, Teleprompter.

**Không làm:** giọng Việt AI; tạo cảnh quay bằng AI (cần GPU); tự đăng lên mạng.

---

## 1. Ý tưởng chính

```
kịch bản dashboard ─┐
file slide (.md)  ──┼─► lexvid (Python): tiếng + thời gian ─► spec.json + mix.wav ─► Remotion: hình ─► mp4 + srt
flow Playwright  ───┘    (lọc ồn, tách, Kokoro, cắt lặng)      (danh sách cảnh)         (thư viện cảnh)
   (quay app Lexica)
```

- **Mỗi video là một `spec.json`:** danh sách cảnh, mỗi cảnh có `type` và nội dung riêng. Giờ của từng cảnh đã khớp với tiếng.
- **Thư viện cảnh** là các component React dùng lại được:
  - `card`: chữ to
  - `chat`: tin nhắn điện thoại, hiện từng dòng
  - `email`: khung thư
  - `dialog`: hai người nói, bong bóng hội thoại
  - `wrong-right`: câu sai bị gạch, câu đúng hiện ra
  - `list`: danh sách hiện từng ý
  - `title`: mở đầu
  - `phone`: khung điện thoại chạy video quay app, có chú thích chỉ vào chỗ bấm
  - `outro`: kết thúc
  - phụ đề chạy chung cho mọi cảnh
- **Thêm kiểu video mới = ghép cảnh có sẵn.** Thêm kiểu cảnh mới = một component, một mẫu dữ liệu, một ảnh mẫu trong catalog.
- **Kích thước:** 9:16 (Reels, TikTok, Shorts), 16:9 (YouTube), 1:1. Mỗi cảnh tự dàn theo kích thước.
- **Style C của dashboard:** nền kem, viền mực, màu lime/sky/pink, font Inter. Token màu lấy chung một chỗ.

## 2. Ba kiểu video đầu tiên

| Kiểu | Bạn đưa vào | Máy làm |
|---|---|---|
| **Câu chêm có cảnh** | Kịch bản dashboard, thêm dòng `KIỂU: chat` (email, hội thoại, sai-đúng, danh sách…) và giọng thu tiếng Việt, hoặc clip quay mặt | Tách giọng, Kokoro đọc tiếng Anh, dựng từng cảnh theo kiểu, phụ đề |
| **Slide giải thích** | File `.md` đơn giản: `## Slide`, gạch đầu dòng, dòng `NÓI:` (như kịch bản); giọng thu tiếng Việt, hoặc để Kokoro đọc nếu toàn tiếng Anh | Mỗi slide thành một cảnh `title`, `list` hoặc `card`; giờ khớp lời đọc |
| **Giới thiệu tính năng** | Chọn một "flow" (ví dụ: vào app → học thẻ đầu → luyện nói) cùng lời đọc | Playwright tự mở Lexica, bấm theo flow, quay màn hình (khung điện thoại) và ghi lại thời điểm từng bước. Remotion đặt video vào khung điện thoại, chú thích đúng lúc bấm, phóng to chỗ quan trọng. **App đổi giao diện thì chạy lại là có video mới** |

## 3. Cú pháp kịch bản thêm

```
[0-4s]
KIỂU: chat
NÓI: Kẹt xe mà nhắn sếp cả đoạn {I'm so sorry for the inconvenience} là hơi thừa nha.
CHỮ: ✗ I'm so sorry for the inconvenience, I'm stuck in traffic…
CHỮ: Sếp: Ok
```

- Không có `KIỂU:` thì là `card` như cũ.
- Dòng `CHỮ:` thành nội dung cảnh:
  - `✗` hoặc `✓` ở đầu dòng đánh dấu câu sai hoặc đúng;
  - `Tên: …` là người nói, dùng trong chat và hội thoại.
- Parser TS (dashboard) và Python (lexvid) cùng đọc một file mẫu, như hiện tại.

## 4. Kỹ thuật

- **Nơi đặt:** `tools/video/studio`. Đây là project Remotion, có gói npm và lockfile riêng; không nằm trong workspace pnpm, để không làm Vercel build lại các app.
- **Remotion:** ghim bản `4.0.545` (phát hành 18/11/2026). Dùng Chromium có sẵn (`--browser-executable`), không tải Chrome riêng.
  - **License:** miễn phí cho cá nhân hoặc công ty tối đa 3 người. Khi Cortex quá 3 người phải mua (~$25/người/tháng theo trang giá, cần kiểm lại lúc đó). Sẽ ghi rõ trong README.
- **lexvid (Python)** chuyển thành bộ chuẩn bị:
  - xuất `spec.json` và `mix.wav`, rồi gọi Remotion render;
  - bỏ phần vẽ Pillow sau khi Remotion chạy được cả hai chế độ (`faceless`, `cam`).
- **Spec có schema** (zod) và số phiên bản (`lexica-video/2`); spec sai thì báo lỗi rõ.
- **Playwright** (đã có trong máy) quay Lexica, chạy bản dev ở máy hoặc bản thật. Mỗi flow là một file TS ngắn, dùng selector theo chữ hoặc vai trò, để bớt gãy khi đổi CSS.
- **Test:**
  - spec mẫu cho từng kiểu cảnh → render ảnh tĩnh (still) → so khung hình chính;
  - một video ngắn chạy trọn vẹn cho mỗi kiểu video;
  - parser dùng chung file mẫu.
- **Catalog:** lệnh `catalog` render ảnh mẫu mọi kiểu cảnh vào `tools/video/catalog/`, để bạn chọn cảnh khi viết kịch bản.

## 5. Thứ tự và issue

| # | Việc | Phụ thuộc |
|---|---|---|
| A | Nền Remotion: project, token màu, font, khung 9:16/16:9/1:1, phụ đề, lệnh render, test ảnh tĩnh, README license | – |
| B | Spec v2 + lexvid xuất spec/mix và gọi Remotion (faceless, cam); bỏ Pillow | A |
| C | Thư viện cảnh câu chêm: `card`, `chat`, `email`, `dialog`, `wrong-right`, `list`, `title`, `outro`; cú pháp `KIỂU:` ở dashboard và parser | A, B |
| D | Slide giải thích: file `.md` → spec; lời đọc thu hoặc Kokoro | B, C |
| E | Giới thiệu tính năng: Playwright quay flow Lexica + cảnh `phone` (khung, chú thích, phóng to) | A, B |
| F | Catalog ảnh mẫu, hướng dẫn, tab Hướng dẫn dashboard | C, D, E |

- Issue cũ #191 (WhisperX) giữ nguyên.
- Issue cũ #192 (HyperFrames) đóng vì đã chọn Remotion.

## 6. Thế nào là xong

- Từ cùng một bộ cảnh, ra được 3 kiểu video:
  - video 1 câu chêm có cảnh chat;
  - một slide giải thích 4–5 slide;
  - một video giới thiệu tính năng quay từ app thật.
- Thêm một kiểu cảnh mới chỉ cần: 1 component, 1 mẫu dữ liệu, 1 ảnh trong catalog. README có hướng dẫn.
- Test xanh. Không đưa video, giọng hay model vào repo.

## 7. Rủi ro

- **License Remotion** khi đội lớn hơn 3 người: ghi vào Sổ quyết định khi tới lúc.
- **Quay app bằng Playwright** gãy khi đổi giao diện: chạy lại flow và sửa selector, việc nhỏ. Flow nào cần đăng nhập thì dùng tài khoản thử, **không dùng dữ liệu người thật**.
- **Render chậm hơn Pillow:** chấp nhận được, vì đổi lại có chuyển động và đủ kiểu cảnh. Sẽ đo thời gian.
- **Khối lượng lớn:** việc này là của Claude, không lấy vào 8–10 giờ marketing mỗi tuần của bạn.
