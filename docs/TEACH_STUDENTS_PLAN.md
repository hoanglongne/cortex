# Học viên do trung tâm tạo (issue #177, nhóm B)

**Vấn đề:** mọi thứ của lớp (thành viên, điểm danh, báo cáo phụ huynh, link phụ huynh) gắn với `auth.users(id)`. Em chưa có tài khoản Lexica thì không có chỗ trong lớp, nên trung tâm không điểm danh hay gửi báo cáo được.

**Đề xuất (ít đổi nhất): "học viên giữ chỗ" dùng chung kiểu id.**
- Bảng `cortex_students (id uuid, org_id, name, phone?, claim_code, user_id null, created_by)`.
- Em do trung tâm tạo lấy `id` mới và vào `cortex_class_members`, `cortex_attendance`, `cortex_parent_links`, `cortex_weekly_reports` **bằng chính id đó** ở cột `user_id`. Bỏ khoá ngoại tới `auth.users`, thay bằng ràng buộc "là một người dùng hoặc một học viên giữ chỗ" (trigger kiểm).
- Nhờ vậy các hàm điểm danh, báo cáo, link phụ huynh **không phải viết lại**; chỉ thêm hàm tạo, nhập danh sách, sửa, xoá học viên.
- Em tải Lexica sau, nhập `claim_code` (hoặc giáo viên gửi link): hàm `classroom_student_claim` đổi `id` giữ chỗ thành id tài khoản ở mọi bảng, trong một transaction. Điểm danh và báo cáo cũ được giữ.
- Số liệu học (từ đã học, dự báo) của em chưa có app là rỗng; Teach hiện "chưa dùng app" thay vì cảnh báo bỏ học.

**Việc làm, theo thứ tự:**
1. Migration `0002`: bảng, trigger, các hàm trên; thêm vào test quyền (6 vai) và test "claim giữ dữ liệu".
2. Teach: nút "Thêm học viên" (một em hoặc dán danh sách tên), trạng thái "chưa có app", link/mã để em nhận.
3. Điểm danh và báo cáo phụ huynh chạy với em giữ chỗ; dự báo bỏ qua em chưa có số liệu.
4. Nhập/xuất Excel là mục riêng sau đó.

**Rủi ro:** sửa khoá ngoại trên 4 bảng đang có dữ liệu thật (làm bằng migration, có sao lưu); xoá tài khoản `auth.users` không còn tự xoá dòng lớp của em. Ước tính 5–7 ngày.

**Cần bạn quyết:** (a) đồng ý hướng "dùng chung id" này; (b) xoá học viên giữ chỗ có xoá luôn điểm danh và báo cáo của em không (mình đề nghị: có, kèm hộp xác nhận).

## Đã làm (01/12)
- Migration `0002_center_made_students.sql`: bảng `cortex_students`, bỏ 4 khoá ngoại tới `auth.users` (thay bằng trigger kiểm "tài khoản hoặc học viên giữ chỗ" và trigger xoá khi xoá tài khoản), các hàm `classroom_student_add/update/new_code/delete/claim`, bảng lớp trả thêm `managed`, `claim_code`, `phone`.
- Test SQL: `supabase/tests/teach_students.sql` (quyền 6 vai, điểm danh, link phụ huynh, báo cáo tuần, hạn mức chỗ, nhận hồ sơ giữ dữ liệu, xoá). 551 bài.
- Teach: ô "Thêm học viên chưa có tài khoản" (mỗi em một dòng, trả về mã), trạng thái "Chưa dùng app" (không bị nhắc, không có dự báo), trang của em có mã, tên, số điện thoại, xoá.
- Lexica: Lớp học → "Tôi có mã nhận hồ sơ".
- Chưa làm: nhập/xuất Excel (mục riêng).
- Nhập/xuất Excel (01/12): Teach → lớp → Học viên: "Nhập từ Excel" (file .xlsx/.csv hoặc dán ô từ Excel, kiểm từng dòng trước, dòng lỗi bị bỏ qua và liệt kê, số điện thoại mất số 0 được sửa, tải file mẫu, tải danh sách mã sau khi nhập) và "Xuất Excel" (sheet Học viên và Điểm danh 6 tháng). Thư viện `read-excel-file`, `write-excel-file`, nạp khi dùng. Chưa có: xuất kết quả bài kiểm tra, nhập nhiều lớp một file.
- Nhóm C của #177 (02/12): nhật ký dự báo `cortex_forecast_log` (migration 0007: ghi dự báo đã hiện, giáo viên bấm xong hay sai; `classroom_forecast_stats()` cho quản trị xem số liệu chỉnh `THRESHOLDS`); bộ chụp ảnh Playwright và axe cho Teach (`apps/teach/e2e`). Chưa làm vì cần dịch vụ ngoài hoặc chưa đo: thanh toán PayOS/VietQR, email nhắc hằng tuần, báo cáo phụ huynh tự soạn bằng pg_cron, hàm tóm tắt nhẹ cho Hôm nay (trang lớp đã chỉ tải bảng của lớp đang xem).
