# Lexica Plus: vận hành

Chạy SQL trên Supabase SQL Editor. Cần migration `0022_plus_admin.sql`. Xem số liệu ở dashboard, tab **Plus**.

## Hoàn tiền một đơn
1. Tìm mã đơn (cột `Mã` ở tab Plus, hoặc mã LX... người dùng gửi).
2. Gửi lại tiền bằng tay từ app PayOS hoặc ngân hàng (code không tự trả tiền).
3. Lấy lại ngày Plus của đơn đó và đánh dấu đơn:
   ```sql
   select lexica_refund_order(100001);  -- thay bằng mã đơn
   ```
   Kết quả `ok: true` là xong. Chạy lại lần hai không làm gì thêm. Gói sáng lập thì chỗ sáng lập được trả lại.
4. Một thông báo "đã trả" muộn từ PayOS cho đơn đã hoàn tiền không bật lại Plus.

## Lấy Plus lại không qua đơn (nhầm, lạm dụng)
```sql
select lexica_revoke_plus('<user id>');       -- hết Plus ngay
select lexica_revoke_plus('<user id>', 10);   -- trừ 10 ngày
```
Ứng dụng nhận thay đổi trong khoảng 1 phút.

## Tặng Plus
```sql
select lexica_grant_plus('<user id>', 30);    -- 1 đến 800 ngày
```

## Việc cần để mắt
- **Đơn treo** (đang chờ quá 1 giờ): người dùng bỏ giữa chừng, hoặc đã chuyển khoản mà webhook không về. Đối chiếu với PayOS; nếu đã nhận tiền, chạy `select lexica_order_paid(<mã>, <số tiền>, 'tay');`.
- **Đơn đã trả nhưng không có tài khoản** (tài khoản bị xoá): hoàn tiền hoặc cấp tay cho tài khoản mới.
- **Sắp hết hạn 7 ngày**: danh sách người sắp hết để nhắn.
