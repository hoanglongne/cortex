# Kế hoạch: dựng video ngay trên dashboard (2026-12-04)

**Yêu cầu (04/12):** không phải cài gì trên máy. Làm cách 1 (GitHub Actions) trước, rồi đến cách 2 (dựng trong trình duyệt).

## Cách 1: GitHub Actions dựng giúp

```
Dashboard ── tải gói .video.json + giọng thu ──▶ Supabase Storage (bucket dash-video, riêng tư)
   │  thêm dòng dash_video_jobs (trạng thái "chờ")
   └─ POST /api/video ── kiểm tra admin ──▶ GitHub: chạy workflow video.yml (job_id)
GitHub Actions: tải đầu vào → lexvid faceless → đẩy mp4/srt/ảnh bìa lên Storage → cập nhật trạng thái
Dashboard: 8 giây hỏi lại một lần; xong thì hiện nút tải
```

- **DB (migration 0006):** bảng `dash_video_jobs` và bucket `dash-video` (riêng tư, tối đa 50 MB/file). Chỉ admin đọc/ghi được, giống các bảng dash khác. Bạn dán file vào SQL Editor như mọi lần.
- **Worker:** `.github/workflows/video.yml` và `tools/video/job.py`.
  - Dùng lại 2 secret repo đã có: `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` (workflow Lexica voices đang dùng).
  - Cache model Kokoro và các gói npm/pip để những lần sau chạy nhanh.
- **Dashboard:**
  - Thêm route `/api/video`, cần 1 biến môi trường mới trên Vercel: `GITHUB_DISPATCH_TOKEN`. Đây là fine-grained token, chỉ repo cortex, quyền *Actions: Read and write*. Bạn tự tạo và tự đặt.
  - Trong ô "Để máy dựng" có: chọn file giọng, chọn khung, nút **Dựng video**, danh sách các lần dựng kèm trạng thái và link tải.
- **Giới hạn:**
  - Chỉ làm chế độ faceless. Video quay mặt (cam) thường nặng hơn 50 MB nên vẫn chạy trên máy.
  - Mỗi lần dựng tốn chừng 3–6 phút Actions (ước lượng, chưa đo).

## Cách 2: dựng trong trình duyệt

Không tốn phút Actions, không cần token. Phải chuyển phần Python sang TypeScript:

1. **Từ kịch bản ra spec:** chuyển `spec.py` và phần timeline của `faceless.py` sang TS, dùng chung với `app/lib/script.ts`. Test bằng `fixtures/scripts.json` để TS và Python ra giống nhau.
2. **Tiếng:**
   - Tách bản thu theo chỗ im lặng bằng Web Audio, thay cho `audio.split`.
   - Đọc câu tiếng Anh bằng `kokoro-js` chạy trong trình duyệt. Model khoảng 90 MB, tải từ Hugging Face một lần rồi trình duyệt giữ lại.
   - Không lọc ồn (bản Python dùng ffmpeg). Ghi rõ điều này trên UI.
3. **Hình:**
   - `@remotion/web-renderer` (4.0.545) dựng composition `Video` ngay trong tab, ra mp4.
   - Ảnh bìa dùng `renderStillOnWeb`.
   - Gói này **còn thử nghiệm**. Cần trình duyệt hỗ trợ WebCodecs (Chrome/Edge mới); máy yếu sẽ chậm.

Phần dựng hình trong trình duyệt chưa chạy thử được ở môi trường này: Hugging Face bị chặn, và không có GPU/WebCodecs đầy đủ. Mức tin: trung bình.

## Thứ tự

Cách 1: DB → worker → dashboard. Sau đó cách 2: spec TS → tiếng → hình + UI.
