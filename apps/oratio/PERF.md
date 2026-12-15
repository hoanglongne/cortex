# Đo hiệu năng Oratio (issue #224)

Đo ngày 15/12/2026, bản build production (`next build` rồi `next start`), Chromium giả lập điện thoại (390 px), **CPU chậm 4 lần**, mạng **4G chậm** (1,6 Mbps, trễ 150 ms).

## Số đo
| Màn | Chỉ số | Không giới hạn | Máy yếu (CPU x4, 4G chậm) |
|---|---|---|---|
| Mở app, chưa đăng nhập | FCP | 88 ms | 740 ms |
| | LCP | 216 ms | **2.516 ms** |
| | Tổng thời gian chặn (TBT) | 0 | 115 ms (1 tác vụ dài) |
| | JS tải về (nén) / giải nén | 224 KB / 754 KB, 12 file | cùng |
| Đã đăng nhập, mở Hôm nay | Tác vụ dài lúc tải | | 175 ms và 131 ms |
| Đã đăng nhập, chuyển 5 tab (Luyện, Chấm, Lịch sử, Tiến bộ, Tôi) | Tác vụ dài | | **không có** |

Thư viện gọi LiveKit (482 KB) nằm trong chunk riêng, chỉ nạp khi vào màn gọi, không có trong JS lúc mở app.

## Giới hạn của số đo
- Máy chủ Supabase là **giả** (`scripts/perf/mock-supabase.cjs`, trả danh sách rỗng), nên màn Lịch sử, Tiến bộ và Chấm chưa có dữ liệu thật. Với người dùng nhiều dữ liệu, các màn này nặng hơn số trên.
- Chưa đo **màn gọi** (LiveKit, sóng âm) và **luyện một mình có ghi âm**: cần micro, LiveKit và dữ liệu thật.
- Chưa có số "trước" cho các sửa đã làm (#224: giảm render đồng hồ, thanh sóng 24 khung/giây, nạp màn Tiến bộ bằng một lần gọi), vì chưa ai đo trước khi sửa.
- Máy thật yếu có thể chậm hơn giả lập CPU x4; cần thử trên một điện thoại tầm thấp.

## Cách đo lại
```
cd apps/oratio
node scripts/perf/mock-supabase.cjs &                         # cổng 54321
NEXT_PUBLIC_SUPABASE_URL=http://localhost:54321 NEXT_PUBLIC_SUPABASE_ANON_KEY=anon SUPABASE_SERVICE_ROLE_KEY=svc npx next build
npx next start -p 3120 &
node scripts/perf/startup.cjs      # chưa đăng nhập
node scripts/perf/signed-in.cjs    # giả phiên đăng nhập, mở từng tab
```
Cần `playwright` (đã có sẵn trong môi trường của dự án).
