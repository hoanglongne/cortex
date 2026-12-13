# Handover: video launch Lexica (cập nhật 2026-12-13)

Dán nguyên file này (hoặc nói "đọc marketing-video/HANDOVER.md") vào phiên mới để làm tiếp.

## Bối cảnh
- Chủ dự án là founder solo, nói tiếng Việt; trả lời tiếng Việt, ngắn gọn.
- Lexica = app chính trong monorepo `/Users/macos/Desktop/cortex/cortex-workspace` (PWA lexica.cortexlearn.app, chưa mở công khai, chưa có user). ICP B2C nhánh "Giao tiếp"; đối thủ ELSA, Duolingo. Ngân sách 3 triệu/tháng, marketing tối đa ~8-10h/tuần. Chi tiết: `.agents/product-marketing.md`.
- Câu chốt thương hiệu: **"Chêm một chữ, nói cả câu."** CTA = logo + câu chốt, không link.
- Giọng: founder tự thu tiếng Việt; máy chỉ đọc tiếng Anh. Không dùng giọng AI tiếng Việt.

## Ràng buộc (vẫn còn hiệu lực)
- Không đăng/gửi/xuất bản gì ra ngoài; chỉ soạn file cho founder duyệt. Không tạo tài khoản, không thu tiền.
- Không đọc `.env*`/secrets, không in API key.
- Hỏi trước khi làm việc khó hoàn tác hoặc hướng ra ngoài. Không push/merge vào main nếu chưa được bảo.
- `marketing-video/` chưa commit vào git và đừng commit trừ khi founder bảo.
- Founder hay đặt câu hỏi: đừng coi câu hỏi là mệnh lệnh, hỏi lại nếu mơ hồ.
- GitHub issue tạo trên repo `hoanglongne/cortex` bằng `gh` (không phải Plane).

## Đã xong (trong `marketing-video/`)
| File | Nội dung |
|---|---|
| `lexica-ad-30s-1080x1920.mp4`, `lexica-ad-45s-1080x1920.mp4` | Quảng cáo dọc (45s là bản chính). Nguồn: `index.html`, `scenes.json` |
| `landscape-60s/` | Bản ngang 60s (đã bị thay thế) |
| `landscape-78s/lexica-ad-90s-1920x1080.mp4` | **Bản ngang 90s, bản chính** (tên thư mục là lịch sử). Nguồn `landscape-78s/index.html` |
| `landscape-78s/kich-ban-teleprompter-90s.txt` | Kịch bản lồng tiếng chạy được trên Teleprompter của dashboard (đã lint sạch). Founder tự thu |
| `hero-loop/lexica-hero-loop-12s-1920x1080.mp4` | Hero loop 12s, không tiếng, lặp liền. Founder CHƯA xem/duyệt |
| `assets/`, `brand.md` | Font, logo, ảnh chụp app, quy ước thương hiệu |

## Còn lại (GitHub issues trên hoanglongne/cortex)
1. **#317** 3 bản hook dọc 10-20s ("Biết hết chữ mà không ra câu" / "Chêm một chữ, nói cả câu" / "Bạn mình sai từ này hoài"). Nên làm tiếp: dựng lại từ thân video 45s dọc; có thể cần quay lại 1 cảnh mới.
2. **#320** Series mẹo ngắn 20-30s: dựng khuôn mẫu + 5 clip đầu; cần founder duyệt 5 cụm tiếng Anh.
3. **#318** Founder nói trực tiếp "Vì sao mình làm Lexica": founder thu hình; mình viết dàn ý + phụ đề.
4. **#319** Quay màn hình thật: founder quay app; mình cắt/dựng/đặt chữ.
5. **#316** Hero loop: xong bản nháp, chờ founder phản hồi.
- Chờ founder thu giọng bản 90s để đo từng đoạn rồi chỉnh thời lượng cảnh cho khớp.

## Cách dựng video (code-first, tất định)
- Mỗi video là 1 `index.html` 1920x1080 (hoặc 1080x1920) với `window.seek(t)` thuần, tự viết easing cubic-bezier. Không phụ thuộc đồng hồ thực.
- `render.mjs` dùng Playwright (Google Chrome, `channel:'chrome'`) từ `apps/lexica/node_modules/@playwright/test`. Chạy: `node render.mjs stills 3.0 5.5` (ảnh tĩnh ra `build/stills/tX.png`) hoặc `node render.mjs all <đầu> <cuối>` (khung PNG ra `build/frames/%05d.png`, chỉ số = i+1). Chia 4-6 tiến trình song song theo dải khung.
- Ghép: `ffmpeg -framerate 60 -i build/frames/%05d.png -c:v libx264 -pix_fmt yuv420p -crf 16 -movflags +faststart out.mp4`.
- Giao diện: nền #101012, xanh chanh #C6F432, viền đen + bóng cứng, font Bricolage Grotesque / JetBrains Mono (trong `assets/`).
- Bố cục ngang: tiêu đề trái (left 110, rộng 820, 112px, `|` = xuống dòng cứng), thẻ minh họa phải (left 980, rộng 830). Tránh chữ mồ côi một từ cuối dòng.

## Bẫy đã gặp
- `render.mjs` đôi khi không thoát sau khi ghi đủ khung: kiểm `ls build/frames | wc -l` rồi `pkill` đúng tiến trình `node render.mjs all` (chỉ cái mình chạy) và ghép bằng ffmpeg.
- macOS `sed -i` cần `-i.bak`. `ffmpeg vstack` cần `inputs=N`.
- Frame render cũ còn lại trong `build/frames`: xoá trước khi render lại, hoặc chỉ render lại dải khung đã đổi.
- Nhiều cảnh trong video 90s là **minh họa tự vẽ** (chấm phát âm, Bắt gặp, Thách đấu, bạn bè, thanh ghi nhớ), không phải ảnh chụp app thật. Nói rõ điều này khi báo cáo.
