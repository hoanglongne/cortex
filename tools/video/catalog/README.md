# Thư viện cảnh

Mỗi kiểu cảnh một ảnh mẫu (khung 9:16, chụp lúc cảnh đã hiện đủ). Trong kịch bản, viết dòng `KIỂU:` rồi các dòng `CHỮ:` như cột bên phải. Cách viết đầy đủ: `../README.md`.

_Tạo lại: `cd tools/video/studio && node catalog.mjs --phone <video quay app>.mp4`._

## (không ghi) `card`

<img src="card.png" width="270" alt="card">

```
CHỮ: Running late,
CHỮ: be there in 15.
```

## mở đầu `title`

<img src="title.png" width="270" alt="title">

```
KIỂU: mở đầu
CHỮ: Kẹt xe, nhắn sếp sao?
CHỮ: 2 câu là đủ
```

## tin nhắn `chat`

<img src="chat.png" width="270" alt="chat">

```
KIỂU: tin nhắn
CHỮ: Sếp: Where are you?
CHỮ: ✗ I'm so sorry for the inconvenience…
CHỮ: ✓ Running late, be there in 15.
```

## thư `email`

<img src="email.png" width="270" alt="email">

```
KIỂU: thư
CHỮ: Tới: anna@client.com
CHỮ: Tiêu đề: Next week
CHỮ: ✗ I look forward to meet you.
CHỮ: ✓ I look forward to meeting you.
```

## hội thoại `dialog`

<img src="dialog.png" width="270" alt="dialog">

```
KIỂU: hội thoại
CHỮ: Lễ tân: Here's the form.
CHỮ: Bạn: Do I need to fill this out?
```

## sai đúng `wrong-right`

<img src="wrong-right.png" width="270" alt="wrong-right">

```
KIỂU: sai đúng
CHỮ: ✗ I very like it.
CHỮ: ✓ I really like it.
CHỮ: very không đứng trước động từ
```

## danh sách `list`

<img src="list.png" width="270" alt="list">

```
KIỂU: danh sách
CHỮ: 3 cách báo trễ:
CHỮ: Running late
CHỮ: Heads up
CHỮ: Be there in 15
```

## hình `illustration`

<img src="illustration.png" width="270" alt="illustration">

```
KIỂU: hình
CHỮ: ket-xe.svg
CHỮ: Kẹt xe, sắp trễ họp
```

## kết `outro`

<img src="outro.png" width="270" alt="outro">

```
KIỂU: kết
CHỮ: running late · heads up
CHỮ: Lưu lại, dùng liền
```

## (lệnh demo) `phone`

<img src="phone.png" width="270" alt="phone">

```
node studio/record.mjs flows/bat-dau.ts
python lexvid.py demo out/bat-dau.flow.json
```
