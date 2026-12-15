---
name: viet-content-tu-nhien
description: Viết mới hoặc viết lại content tiếng Việt (bài Facebook/LinkedIn, blog, email, newsletter, caption, mô tả) sao cho tự nhiên, đúng giọng người viết, không "mùi AI". Dùng khi người dùng nhờ viết content tiếng Việt, hoặc đưa một bản nháp nghe máy móc, cứng, văn dịch, rồi nhờ sửa. Không dùng cho kịch bản video Lexica (dùng video-script).
---

# Viết content tiếng Việt tự nhiên

Văn "máy" gần như luôn đến từ hai chỗ: thiếu đầu vào (không có mẫu giọng, không biết ai nói với ai) và các thói quen mặc định của model (mở bài công thức, nhịp đều, từ sáo rỗng, Hán-Việt dày đặc, lạc quan đều đều). Skill này vá cả hai.

## Quy trình

### 1. Gom brief (hỏi tối đa 4 câu, kèm mặc định, đừng hỏi thứ đã có)
- **Người đọc** là ai, đang cần gì. Mặc định: người đi làm, 22-35 tuổi.
- **Kênh và độ dài.** Mặc định: Facebook group, dưới 150 chữ.
- **Xưng hô:** ai nói với ai (mình/bạn, em/anh chị, tôi/quý khách). Không tự đoán khi người nhận có thể lớn tuổi hơn hoặc là khách hàng. Mặc định: "mình" gọi "bạn".
- **Mẫu giọng:** 2-3 đoạn người dùng tự viết, hoặc của người viết họ thích. Không có thì xin; thật sự không có thì dùng giọng thương hiệu bên dưới và nói rõ là đang dùng giả định.

Nếu là content cho Lexica/Cortex: đọc mục **Brand Voice** và các dòng **Learnings** về giọng trong `.agents/product-marketing.md` trước khi viết, và làm theo (ví dụ: bài mạng xã hội nói như nhắn cho bạn, một ý, không giọng giáo viên, không link trong bài). Chữ "ngắn" ở đó là không dài dòng, **không phải câu cụt lủn**: nếu hai ý đó va nhau thì ưu tiên câu chạy liền, nói như đang nhắn tin.

Giới hạn ký tự của kênh (Threads 500, v.v.) thì đếm thật bằng `wc -m`, đừng ước chừng. Quá thì cắt ý, đừng cắt thành câu cụt để cho vừa.

### 2. Đọc giọng trước khi viết
Tóm tắt mẫu giọng bằng 5 gạch đầu dòng: độ dài câu (và câu có chạy liền không hay cụt), chọn từ (thuần Việt hay Hán-Việt, có chêm tiếng Anh không), xưng hô, cách mở, cách kết. Chỉ bắt chước *cách viết*, không copy chủ đề hay dữ kiện của bài mẫu, và không dùng từ mà mẫu chưa từng có. Cho người dùng xem 5 dòng này một lần, họ sửa nhanh hơn là sửa cả bài.

Chưa có mẫu giọng từ người dùng thì đọc `references/mau-bai-da-duyet.md` (bài họ đã duyệt, kèm lỗi họ đã chê) và bắt chước nhịp ở đó.

### 3. Viết
- Câu đầu nói thẳng ý chính hoặc một chi tiết cụ thể. Không mở bằng câu hỏi tu từ, không dẫn nhập "Trong bối cảnh…".
- Nhịp như đang nói chuyện, nghĩa là câu chạy liền: nối ý bằng "mà", "nên", "với lại", "thì", "kiểu như", thêm tiếng đệm cuối câu ("nhe", "nha", "á", "hoài", "thiệt") đúng giọng mẫu. **Không viết thành chuỗi câu cụt** ("Không ai thấy lạ. Mỗi ngày tầm 10 phút."): nghe như đang diễn và là một dấu hiệu AI rõ. Chỉ chen một câu ngắn khi nó thật sự là điểm nhấn. Không để mỗi đoạn đúng ba ý.
- Từ thuần Việt hơn Hán-Việt. "Là/có/làm" thay cho "đóng vai trò/sở hữu/mang lại giá trị". Có cách nói đúng nghĩa thì dùng, không ẩn dụ hoa mỹ.
- Có chính kiến: nêu nhược điểm, ngoại lệ, chỗ "thực tế thì không như vậy". Giọng không lạc quan đều đều.
- **Khiêm tốn thì nói bằng lời giải thích thật, không bằng khẩu hiệu.** Không viết "còn thô lắm" cho có. Nói rõ mình thiếu gì và mong gì ("mình không có nhiều chuyên môn sư phạm nên còn nhiều điều phải học hỏi, mong mọi người ngó qua góp ý giúp mình nhe"). Chỉ nhắc điều người dùng thật sự nói về bản thân, không tự bịa lý lịch hay hoàn cảnh.
- Dùng đại từ ("nó", "cái này") thay vì nhắc lại tên chủ đề liên tục.
- Văn xuôi liền mạch. Bullet và in đậm chỉ khi nội dung thật sự là danh sách. Kết bằng ý cuối hoặc bước tiếp theo, không tóm tắt lại.
- Thuật ngữ người Việt vẫn nói bằng tiếng Anh (deploy, KPI, app…) thì giữ nguyên, đừng dịch cho gượng. Nhất quán trong cả bài.

### 4. Tự kiểm trước khi đưa
Quét bản nháp theo `references/dau-hieu-mui-ai.md`. Tìm theo cụm, không theo từ lẻ: một dấu hiệu riêng lẻ chưa nói lên gì. Sau đó:
- Mọi số liệu, tên chiến dịch, nguồn, trích dẫn phải có trong tài liệu người dùng đưa. Không có thì ghi `[CẦN BỔ SUNG: …]`. Tuyệt đối không bịa, kể cả ví dụ "nghe rất hợp lý".
- Không còn dòng dẫn của chatbot ("Dưới đây là…", "Hy vọng bài viết…").
- Đọc thầm từng câu. Chỗ nào người Việt không nói như vậy ngoài đời thì sửa.

### 5. Đưa bản duyệt
Gồm: (1) bản cuối, (2) 1-3 dòng **điều cần người dùng tự thêm**, thường là một chi tiết thật chỉ họ có (con số thật, chuyện thật, ý kiến riêng), vì đó là thứ làm bài nghe như người viết và model không bịa được một cách đáng tin, (3) chỗ nào đang dựa trên giả định (xưng hô, giọng). Không giải thích dài.

## Khi sửa một bản nháp có sẵn

- **Rewrite, không paraphrase.** Viết lại để người đọc đọc dễ hơn, không chỉ đổi từ đồng nghĩa.
- Giữ nguyên mọi dữ kiện, số liệu, trích dẫn. Không thêm ý mới.
- Trả về bản sửa và tối đa 3 ghi chú về chỗ đã đổi, để người dùng đối chiếu xem nghĩa có lệch không.
- Sửa đúng thứ được nhờ. Bản nháp đã ổn ở chỗ nào thì để yên.

## Không làm

- Không hứa hay ngụ ý bài sẽ "qua mặt AI detector". Không có cách nào đảm bảo, và mục tiêu là bài hay cho người đọc.
- Không dùng nhãn "AI humanizer" hay đổi từ đồng nghĩa hàng loạt: dễ làm sai nghĩa và thuật ngữ.
- Không viết hộ cảm xúc hay trải nghiệm cá nhân mà người dùng chưa kể. Hỏi, hoặc để chỗ trống đánh dấu.

## Nguồn gốc

Tổng hợp từ tài liệu prompting của Anthropic (ví dụ thật hơn mô tả; nói cái cần làm trước cái cấm; văn xuôi thay bullet; "khi có cách nói đúng nghĩa thì dùng"), guide "Signs of AI writing" của Wikipedia, và các bài thực hành tiếng Việt (Quantrimang, VNReview, Brands Vietnam, Cohotech, findskill). Các bài tiếng Việt là kinh nghiệm thực hành, chưa có nghiên cứu đo đạc, nên khi có kết quả thật từ bài đã đăng thì cập nhật `references/dau-hieu-mui-ai.md` và các quy tắc ở trên theo đó.
