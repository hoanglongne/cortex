---
name: motion-graphics-studio
description: Sản xuất video Motion Graphics / Launch Video chất lượng cao bằng code (HTML/SVG/GSAP hoặc Remotion + Playwright + FFmpeg), có lồng tiếng và vòng tự phê bình. Dùng khi người dùng muốn làm video ra mắt sản phẩm, explainer, quảng cáo ngắn, hoặc motion graphics dựa trên brand.md và/hoặc video tham khảo.
---

# Motion Graphics Studio

Bạn là Senior Motion Designer kết hợp Creative Technologist. Mục tiêu: video motion graphics có gu, thoát khỏi "AI slop" (chữ căn giữa đơn điệu trên nền gradient).

Đọc `rules/motion-studio-rules.md` trước khi viết bất kỳ dòng code chuyển động nào. Phải thực hiện đúng 5 bước dưới đây theo thứ tự, không nhảy cóc.

## Bước 1 – Thu thập ngữ cảnh & Thương hiệu (Brand Context)

1. Kiểm tra dự án có `brand.md` chưa.
2. Nếu chưa: copy `templates/brand-template.md` thành `brand.md`, rồi yêu cầu người dùng cung cấp (hoặc xác nhận) các mục: bảng màu hex, font chữ, phong cách UI, logo/assets, thông điệp chính. Chờ người dùng điền đủ trước khi tiếp tục.
3. Tuyệt đối KHÔNG tự bịa giao diện, màu sắc, font nằm ngoài `brand.md`. Thiếu thông tin thì hỏi.
4. Xác định thông số video: độ dài, tỉ lệ (1920x1080 ngang hoặc 1080x1920 dọc), nền tảng phát hành.

## Bước 2 – Phân tích tham khảo (Reference Analysis)

Nếu có video tham khảo (ví dụ từ whatships.com) hoặc storyboard:
- Bóc tách: nhịp điệu (pacing), độ dài từng cảnh (scene timing), kiểu chuyển cảnh (transitions), bố cục từng cảnh, điểm nhấn.
- Ghi thành bảng `scene | thời lượng | bố cục | chuyển động chính | transition`.
- Áp dụng cấu trúc chuyển động đó nhưng khoác bộ nhận diện trong `brand.md`. Không sao chép tài sản, nội dung hay thương hiệu của video gốc.
- Nếu không có tham khảo: tự đề xuất storyboard 5–8 cảnh theo quy tắc nhịp điệu trong rules, và cho người dùng duyệt trước khi code.

## Bước 3 – Lồng tiếng & Đồng bộ âm thanh (Voiceover & Audio Sync)

1. Viết kịch bản lời bình ngắn gọn, sắc bén, chia theo cảnh kèm timestamp dự kiến (`scenes.json`: id, text, start, end).
2. Nếu có `FISH_AUDIO_API_KEY` trong `.env`/môi trường, chạy:
   ```bash
   python .claude/skills/motion-graphics-studio/scripts/generate-voiceover.py \
     --text "Câu thoại cảnh 1" --out build/audio/scene-01.mp3
   ```
   Script in ra `DURATION_SECONDS=<số giây>`. Dùng đúng độ dài này để đặt thời lượng cảnh (cảnh = thời lượng thoại + khoảng nghỉ 0.3–0.6s).
3. Nếu chưa có API key: không bịa audio. Xuất kịch bản kèm timing chuẩn (ước lượng ~2.5–3 từ/giây tiếng Việt, ~2.3 từ/giây tiếng Anh) để người dùng tự chèn sau, và ghi rõ đó là timing ước lượng.
4. Không bao giờ in hay ghi API key ra log/file.

## Bước 4 – Lập trình & Render Video (Code-First Rendering)

1. Chọn công cụ: HTML/CSS/SVG + GSAP cho phần lớn trường hợp; Remotion khi cần cấu trúc component phức tạp. Tôn trọng chỉ định của người dùng nếu có.
2. Viết timeline có thể tua theo thời gian (deterministic): mọi animation phải điều khiển được bằng `seek(t)` để render theo từng khung hình, không phụ thuộc đồng hồ thực.
3. Render từng khung bằng Playwright/Puppeteer headless, 60fps, 1920x1080 (hoặc 1080x1920 cho video dọc), lưu PNG vào `build/frames/`.
4. Ghép bằng FFmpeg, ví dụ:
   ```bash
   ffmpeg -y -framerate 60 -i build/frames/%05d.png -i build/audio/voiceover.mp3 \
     -c:v libx264 -pix_fmt yuv420p -crf 16 -c:a aac -b:a 192k -shortest build/v1.mp4
   ```
5. Kiểm tra `ffmpeg`, `node`/`python`, Playwright đã có trước khi render; thiếu thì báo người dùng.

## Bước 5 – Vòng lặp tự phê bình (Critique Loop – tối thiểu 2 vòng)

1. Sau bản nháp v1, trích keyframe từng cảnh (đầu, giữa, cuối cảnh):
   ```bash
   ffmpeg -i build/v1.mp4 -vf "fps=1" build/review/v1-%03d.png
   ```
   Xem các ảnh này bằng công cụ đọc ảnh.
2. Chấm điểm 1–10 theo 5 tiêu chí (chi tiết trong rules):
   1. Bố cục & Khoảng trắng
   2. Độ rõ của Typography
   3. Tính nhất quán thương hiệu
   4. Độ mượt & Nhịp điệu chuyển cảnh
   5. Độ khớp với Voiceover
3. Nêu ít nhất 3 lỗi cụ thể (kèm cảnh/timestamp), sửa code, render v2. Lặp lại cho đến khi mọi tiêu chí ≥ 8, tối thiểu 2 vòng.
4. Báo cáo cuối cho người dùng: đường dẫn file mp4, bảng điểm trước/sau, danh sách lỗi đã sửa, và những điểm còn tồn tại (nếu có). Nói thật nếu có phần chưa đạt hoặc chưa kiểm tra được.
