# Nâng cấp hệ thống dựng video: độ tin cậy, chất lượng, đa dạng, dễ dùng (kế hoạch, 06/12/2026)

Nền: dựng bằng GitHub Actions (cách 1) và trong trình duyệt (cách 2) đã chạy; bảng "Tuỳ chỉnh dựng" đã có.
Gốc của kế hoạch là danh sách điểm yếu mình tự đánh giá ngày 06/12. Mức tin cậy ghi từng mục: **chắc** = đã thấy bằng mắt hoặc test; **chưa kiểm** = suy luận, cần thử.

## Nguyên tắc
- Làm theo thứ tự: tin cậy → dễ dùng → chất lượng → đa dạng. Cái gì khiến người dùng bỏ dở thì làm trước.
- Mỗi việc có tiêu chí xong đo được. Không có tiêu chí thì chưa đưa vào làm.
- Python (lexvid) và TypeScript (dashboard) phải giữ ra cùng spec: mọi tuỳ chọn hay kiểu cảnh mới thêm vào fixture chung `tools/video/fixtures/specs.json`.
- Không đăng, gửi gì ra ngoài. Nhạc, hình, font mới chỉ dùng nguồn có giấy phép ghi rõ (CC0 hoặc tự tải lên).

## Giai đoạn 1: Tin cậy (xong khi bạn dựng 10 video liên tiếp không gặp lỗi lạ)
| # | Việc | Tiêu chí xong | Tin cậy về vấn đề |
|---|---|---|---|
| 1.1 | **Trang "Kiểm tra cài đặt"** trong tab Hướng dẫn: nút bấm kiểm bảng, bucket, token (gọi GitHub xem có thấy workflow `video.yml`), và hai secret gián tiếp (chạy một job thử không dựng) | Mỗi bước hiện ✓ hoặc ✗ kèm đúng một việc cần làm | chắc (vụ token vừa rồi) |
| 1.2 | **Kiểm thật giọng Kokoro trên trình duyệt** và ghi lại thời gian, dung lượng tải | Dựng được bài mẫu trên Chrome và Edge; ghi số liệu; nếu hỏng thì sửa hoặc tắt nút kèm lý do | chưa kiểm |
| 1.3 | **Nghe và chỉnh tiếng động** (độ to, thời điểm) | Bạn nghe và chấm; chỉnh theo phản hồi; thêm công tắc to/nhỏ nếu cần | chưa kiểm |
| 1.4 | **Chặn trước khi lỗi**: báo ngay nếu file giọng >50 MB, thiếu `{}`, kịch bản rỗng, số đoạn tiếng Việt lệch | Không còn lỗi chỉ lộ sau 5 phút chờ | chắc |
| 1.5 | **Thử lại và thông báo**: nút "Dựng lại" cho hàng lỗi; tiêu đề tab/thông báo trình duyệt khi xong | Hàng lỗi bấm một lần dựng lại được; xong thì có báo | chắc |
| 1.6 | **Giảm dung lượng**: tuỳ chọn chất lượng (720p / 1080p, bitrate) và tự hạ khi file >50 MB | Video 60 giây luôn <50 MB | chưa kiểm |
| 1.7 | **Giấy phép Remotion**: bạn xác nhận tổ chức đủ điều kiện free-license (≤3 người); nếu không thì mua license hoặc bỏ cách 2 | Có câu trả lời ghi vào README | chưa kiểm |

## Giai đoạn 2: Dễ dùng và quy trình
| # | Việc | Tiêu chí xong |
|---|---|---|
| 2.1 | **Xem trước ngay trong trang** bằng `@remotion/player` với thời gian ước lượng (chưa cần giọng): đổi nhịp, màu, kiểu cảnh là thấy | Đổi một tuỳ chọn thì hình đổi <1 giây, không cần dựng |
| 2.2 | **Trình soạn kịch bản có kiểm lỗi**: báo ngay trong lúc gõ (thiếu `{}`, KIỂU lạ, CHỮ thiếu ✗/✓ ở cảnh sai-đúng, thiếu mốc), nút chèn khung cảnh mẫu theo từng KIỂU | Kịch bản mẫu cũ bị báo đúng chỗ; chèn khung cảnh chạy ra video |
| 2.3 | **Mẫu dựng (preset) lưu được**: lưu bộ tuỳ chọn thành tên ("Nhanh, tím"), áp theo từng bài; lưu vào Supabase để dùng nhiều máy | Mở bài khác chọn preset là xong; không phụ thuộc trình duyệt |
| 2.4 | **Chọn giọng và nghe thử**: dùng thêm vài giọng Kokoro có sẵn (nam/nữ, Mỹ/Anh) | Chọn giọng, nghe câu mẫu trước khi dựng |
| 2.5 | **Thư viện video đã dựng**: danh sách theo bài, xem ngay trong trang, tải lại | Không cần mở GitHub để lấy lại file cũ |

## Giai đoạn 3: Chất lượng
| # | Việc | Tiêu chí xong | Ghi chú |
|---|---|---|---|
| 3.1 | **Phụ đề sáng đúng chữ**: với giọng AI, lấy thời lượng từng âm tiết/từ từ model nếu có; với giọng bạn thu, bám theo năng lượng âm thanh trong từng dòng | Chấm tay 20 câu: lệch >0,3 giây dưới 10% | chưa kiểm khả thi; nếu model không trả mốc từ thì chỉ làm được ước lượng tốt hơn |
| 3.2 | **Lọc ồn cho bản trình duyệt** (hoặc đẩy bước lọc lên GitHub khi có giọng thu) | Bản có ồn nền nghe sạch hơn trong A/B | cách 1 đã có ffmpeg |
| 3.3 | **Cân âm tổng** (loudnorm -16) và **nhạc nền có tự hạ khi nói** | Ba video khác nhau có độ to tương đương; nhạc không át lời | cần chọn nguồn nhạc CC0 hoặc bạn tự tải lên |
| 3.4 | **Dùng hết khung hình dọc**: bố cục cho nửa dưới (phụ đề + hình phụ) | Không còn cảnh trống >30% khung | |
| 3.5 | **Chuyển cảnh** (trượt, mờ, quét) thay vì chỉ mờ dần | Chọn được kiểu trong tuỳ chọn | |

## Giai đoạn 4: Đa dạng
| # | Việc | Tiêu chí xong |
|---|---|---|
| 4.1 | **Kiểu cảnh mới**: so sánh hai cột (trước/sau), từng bước (1-2-3), câu hỏi rồi hiện đáp án, trích dẫn, số lớn (con số nổi bật), phân tích cụm từ (gạch chân từng phần) | Mỗi kiểu có KIỂU, mẫu, test fixture, xuất hiện trong bài mẫu |
| 4.2 | **Ảnh và hình do bạn tải lên** (PNG/JPG/SVG) vào cảnh; cảnh minh hoạ SVG chạy được cả trên web | Cảnh hình dựng đúng ở cả hai cách dựng |
| 4.3 | **Chèn clip quay** (picture-in-picture hoặc nền) trên web | Dựng được cảnh có clip 10 giây trong giới hạn dung lượng |
| 4.4 | **Gói phong cách** (theme): nền, font, góc bo, màu, không chỉ màu nhấn | 3 phong cách khác hẳn nhau, chọn một lần |
| 4.5 | **Sticker và biểu tượng** (emoji lớn, mũi tên, khoanh) đặt được bằng một dòng trong kịch bản | Có trong bài mẫu |

## Giai đoạn 5: Độ bền
- 5.1 Chạy thử toàn bộ đường GitHub Actions bằng Supabase local trong CI (dry run), để lỗi lộ trước khi bạn bấm.
- 5.2 Kiểm tra chéo Python và TypeScript bằng fixture chạy trong CI cho mọi tuỳ chọn mới (đã có cơ chế, cần mở rộng).
- 5.3 Cache model và npm chắc chắn, đo thời gian dựng thật và ghi vào dashboard.
- 5.4 Dọn file cũ trong bucket theo tuổi (50 MB Free dễ đầy).

## Thứ tự đề xuất
1.1 → 1.4 → 1.5 → 2.2 → 2.1 → 2.3 → 1.2/1.3 (cần bạn nghe/thử) → 3.3 → 4.1 → 3.1 → 4.2 → 2.4 → 3.4/3.5 → 4.4 → phần còn lại.
Lý do: kiểm tra cài đặt, báo lỗi sớm và dựng lại giảm bỏ dở; xem trước và soạn kịch bản có kiểm lỗi là bước nhảy lớn nhất về dễ dùng; kiểu cảnh mới và nhạc là bước nhảy lớn nhất về chất lượng nhìn thấy.

## Cần bạn quyết
1. Nhạc nền: dùng nhạc CC0 mình chọn, hay bạn tự tải nhạc mình có quyền dùng?
2. Remotion free-license: tổ chức có đủ điều kiện không?
3. Ưu tiên: bạn thấy thiếu gì nhất khi làm video thật (xem trước, kiểu cảnh, hay giọng)?
4. Lưu preset vào Supabase (thêm migration 0007) có ổn không?

## Điều chưa biết
- Chưa có phản hồi thật từ người xem video; chất lượng ở đây là chất lượng kỹ thuật mình tự thấy, chưa đo bằng số liệu xem.
- Kokoro có trả mốc từ hay không, tiếng động nghe thế nào: chưa kiểm.

## Quyết định (06/12)
1. Nhạc nền: không đóng gói nhạc sẵn lúc này; làm chỗ **tự tải nhạc của bạn** (không rủi ro giấy phép). Nhạc CC0 đóng gói sẽ xét sau, kèm nguồn và ngày kiểm.
2. Remotion free-license: bạn xác nhận đủ điều kiện (≤3 người). Giữ `licenseKey: 'free-license'`.
3. Ưu tiên của bạn: **kiểu cảnh → xem trước → giọng**. Thứ tự làm đổi thành: 4.1 → 2.2 (kiểm lỗi kịch bản đi cùng kiểu cảnh) → 2.1 → 2.4, xen các việc tin cậy nhỏ (1.1, 1.4, 1.5).
4. Preset lưu vào Supabase (migration 0007): ổn.

## Đổi hướng (06/12, theo yêu cầu): kịch bản do AI viết, người chỉ đưa yêu cầu gốc, duyệt và yêu cầu chỉnh sửa
Quy trình đích: **yêu cầu gốc → AI hỏi vài câu → AI viết kịch bản → AI tự kiểm → người xem preview → yêu cầu chỉnh sửa → AI sửa → dựng**.

Hệ quả:
| # | Việc | Tiêu chí xong |
|---|---|---|
| A1 | **Bộ hướng dẫn cho AI tác giả** (`tools/video/AUTHORING.md` + skill `video-script`): câu hỏi làm rõ, cú pháp, chất lượng, quy tắc chống bịa, tự kiểm, định dạng trả lời, cách sửa | Một AI chưa biết dự án đọc xong viết ra kịch bản qua được lệnh kiểm ngay lần đầu (thử với ít nhất 3 đề khác nhau) |
| A2 | **Lệnh kiểm** `lexvid.py lint <file>`: cùng luật với phần kiểm lỗi trong dashboard (fixture chung), trả mã lỗi | AI chạy được, thấy lỗi có số cảnh và cách sửa |
| A3 | **Dashboard nối với AI**: ô "Yêu cầu gốc" (lưu theo bài), danh sách "Yêu cầu chỉnh sửa", nút **Chép brief cho AI** (hướng dẫn + yêu cầu + kịch bản + lỗi hiện có), chỗ **dán kịch bản AI trả về** kiểm lỗi ngay | Đi trọn vòng yêu cầu → brief → dán → preview không cần mở file |
| A4 | **Xem trước (#244) lên đầu**: là nơi duyệt chính | Đổi kịch bản là thấy hình trong vài giây |
| A5 | Ghi nhận phiên bản kịch bản (có thể quay lại bản trước khi AI sửa hỏng) | Xem được 5 bản gần nhất, khôi phục một bản |

Chưa làm lúc này (cần bạn quyết): nút gọi AI **ngay trong dashboard** (cần khoá API, tốn tiền, nội dung gửi ra dịch vụ ngoài). Bắt đầu bằng "chép brief, dán kết quả": không gửi gì ra ngoài, dùng được với bất kỳ AI nào.

Thứ tự mới: A1 → A2 → A4 (xem trước) → A3 → A5 → phần còn lại theo bảng trên.
