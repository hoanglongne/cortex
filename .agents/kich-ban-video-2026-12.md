# 6 kịch bản video ngắn "câu chêm" (2026-12-03, bản 1)

**Trạng thái:** nháp, chờ bạn duyệt. **Chưa đăng ở đâu.** Đã nạp vào dashboard (tab Nội dung → Kế hoạch → cột Chờ duyệt), mỗi video gắn với bài viết gốc cùng chủ đề.
**Kiểu quay:** bạn nói trước camera điện thoại, dọc 9:16, 25–35 giây. Đọc theo teleprompter trong dashboard (mở video → nút Teleprompter); phụ đề tải file `.srt` (nút Tải phụ đề) rồi thả vào CapCut.
**Giọng:** như bài viết bản 2: nói như kể cho bạn, một ý, không "hôm nay mình sẽ chia sẻ", không kêu gọi tải app. Chỗ `[chuyện của bạn]` là để bạn kể chuyện thật; không có thì bỏ, đừng bịa.
**Câu tiếng Anh** lấy từ thẻ trong `apps/lexica/app/data/talkCards.ts`. Bạn đọc lại một lượt trước khi quay.

**Cách viết kịch bản (để dashboard đọc được):** mỗi đoạn bắt đầu bằng mốc giây `[0-3s]`, rồi các dòng:
- `NÓI:` lời bạn nói (teleprompter hiện dòng này, phụ đề lấy dòng này). **Câu tiếng Anh để trong `{ }`**: video faceless dùng giọng Anh của app cho đoạn này, bạn chỉ thu phần tiếng Việt (cập nhật 04/12, issue #185)
- `CHỮ:` chữ hiện trên màn hình khi dựng
- `CẢNH:` gợi ý cảnh quay
- `KIỂU:` máy vẽ cảnh gì (cập nhật 04/12, issue #197): `tin nhắn`, `thư`, `hội thoại`, `sai đúng`, `danh sách`, `mở đầu`, `kết`; không ghi thì là thẻ chữ. Mỗi dòng `CHỮ:` là một ý: `✗`/`✓` ở đầu là câu sai/đúng, `Tên: …` là người nói. Vài dòng CHỮ trong tin nhắn/hội thoại (như câu trả lời của sếp, lễ tân) là chữ minh hoạ, không đọc thành lời.

---

## Video 1: Nhắn sếp khi kẹt xe (g002, g019)

```
[0-4s]
KIỂU: tin nhắn
NÓI: Kẹt xe mà nhắn sếp nước ngoài cả đoạn {I'm so sorry for the inconvenience} là hơi thừa nha.
CHỮ: Sếp: Where are you?
CHỮ: ✗ I'm so sorry for the inconvenience, I'm stuck in traffic and…
CẢNH: Cầm điện thoại, mặt hơi mệt

[4-12s]
KIỂU: tin nhắn
NÓI: Người ta nhắn gọn vầy thôi: {Running late, be there in 15.}
CHỮ: Sếp: Where are you?
CHỮ: ✓ Running late, be there in 15.
CHỮ: Sếp: Ok 👍
CẢNH: Quay cận màn hình tin nhắn hoặc chèn chữ to

[12-22s]
NÓI: Còn biết trước mai nghỉ thì nhắn: {Heads up, I'm off tomorrow.} {Heads up} là báo trước cho người ta biết.
CHỮ: Heads up, I'm off tomorrow.
CHỮ: heads up = báo trước

[22-28s]
KIỂU: kết
NÓI: {Running late, heads up.} Hai cụm là đủ lịch sự rồi.
CHỮ: running late · heads up
```
**Caption:** Nhắn sếp khi kẹt xe, gọn mà vẫn lịch sự.

## Video 2: Khách seen mà không rep (g017, g021)

```
[0-4s]
NÓI: Gửi báo giá xong khách seen luôn một tuần. Mail nhắc mở đầu sao cho đỡ giống đòi nợ?
CHỮ: Khách seen 1 tuần…
CẢNH: Nhìn màn hình laptop, thở dài

[4-13s]
KIỂU: thư
NÓI: {Just following up on the quote I sent last week.} Chữ "just" làm câu nhẹ đi hẳn.
CHỮ: Tiêu đề: Quote follow-up
CHỮ: ✓ Just following up on the quote I sent last week.

[13-24s]
NÓI: Còn khi mình bị hỏi mà chưa có số, đừng nói {I'll reply soon} chung chung. Hẹn ngày luôn: {Let me get back to you by Friday.}
KIỂU: sai đúng
CHỮ: ✗ I'll reply soon.
CHỮ: ✓ Let me get back to you by Friday.
CHỮ: hẹn ngày cụ thể

[24-30s]
KIỂU: kết
NÓI: {Follow up, get back to.} Hai cụm dùng hoài trong mail.
CHỮ: follow up · get back to
```
**Caption:** Nhắc khách mà không nghe như đòi nợ.

## Video 3: "Push back" có hai nghĩa (g034, g020)

```
[0-4s]
KIỂU: mở đầu
NÓI: Họp với team nước ngoài, nghe {push back} thì hiểu sao?
CHỮ: push back = ?

[4-12s]
NÓI: {Can we push back the meeting?} Là xin dời lịch họp.
KIỂU: hội thoại
CHỮ: Minh: Can we push back the meeting?
CHỮ: Anna: Sure, how about Friday?

[12-21s]
NÓI: Nhưng {The team pushed back on the plan,} là cả team phản đối cái plan đó.
CHỮ: The team pushed back on the plan.
CHỮ: → phản đối

[21-28s]
NÓI: Cùng một cụm, khác nghĩa hoàn toàn. Phải nghe cả câu mới biết.
KIỂU: danh sách
CHỮ: push back:
CHỮ: push back the meeting → dời lịch
CHỮ: push back on the plan → phản đối
```
**Caption:** Một cụm, hai nghĩa ngược nhau.

## Video 4: Check in khách sạn (g005, g027)

```
[0-4s]
KIỂU: mở đầu
NÓI: Tới quầy lễ tân khách sạn, câu đầu tiên gần như chắc chắn là câu này.
CHỮ: Ở quầy lễ tân…
CẢNH: Nếu được, quay ở sảnh khách sạn hoặc quán cà phê

[4-12s]
NÓI: {Hi, I'd like to check in. I have a reservation.}
KIỂU: hội thoại
CHỮ: Bạn: Hi, I'd like to check in. I have a reservation.
CHỮ: Lễ tân: Sure, may I have your name?

[12-21s]
NÓI: Họ đưa tờ giấy mà không chắc có phải điền không thì hỏi: {Do I need to fill this out?}
KIỂU: hội thoại
CHỮ: Lễ tân: Here's the form.
CHỮ: Bạn: Do I need to fill this out?

[21-27s]
KIỂU: kết
NÓI: Thuộc hai câu này là đỡ đứng ú ớ trước quầy.
CHỮ: check in · fill out
```
**Caption:** Hai câu ở quầy lễ tân. [chuyện của bạn: lần đi du lịch bị ú ớ, nếu có]

## Video 5: Gọi cà phê mang đi (g016, g008)

```
[0-4s]
NÓI: Gọi cà phê mang đi ở nước ngoài, đừng nói cả câu dài thế này nha.
CHỮ: "I want to buy one coffee take away please" (dài quá)
CẢNH: Cầm ly cà phê

[4-11s]
NÓI: {Can I get an iced latte to go?} Vậy là đủ.
KIỂU: sai đúng
CHỮ: ✗ I want to buy one coffee take away please.
CHỮ: ✓ Can I get an iced latte to go?

[11-21s]
NÓI: Còn rủ bạn lâu không gặp đi cà phê, thì {Let's grab a coffee and catch up.} Nghe tự nhiên hơn {Let's drink coffee} nhiều.
KIỂU: sai đúng
CHỮ: ✗ Let's drink coffee.
CHỮ: ✓ Let's grab a coffee and catch up.

[21-26s]
KIỂU: kết
NÓI: {To go, catch up.} Lưu lại đi cà phê là dùng liền.
CHỮ: to go · catch up
```
**Caption:** Gọi cà phê và rủ bạn đi cà phê, nói sao cho tự nhiên.

## Video 6: "Look forward to" + V-ing (g014, g003)

```
[0-4s]
NÓI: Lỗi này gặp hoài trong email: {I look forward to meet you.}
KIỂU: thư
CHỮ: Tới: anna@client.com
CHỮ: ✗ I look forward to meet you.

[4-14s]
NÓI: Đúng là {I look forward to meeting you.} Vì "to" ở đây là giới từ, nên sau nó là V-ing.
KIỂU: sai đúng
CHỮ: ✗ I look forward to meet you.
CHỮ: ✓ I look forward to meeting you.
CHỮ: to là giới từ → V-ing

[14-23s]
NÓI: Còn ai xin lỗi vì gửi file trễ, rep một câu cho nhẹ: {No worries, send it when you can.}
KIỂU: tin nhắn
CHỮ: Đồng nghiệp: Sorry, the file will be late!
CHỮ: No worries, send it when you can.

[23-28s]
KIỂU: kết
NÓI: {Look forward to} cộng V-ing. Nhớ là hết sai.
CHỮ: look forward to + V-ing
```
**Caption:** Lỗi email gặp hoài: look forward to.

---

## Ghi chú

- **Không link trong video và caption.** Link (`lexica.cortexlearn.app/?src=tt` cho TikTok, `?src=yt` cho YouTube) để ở bio, hoặc trả lời khi có người hỏi.
- **Mốc giây là ước lượng** theo tốc độ nói ~2,5 từ/giây. Quay xong thấy lệch thì sửa mốc trong dashboard rồi tải lại file phụ đề.
- **Chưa quyết định đăng video ở đâu.** Kế hoạch đã chốt vẫn là bài viết trên Facebook group. Video ngắn có thể đăng Facebook Reels, TikTok, YouTube Shorts; chọn nơi nào thì ghi vào Sổ quyết định.
