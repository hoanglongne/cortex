# SQL tests

Issue #177, nhóm B: kiểm tự động rằng SQL của các app chạy được và không hở quyền.

`bash supabase/tests/run.sh` (CI chạy ở job **SQL tests**):

1. Kiểm `supabase/restore_all.sql` và `teach_all.sql` khớp với file nguồn (`supabase/build-restore.sh`).
2. Tạo một database trống, nạp `supabase_shim.sql` (giả lập những gì Supabase có sẵn: `auth.uid()`, `auth.users`, các vai `anon`/`authenticated`, quyền mặc định), rồi nạp toàn bộ SQL **hai lần** (mọi file phải chạy lại được).
3. Kiểm migration (`supabase/migrate.sh`): `baseline` rồi `up` trên project dựng từ bản gốc; `up` lần hai không làm gì; sửa file đã chạy thì bị từ chối; `up --fresh` trên project trống. Ba file gốc phải đúng checksum đã đóng băng.
4. Chạy test:
   - `coverage.sql`: người chưa đăng nhập (`anon`) chỉ gọi được các hàm `security definer` có trong danh sách, mỗi hàm kèm lý do. Hàm mới quên `revoke` là test đỏ.
   - `teach_access.sql`: dựng một trung tâm (giáo viên, lớp, học viên), một trung tâm khác, một người ngoài và một khách ẩn danh (`teach_fixture.sql`). Mỗi hàm của Teach được gọi bằng 6 vai: vai được phép phải chạy được, các vai khác phải bị từ chối. Mọi bảng `cortex_*` không đọc thẳng được. Link phụ huynh, mã học thử và link mời chỉ mở khi đúng mã.

Chạy trên máy (cần một Postgres 16 mà bạn được tạo database):

```bash
PGHOST=localhost PGUSER=postgres PGPASSWORD=postgres bash supabase/tests/run.sh
```

**Không bao giờ trỏ vào dự án Supabase thật**: script tự tạo và xoá database `cortex_sql_tests`.

Thêm hàm mới cho Teach: thêm một dòng vào bảng `calls` trong `teach_access.sql` (ai được gọi, người khác bị từ chối thế nào).
