# Thử HyperFrames cho chữ có chuyển động (issue #192, 04/12/2026)

Cùng giọng và timeline với `lexvid faceless`. Khác ở cách vẽ: thay vì ảnh Pillow đứng yên, dựng một trang HTML có chuyển động (thẻ chữ bật vào, phụ đề trượt lên) rồi để HyperFrames render ra MP4.

## Kết quả

Đo với video 1 "Nhắn sếp khi kẹt xe", dài 20,4 giây, trên máy Claude (CPU, không GPU):

| | Pillow (`lexvid faceless`) | HyperFrames |
|---|---|---|
| Thời gian dựng | ~6,5 giây | ~21,7 giây (**~3,3 lần**) |
| Chuyển động | Không (đổi khung ngay) | Thẻ bật vào, phụ đề hiện dần |
| Cần thêm | – | Node ≥22, `hyperframes` (Apache 2.0), Chrome, GSAP |

**Chưa gắn vào `lexvid`.** Ngưỡng đặt trước là "đẹp hơn rõ và chậm không quá 3 lần": chậm hơi quá ngưỡng, còn "đẹp hơn rõ" thì bạn xem hai video rồi quyết.

Lưu ý thêm:
- Gói `hyperframes` ra bản mới hằng ngày (hơn 700 phiên bản). Bản thử ghim `0.9.71`, phát hành 19/11/2026.
- CLI có các lệnh `publish`, `share` (tải lên máy chủ HeyGen) và `billing`. **Không dùng các lệnh đó.**
- Chạy với `DO_NOT_TRACK=1`.

## Chạy lại

```bash
npm install --ignore-scripts hyperframes@0.9.71 gsap@3.12.5
python make.py goi.video.json giong.m4a proj/
cp node_modules/gsap/dist/gsap.min.js proj/
# thêm Inter-Bold.otf và Inter-Medium.otf vào proj/
DO_NOT_TRACK=1 npx hyperframes render proj -o video.mp4 --quality standard
```
