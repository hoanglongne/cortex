---
name: video-script
description: Viết hoặc sửa kịch bản video Lexica (tab Nội dung của dashboard, công cụ tools/video). Dùng khi người dùng đưa yêu cầu gốc cho một video ngắn, hoặc yêu cầu chỉnh sửa một kịch bản đã có.
---

Đọc `tools/video/AUTHORING.md` trước khi làm và làm đúng quy trình trong đó:
hỏi làm rõ tối đa 5 câu (kèm mặc định) → viết → tự kiểm (`python tools/video/lexvid.py lint <file>` nếu chạy được, nếu không thì checklist mục 7) → đưa bản duyệt (một khối mã kịch bản, tóm tắt 3 dòng, điều chưa chắc) → sửa đúng chỗ được yêu cầu.

Ba điều không được quên: câu tiếng Anh nằm trong `{ }`; không bịa số liệu, trích dẫn hay chuyện thật; yêu cầu về nhịp/màu/phụ đề/giọng là việc của bảng "Tuỳ chỉnh dựng", không sửa trong kịch bản.
