# Chỗ có thể mất tiền (rà ngày 14/12/2026)

Rà từ code, chưa đối chiếu hoá đơn thật. Số lượt dưới đây là **trần** do code đặt; tiền mỗi lượt tuỳ giá Gemini hiện hành.

## Trần hiện có
| Nơi | Ai gọi được | Trần |
|---|---|---|
| Lexica AI (`/v1/lexica/*`) | ai cũng gọi được, không cần đăng nhập | miễn phí: 2 bài đọc, 5 chữa câu, 10 nhận dạng giọng, 20 giọng đọc mỗi người mỗi ngày; cả app mỗi ngày 100 / 200 / 300 / 300; mỗi IP tối đa 5 người |
| Lexica AI, người có Plus | tài khoản thật có Plus | 5 / 30 / 50 / 50 mỗi ngày, **không bị trần cả app chặn** |
| Synapse (`/synapse/scenario`, `story-arc` chế độ AI) | ai cũng gọi được | 30 lượt/phút (mỗi tiến trình) và 500 lượt/ngày đếm bằng Redis (đổi bằng `SYNAPSE_AI_PER_DAY`); Redis lỗi thì đếm trong bộ nhớ |
| Studio LLM | chỉ biên tập viên | không có trần riêng |
| Lexica voices (GitHub Actions) | chỉ chạy tay | tối đa 300 phút mỗi lần |
| Video (GitHub Actions) | chỉ chạy tay hoặc admin dashboard | có |

## Đã sửa
- **Giọng tự nhiên cho câu mới chỉ còn cho Plus** (mục tốn nhất, khoảng 95% chi phí AI tối đa). Plus qua lớp cũng không có giọng này (chỉ Plus mua bằng tiền; migration 0022, `lexica_plus_kind`). Gói miễn phí nghe giọng làm sẵn (workflow Lexica voices) và giọng máy. Bật lại cho gói miễn phí bằng `LEXICA_TTS_FREE=on`. Nhớ chạy lại workflow Lexica voices sau mỗi lần xuất bản nội dung mới.
- **Plus qua lớp cho cả khách ẩn danh (lỗ hổng do 0020 tạo ra).** Khách tạo không giới hạn, mã lớp dễ lan, mà Plus lại không bị trần cả app. Migration `0021_plus_class_real_accounts.sql`: chỉ tài khoản thật mới có Plus qua lớp.

- **Synapse:** trần ngày hạ từ 3.000 xuống 500 và đếm bằng Redis, nên khởi động lại hoặc chạy nhiều bản không làm sai trần.

## Còn rủi ro (anh quyết)
1. **Redis chậm quá 400 ms thì Lexica đếm tạm trong bộ nhớ.** Nhiều bản chạy cùng lúc thì trần nhân lên theo số bản. Đặt Redis cùng vùng với Railway, và đặt hạn mức chi tiêu trên Google Cloud.
2. **Đặt hạn mức ngân sách Google Cloud / AI Studio.** Đây là lưới an toàn duy nhất khi mọi trần trên sai. Chưa có trong repo; việc của anh.
3. **Supabase đăng nhập ẩn danh.** Tắt nếu không cần, hoặc bật CAPTCHA. Mỗi khách là một "người" mới trong hạn mức miễn phí (đã có trần IP và cả app chặn lại).
4. **Nếu đặt Cloudflare hoặc proxy khác trước Railway**, `trust proxy 1` sẽ thấy IP của proxy, mọi người dùng chung một IP và trần IP chặn nhầm tất cả. Đổi số proxy khi đó.
5. **Plus giá 79k/tháng**: người dùng hết hạn mức Plus (135 lượt/ngày) vẫn có lãi chỉ khi trung bình mỗi lượt tốn dưới khoảng 19 đồng (79.000đ chia 31 ngày chia 135 lượt), chưa tính phí PayOS và thuế. Đa số người không dùng hết hạn mức, nhưng cần đo. Đo chi phí thật sau tuần đầu bán rồi mới chỉnh `LEXICA_AI_PLUS`.
6. **Phí khác ngoài code:** Supabase (egress, lưu trữ âm thanh trong `cache/tts`), Vercel (băng thông), LiveKit của Oratio (tính theo phút gọi), PayOS (phí giao dịch). Chưa có trần nào trong repo; xem trang Usage của từng dịch vụ hằng tuần trong tháng đầu.

## Đã kiểm, ổn
- Webhook PayOS kiểm chữ ký và số tiền, đơn trả hai lần chỉ cộng một lần (test SQL).
- Route đọc báo `/api/dial/article` chỉ cho vài trang tin, giới hạn 3 MB, có giới hạn IP.
- LiveKit chỉ cấp token cho người trong trận, hạn 15 phút.
- Hai cron của Oratio kiểm `CRON_SECRET`.
- Dashboard bắt đầu dựng video chỉ cho admin, token GitHub nằm trên server.
