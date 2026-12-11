# Báo cáo audit repo cortex (khảo sát, chưa sửa code)

Ngày: 2026-12-11. Theo skill `jev-triage-qa-pipeline`, bước 1 (khảo sát).
**Phạm vi:** đọc code và grep, không chạy Jev, không chạy ứng dụng, không khai thác thử lỗi nào. Mọi mục dưới đây là nhận định từ việc đọc code, cần kiểm lại trước khi sửa.

## 1. Bức tranh repo
- Monorepo pnpm + turbo, ~1.800 file (684 ts, 405 tsx, 83 sql). Apps: lexica, oratio, synapse, teach, studio, dashboard, landing (Next.js), cortex-core-api (NestJS). Packages: classroom-*, events, ui, brand...
- CI (`.github/workflows/ci.yml`): lint + check-types + test + build theo `--affected`, job SQL tests (`supabase/tests/run.sh`), có `preview.yml`, `video.yml`, `lexica-voices.yml`.
- Test: lexica ~115 file, cortex-core-api 34, oratio 26, teach 18, dashboard/studio vài file mỗi app. **synapse chỉ 4, landing không thấy test**.
- Supabase: 6 migration gốc (`supabase/migrations`) cộng SQL nằm rải ở `apps/*/supabase`, `packages/classroom*/sql`.

## 2. Vùng nhạy cảm đã đọc
| Vùng | Nhận xét |
|---|---|
| Cron Oratio (`/api/cron/*`) | Tốt: kiểm `CRON_SECRET` bằng `timingSafeEqual`; không có secret thì từ chối. |
| LiveKit token (oratio) | Tốt: kiểm đăng nhập và quyền vào phòng (401/403). |
| Dashboard `/api/video`, `/api/posthog` | Tốt: yêu cầu token + RPC `is_dash_admin()`. |
| core-api: actions, sync, linguistics, studio | Có `SupabaseAuthGuard`; `assertSameUser` chống đọc dữ liệu người khác. |
| Dial `/api/dial/article` (lexica) | Tốt: allowlist site, kiểm lại sau redirect, giới hạn kích thước, timeout, rate limit, CORS theo origin. |
| `dangerouslySetInnerHTML` | Chỉ 4 chỗ: script theme tĩnh và `exampleHtml` (có `esc()` trước khi chèn `<mark>`). Chưa thấy lỗi XSS. |
| SQL | RLS bật cho bảng mới; hàm `security definer` đều có `set search_path` và `revoke ... from public, anon`. |
| Secret | Không thấy key/token hardcode trong code; chỉ có file `.env*.example`. Workflow dùng `secrets.*`. |

## 3. Phát hiện (xếp theo mức độ, chưa xác nhận bằng chạy thật)

### Cao
**H1. Các endpoint Synapse không có xác thực, đi tới LLM.**
- `apps/cortex-core-api/src/modules/synapse/synapse.controller.ts`: `POST /synapse/scenario|story-arc|review|report` không có `@UseGuards`. Các route Next proxy ở `apps/synapse/src/app/api/{scenario,story-arc,review,report}/route.ts` chuyển thẳng body (không kiểm đăng nhập, không giới hạn) sang core-api.
- Hệ quả có thể: ai biết URL cũng gọi được LLM bằng tiền của dự án (chi phí, lạm dụng). Cần xác nhận: core-api có throttle ở lớp khác không (chưa thấy `Throttler` trong `app.module.ts`/`app.setup.ts`).
- Gợi ý: guard hoặc rate limit theo IP/phiên, giới hạn kích thước body và độ dài `sessionHistory`.

### Trung bình
**M1. Endpoint Lexica AI công khai (`/v1/lexica/reading|sentence|transcribe|tts`).** Có giới hạn theo IP/ngày (theo comment), nhưng `who(req)` dựa vào IP: cần kiểm `trust proxy`/`X-Forwarded-For` có bị giả mạo được không, và bộ đếm giới hạn lưu ở đâu (bộ nhớ từng instance hay Redis). `transcribe` nhận dữ liệu âm thanh: kiểm giới hạn kích thước.
**M2. Rate limit của `/api/dial/article` dựa trên `x-forwarded-for` lấy phần tử đầu** (client có thể tự đặt) và nhiều khả năng lưu trong bộ nhớ từng instance, nên dễ bị vượt trên serverless. Rủi ro thấp vì đã có allowlist.
**M3. `GITHUB_VIDEO_REPO` mặc định `hoanglongne/cortex`, token `GITHUB_DISPATCH_TOKEN`** chỉ cần quyền Actions; nên ghi rõ dùng fine-grained token, phạm vi một repo. Đường vào đã có kiểm admin, nên chỉ là khuyến nghị vận hành.
**M4. Độ phủ test mỏng ở synapse, landing, các route handler Next.** Các lỗi phân quyền loại H1 không có test bắt.

### Thấp / ghi chú
- L1. `word-index` trả `Access-Control-Allow-Origin: *`: ổn nếu chỉ là dữ liệu từ vựng công khai; xác nhận không chứa dữ liệu người dùng.
- L2. `console.log` đường dẫn upstream ở synapse proxy; không lộ secret, nhưng ồn log.
- L3. `ci.yml` không khai báo `permissions:` (dùng quyền mặc định của token); nên đặt `contents: read` tối thiểu. `preview.yml`, `video.yml` đã có.
- L4. SQL rải ở nhiều chỗ (`apps/*/supabase`, `packages/classroom*/sql`) ngoài `supabase/migrations`: chưa audit hết, cần xác nhận cái nào là nguồn đúng khi triển khai.

## 4. Chưa làm / giới hạn
- **Chưa chạy Jev.** `AI_GATEWAY_API_KEY` không có trong container này (key nằm ở `~/.zshrc` trên máy anh/chị, container không thấy), và chưa ai xác nhận việc gửi mã nguồn ra dịch vụ ngoài. Chưa có `audit/questions.yaml`, `audit/triage.*`.
- Chưa audit chi tiết: toàn bộ `apps/oratio`, `apps/teach`, `apps/studio`, `packages/classroom*/sql`, `apps/*/supabase/*.sql`, `tools/`, `scripts/`, trang landing, truy cập chéo file (đúng loại lỗi Jev không bắt được, cần đọc sâu).
- Không đọc `.env` thật; không chạy `pnpm audit` (phụ thuộc) và không chạy test/lint trong lần này.

## 5. Đề xuất bước tiếp (cần anh/chị quyết)
1. Xác nhận cho phép gửi mã nguồn tới Vercel AI Gateway (`typesafe-ai/jev`), và đặt `AI_GATEWAY_API_KEY` bằng secret của môi trường (không dán vào chat). Cần kiểm tài liệu API hiện hành trước khi viết `triage`.
2. Repo này chỉ vài PR mỗi tuần: skill khuyên **bắt đầu chỉ với review sâu**, thêm Jev khi đo thấy cần. Mình nghiêng về cách này.
3. Ưu tiên sửa H1 (guard/giới hạn cho Synapse) trước khi dựng pipeline; kèm test route.
4. Mở rộng audit sang các vùng ở mục 4.
