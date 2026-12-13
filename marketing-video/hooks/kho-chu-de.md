# Kho chủ đề video kiến thức

Cách dùng: nói "làm chủ đề #N" (hoặc "làm tiếp cái kế tiếp") thì dựng đúng mục đó. Đổi trạng thái sau mỗi lần làm.
Quy ước chung: dọc 1080x1920, 60fps, không tiếng, nhịp chậm 30% (`SLOW=1.3`), giọng đồng nghiệp với đồng nghiệp, không giảng giải, kết bằng câu chốt + logo.
Ghi chú kiểm chứng: nội dung do Claude viết từ trí nhớ, cần founder/người bản xứ kiểm trước khi đăng.

| # | Dạng | Lỗi → đúng | Lý do (ý chính) | Trạng thái |
|---|---|---|---|---|
| 0 | Động từ ôm sẵn giới từ | discuss about → discuss (+ mention about) | VN "thảo luận về", EN đã gói nghĩa | ĐÃ DỰNG: bai-discuss-about-1080x1920.mp4 |
| 1 | Động từ ôm sẵn giới từ | marry with / contact with → marry / contact | VN "kết hôn với", "liên lạc với" | chưa làm, chờ kiểm chứng |
| 2 | Người nhận | explain me this → explain this to me | VN "giải thích cho tôi"; EN cần "to" (cùng nhóm suggest, say) | chưa làm, cần người bản xứ kiểm |
| 3 | Chữ thừa | return back, repeat again → return, repeat | VN "quay lại", "lặp lại" | chưa làm |
| 4 | Đổi nghĩa | attend to the meeting → attend the meeting | "attend to" = lo/xử lý, không phải tham dự | chưa làm, cần người bản xứ kiểm |
| 5 | "to" là giới từ | looking forward to meet → to meeting | thấy "to" tưởng "để"; mẹo thay bằng it | ĐÃ DỰNG: bai-to-looking-forward-to-meeting-1080x1920.mp4 |

## Tầng 2: sâu và lạ hơn (cách nghĩ khác nhau giữa hai ngôn ngữ)
| # | Chủ đề | Điểm lạ | Ví dụ | Trạng thái |
|---|---|---|---|---|
| 6 | Feedback không đếm được | VN đếm "một lời góp ý"; EN coi là một khối | feedbacks / an advice / informations sai; some feedback, a piece of advice | ĐÃ DỰNG: bai-feedback-khong-dem-duoc-1080x1920.mp4 |
| 7 | "The" = người nghe đã biết | VN không có mạo từ | I found a bug / The bug is in... | ĐÃ DỰNG: bai-the-nguoi-nghe-da-biet-1080x1920.mp4 |
| 8 | Người Anh nói giảm, nghĩa đảo | Chỉ đúng với tiếng Anh kiểu Anh, phải ghi rõ phạm vi, không phóng đại | I'll bear it in mind; That's quite interesting | chưa làm, cần kiểm chứng |
| 9 | Yes/No theo sự thật, không theo câu hỏi | "Nhiều người Việt" trả lời theo kiểu đồng ý với câu hỏi; không nói "người Việt" nói chung | Don't you like it? - No = mình không thích | chưa làm, cần kiểm chứng |
| 10 | "Làm" = do/make/take/have | VN một chữ, EN chọn theo cụm đi kèm | make a decision, take a break | ĐÃ DỰNG: bai-lam-do-make-take-have-1080x1920.mp4 |
| 11 | Câu tiếng Anh bắt buộc có chủ ngữ | VN bỏ chủ ngữ thoải mái | Is raining sai; It's raining | chưa làm |

Kiểu khác (đã đề xuất, chưa làm): Cộc hay lịch sự; Viết lại cho tự nhiên (trước/sau); Nói gọn lại (look into, find out); Nói thế nào khi...; Hai chữ, hai nghĩa.

Khung 5 cảnh: (1) câu chat có lỗi, tô đỏ (2) đối chiếu tiếng Việt cho thấy lỗi có lý do (3) ví dụ thứ hai cùng kiểu (4) câu sửa gọn (5) câu chốt + logo.
Nguồn dựng: lessons.html (thêm cảnh theo mẫu h3s1..h3s4), render: `PAGE=lessons.html SLOW=1.3 node render.mjs <hook> all <từ> <đến>`.

Khuôn dựng mới: lesson.html (điền nội dung trong TOPICS, mỗi cảnh là chat/cards/fix). Render: `PAGE=lesson.html SLOW=1.5 node render.mjs <tên chủ đề> all <từ> <đến>`. Chủ đề cũ #0 và #6 nằm ở lessons.html.
