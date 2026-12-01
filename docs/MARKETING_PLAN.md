# Kế hoạch marketing Cortex (dùng bộ skill marketingskills)

## 0. Trạng thái

- Đã cài 11 skill (copy vào `/Users/macos/Desktop/cortex/.claude/skills/`): `product-marketing`, `customer-research`, `competitors`, `marketing-ideas`, `offers`, `pricing`, `paywalls`, `onboarding`, `aso`, `churn-prevention`, `launch`.
- Lưu ý: skill nằm ở thư mục cha `~/Desktop/cortex`, còn code nằm ở `~/Desktop/cortex/cortex-workspace`. Khi chạy skill, mở Claude Code ở thư mục nào thì file `.agents/product-marketing.md` sẽ được tạo ở đó. Nên chạy từ `~/Desktop/cortex` (để thấy skill) và chỉ skill đọc code ở `cortex-workspace/apps/lexica`.
- Snyk đánh giá vài skill "Med Risk" (aso, churn-prevention, customer-research, launch). Skill chạy với quyền agent đầy đủ, nên đọc `SKILL.md` của chúng một lần trước khi dùng.

## 1. Quyết định trước khi chạy: làm cho app nào

- Monorepo có nhiều app: `lexica`, `oratio`, `synapse`, `solilo`, `studio`, `teach`, `lexica-teach`, `landing`. README mô tả Cortex là "hệ sinh thái EdTech luyện IELTS".
- Tất cả nằm trong **một repo** (không phải 4 repo riêng), nên không có chuyện "bắt đầu ở repo của Lexica". Thay vào đó, **chỉ định rõ trong prompt**: "viết cho Lexica, đọc `cortex-workspace/apps/lexica`".
- **Chọn app dẫn đầu: Lexica** (từ vựng tiếng Anh cho người Việt, swipe flashcard, ELO + SRS, PWA, học qua truyện). Định vị đã rõ nhất.
- Các app còn lại (Oratio, Synapse, ...) chỉ vào mục **"Hệ sinh thái / cross-sell"** trong cùng file, không viết định vị riêng cho tới khi Lexica có traction.
- Cần tự kiểm tra: README nói Lexica phục vụ IELTS, trong khi định vị đang nghĩ là "từ vựng tiếng Anh cho người Việt". Quyết định ICP là **người luyện IELTS** hay **người Việt học từ vựng nói chung** trước khi duyệt file context, vì nó ảnh hưởng mọi bước sau.

## 2. Bước 1: tạo file context

1. Chạy `product-marketing` đầu tiên, chọn **"Auto-draft từ codebase"**.
2. Skill đọc README, code, mô tả app, copy trong UI rồi soạn `.agents/product-marketing.md`.
3. **Bạn đọc lại và sửa**: ICP, định vị, đối thủ, giọng văn, giá. Đây là file mọi skill sau đó sẽ đọc, nên sai ở đây là sai ở mọi nơi.
4. Thêm mục "Hệ sinh thái" cho các app còn lại.

## 3. Bước 2: thứ tự chạy tiếp theo

| # | Skill | Mục đích | Ghi chú |
|---|---|---|---|
| 1 | `customer-research` | Hiểu người học: nỗi đau, ngôn ngữ, kênh | Dùng dữ liệu thật nếu có (review, feedback, group Facebook/Reddit IELTS) |
| 2 | `competitors` | Đối thủ trực tiếp và gián tiếp (Quizlet, Anki, Memrise, app từ vựng VN...) | Cập nhật bảng đối thủ trong file context |
| 3 | `marketing-ideas` | Danh sách ý tưởng kênh/chiến thuật | **Khai báo ràng buộc**: ngân sách free/low, 1 người, X giờ/tuần |
| 4 | Chọn việc | Chốt **tối đa 2-3 việc** để làm trong 4-6 tuần | Không làm hết list |

## 4. Để sau (khi đã có định vị)

- `pricing`: gói giá, freemium vs trial.
- `paywalls`: chỗ đặt paywall trong app.
- `aso`: tối ưu store listing (hoặc SEO nếu chỉ là PWA).
- `onboarding`: luồng 5 phút đầu tiên của Lexica.
- `churn-prevention`: giữ chân người học (streak, nhắc ôn SRS).
- `offers`, `launch`: khi sẵn sàng lên kế hoạch ra mắt/khuyến mãi.

## 5. Quy tắc làm việc

- Luôn chạy `product-marketing` trước. Chỉ chạy lại khi đổi định vị/ICP.
- Mỗi skill chạy xong thì ghi học được gì vào changelog của file context.
- Mỗi lần chỉ tập trung một app (Lexica) cho tới khi có kết quả đo được.

## 6. Việc cần bạn trả lời trước khi bắt đầu

- [ ] ICP của Lexica: người luyện IELTS hay người Việt học từ vựng nói chung?
- [ ] Lexica đã có người dùng thật / dữ liệu / review chưa?
- [ ] Ngân sách (free / low), số giờ/tuần, bao nhiêu người làm?
- [ ] Mục tiêu 4-6 tuần tới: tăng đăng ký, tăng retention, hay có người trả tiền đầu tiên?
