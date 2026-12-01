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
