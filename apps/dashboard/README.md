# Cortex Dashboard

Theo dõi marketing của các app Cortex (hiện có Lexica): mục tiêu, 4 con số mỗi tuần, việc
trong tuần, người phỏng vấn/dùng thử, bài đã đăng, quyết định đang chờ, ngưỡng dừng.
Kế hoạch gốc: `.agents/marketing-ideas-2026-11.md` và `.agents/tong-quan-2026-12.md`.

- **Không gửi, không đăng gì ra ngoài.** Mẫu tin nhắn chỉ để chép; bạn tự nhắn.
- Dữ liệu nằm trong Supabase (bảng `dash_*`), chỉ người trong `dash_admins` đọc/ghi được (RLS,
  có test trong `supabase/tests/dashboard_access.sql`). `dash_people` chứa tên và liên hệ người thật.
- Thêm app khác: thêm một mục vào `app/lib/products.ts`. Mọi bảng đã có cột `product`.

## Chạy trên máy

```bash
cp apps/dashboard/.env.example apps/dashboard/.env.local   # điền anon key
pnpm --filter @cortex/dashboard dev                        # http://localhost:3013
```

## Cài một lần

1. **Database:** chạy migration `0003_marketing_dashboard.sql`, `0004_dashboard_plan.sql` và `0005_dashboard_content.sql` trong `supabase/migrations/`
   (`bash supabase/migrate.sh up`, xem `supabase/README.md`; thử trên project test trước).
   Migration có sẵn việc tuần 30/11 và 5 quyết định đang mở của Lexica.
2. **Cho mình quyền admin** (Supabase SQL Editor; email phải đã có tài khoản, ví dụ từng đăng nhập Lexica hay Studio):
   ```sql
   insert into dash_admins (user_id) select id from auth.users where email = 'you@example.com';
   ```
   Đăng nhập bằng mật khẩu như Studio (xem `apps/studio/README.md`, bước 3) hoặc link qua email.
3. **Vercel:** New Project → repo này → Root Directory `apps/dashboard` (giống các app khác,
   xem `DEPLOYMENT.md`). Biến môi trường: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
4. **Domain:** Vercel → Settings → Domains → thêm `dashboard.cortexlearn.app`, rồi thêm bản ghi
   CNAME `dashboard` → `cname.vercel-dns.com` ở nơi quản lý DNS.
5. **Supabase → Authentication → URL Configuration:** thêm `https://dashboard.cortexlearn.app`
   (và `http://localhost:3013`) vào Redirect URLs.

## Số trực tiếp từ PostHog (tuỳ chọn)

Không đặt thì dashboard dùng số bạn nhập ở tab Tuần. Muốn số tự động, đặt trên Vercel
(chỉ phía server, **không** có `NEXT_PUBLIC_`):

| Biến | Lấy ở đâu |
|---|---|
| `POSTHOG_PERSONAL_API_KEY` | PostHog → Settings → Personal API keys, quyền **chỉ** `query:read` |
| `POSTHOG_PROJECT_ID` | số trong URL project PostHog |
| `POSTHOG_HOST` | `https://us.posthog.com` hoặc `https://eu.posthog.com` |
| `POSTHOG_EXCLUDE_IDS` | (tuỳ chọn) distinct_id của bạn và tester, cách nhau dấu phẩy |

Dashboard lấy: số người đã bắt đầu phiên, số người xong phiên ở ≥3 ngày khác nhau, tỉ lệ quay lại
ngày 1 và ngày 7 (lọc `app = <sản phẩm>`). Câu truy vấn ở `app/lib/posthog-queries.ts`; số được
giữ 5 phút ở server. Chỉ admin (kiểm bằng JWT Supabase) gọi được `/api/posthog`.
