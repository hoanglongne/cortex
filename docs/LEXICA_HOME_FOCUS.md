# Trang chủ Lexica: một việc (02/12/2026)

Phản hồi: trên máy tính, trang chủ có quá nhiều thứ cùng lúc (24 nút/liên kết ở phần chính, 10 ở thanh trên), nên người học khó thấy việc cần làm. Nguyên tắc: **trang chủ làm một việc, bắt đầu phiên hôm nay.**

| # | Thay đổi |
|---|---|
| 1 | Tiêu đề và nút "Mở phiên hôm nay" nằm đầu trang, trong màn hình đầu tiên (kiểm bằng `home-focus.spec.ts` ở 1280×720). |
| 2 | Hình ba lá bài: trên máy tính thu còn một dấu nhỏ bên cạnh tiêu đề (điện thoại giữ nguyên). |
| 3 | Chỉ **một** thẻ phụ dưới nút, theo thứ tự ưu tiên: lời hẹn, gợi ý nhịp, lời báo mở cấp, danh sách Tuần đầu (chỉ hai việc kế tiếp, kèm liên kết xem tất cả), gợi ý level, mời đo vốn từ. Đóng thẻ thì thẻ kế tiếp hiện ra. Cách làm: thẻ không có gì để nói thì không vẽ gì, nên chỉ cần ẩn mọi phần tử con sau phần tử đầu (`[&>*+*]:hidden`). "Từ vừa học" chỉ còn trên điện thoại. |
| 4 | Thanh trên bỏ chip trình độ, chip ngày/nhánh và chip chuỗi (đã có trong thẻ Nhịp học). Trình độ thành một hàng trong Tôi. Bỏ nút "?" nổi (Tôi → "Lexica có gì"). |
| 5 | Cột phải: thẻ Nhịp học, một dòng bốn con số (thay bốn ô lớn), một dòng Album + Bạn học (thay thẻ Sưu tầm). Bụi, Hộp và đối thủ ma chỉ còn trong trang Album. |
| 6 | Điều hướng còn **bốn** chỗ ngoài trang chủ: Ôn tập, Luyện (từ F1), Từ của tôi, Tôi. Chơi nằm trong Luyện; Album và Bạn học là hàng trong Tôi (từ F2). Thanh dưới điện thoại bỏ tab Album tương ứng. |

**Sửa ngày 25/12/2026** (chủ sản phẩm chọn mẫu đợt 2): khối lớn duy nhất ở đầu trang là phiên hôm nay (số từ, ba từ thật trên thẻ, nút mở phiên), dưới là các chặng dạng đường đi (năm chặng từ 26/12/2026, thêm Nghe). **Blend có chỗ cố định** ngay dưới khi người học có từ 10 từ, không còn là thẻ giới thiệu chỉ hiện một lần. Vẫn chỉ một thẻ phụ sau đó. Đã bỏ popup "Kết nối Cortex Hub"; đường sang Cortex là một hàng trong Tôi.

Không đổi: các trang Album, Bạn học, Chơi vẫn ở nguyên đường dẫn cũ; chỉ đổi chỗ đi tới.
