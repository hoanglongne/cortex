# Chơi: phân tích 16 game hiện có (issue #220, giai đoạn 1)

Ngày: 2026-12-08. Chỉ đọc mã, **chưa có số liệu dùng thật** (không truy cập được PostHog từ môi trường làm việc). Mục "Đo" ở cuối nói rõ cần kéo số gì. Mọi kết luận về game nào "chán" hay "bị bỏ" dưới đây là suy ra từ cấu trúc, cần số liệu xác nhận trước khi bỏ game nào.

Nền: `docs/LEXICA_GAMES_PLAN.md` (30/10) đã gộp bảy game cũ và làm lại thành 16 game ở `/play`. Tài liệu này xét bản hiện tại.

## 1. Có gì

Mọi game dùng từ **đã học** (tối thiểu 6 từ, `usePool.ts`), ghi kết quả vào lịch ôn khi ván kết thúc (`Over` → `applyGame`: từ sai quay lại ôn, từ đúng tính một lần nhớ), và tính một ván vào mục tiêu ngày. Một ván bỏ giữa chừng **không ghi gì** (chỉ ghi ở màn kết thúc).

| Game | Vòng chơi | Điều khiển người chơi quay lại | Phần thưởng | Độ khó | Dạy được gì |
|---|---|---|---|---|---|
| Chớp (blitz) | 60 giây, chọn 1 trong 4 (nghĩa hoặc điền cụm), đúng liền nhân điểm | Điểm cao nhất | Điểm | Cố định | Nhận biết nghĩa |
| Thám tử từ (detective) | 4 nghi phạm, manh mối mở dần, ít manh mối nhiều điểm | Suy luận | Điểm | Cố định | Hình thức từ, nghĩa |
| Từ nói dối (liar) | 4 cụm, 1 cụm bị tráo từ, bắt nó | Bắt lỗi | Điểm | Cố định | Dùng từ trong cụm |
| Nghe và bắt từ (listen) | Nghe một từ, chọn chữ đúng (4 đáp án) | Nghe | Điểm | Cố định | Âm → chữ |
| Điền đoạn (cloze) | Câu thật từ bài đọc, điền chỗ trống (4 đáp án) | Không | Điểm | Cố định | Từ trong ngữ cảnh |
| Nâng cấp câu (upgrade) | Chọn cách nói trang trọng nhất | Không | Điểm | Cố định | Mức trang trọng (Writing) |
| Ghép (match) | Lật 12 thẻ ghép 6 cặp từ-nghĩa, combo, thưởng tốc độ | Kỷ lục thời gian | Điểm | Cố định | Nghĩa |
| Gõ (spell) | Thấy nghĩa và chữ đầu, gõ cả từ | Không | Điểm | Gợi ý chữ khi sai | Chính tả |
| Nối chuỗi (chain) | Từ sau bắt đầu bằng chữ cuối từ trước, đấu máy, điều kiện thêm dần | Đua với máy | Điểm | Tăng theo lượt | Vốn từ rộng (không nhất thiết từ đã học) |
| Hành trình (run) | 7 tầng, mỗi tầng chọn 1 trong 2 cửa (đánh, kho báu, nghỉ), di vật đổi luật | **Có biến thể mỗi ván** | Điểm, di vật | Tăng theo tầng | Câu hỏi trộn |
| Mưa từ (rain) | Nghĩa rơi, gõ từ để phá, tăng tốc, từ vàng | Có biến thể (từ vàng) | Điểm | Tăng theo cấp | Gõ nhanh |
| Trùm cuối (boss) | 12 câu, đúng nhanh gây đau, chuỗi đúng ra đòn mạnh, 3 tim | Có (đòn chí mạng, khiên) | Điểm | Ba pha tăng dần | Câu hỏi trộn |
| Bẫy chữ (grid) | Tìm 5 từ giấu trong lưới 4×4 từ nghĩa | Bảng mới mỗi ván | Điểm (từ dài nhiều điểm) | Cố định | Chính tả, nghĩa |
| Nghe chép (dictate) | Nghe câu, gõ lại, chọn tốc độ | Nhanh thì nhân điểm | Điểm | Chọn tốc độ | Nghe hiểu |
| Nghe và điền (fill) | Nghe đoạn ngắn, điền chỗ trống | Không | Điểm | Cố định | Nghe hiểu |
| Âm nối, âm rút (linked) | Gonna, wanna, a nice day: chọn câu đầy đủ | Không | Điểm | 15 mẫu có sẵn | Phát âm nối (**không ôn từ nào**) |

Phần thưởng ngoài điểm: hầu như không có. Mục tiêu ngày là **một ván** (`GAME_GOAL = 1`) và chỉ hiện ở trang Chơi, không nối với chuỗi ngày hay phiên Hôm nay. Điểm lưu 14 ngày, mỗi game một thang, không so được với nhau. Không có bảng xếp hạng bạn bè, không có mở khoá, không có nhiệm vụ tuần.

## 2. Vì sao "vô thưởng vô phạt" (từ cấu trúc)

1. **Lõi trùng nhau.** Tám game (Chớp, Thám tử, Nói dối, Nghe bắt từ, Điền đoạn, Nâng cấp, Trùm, Hành trình) cuối cùng là "chọn một trong bốn" trên cùng bộ sinh câu hỏi `rounds.ts`. Vỏ khác nhau, hành động người chơi như nhau.
2. **Không có lý do chơi lại ngày mai.** Chỉ có điểm và mục tiêu 1 ván/ngày, cái mục tiêu quá thấp nên không kéo thêm lượt chơi (một ván bất kỳ là đạt).
3. **Không có tiến triển.** Trong một ván có chút tiến triển (Hành trình, Trùm), nhưng sang ván sau mọi thứ về 0. Không mở thêm gì, không có trình độ người chơi.
4. **Ít bất ngờ.** Chỉ Hành trình (di vật), Mưa từ (từ vàng), Trùm (đòn chí mạng) có yếu tố ngẫu nhiên có ý nghĩa. Các game còn lại: câu hỏi mới nhưng cơ chế y hệt.
5. **Độ khó không theo người chơi.** Không game nào chọn từ yếu của mình nhiều hơn (không dùng `hardWords`), cũng không tăng độ khó theo kết quả những ván trước.
6. **Mất tiến trình khi thoát.** Ghi vào ôn chỉ xảy ra ở màn kết thúc.
7. **Không gắn với Buddy, bạn học hay thống kê.** Không có điểm tuần so với bạn, không có thách đấu.

## 3. Phát hiện cụ thể cần kiểm: người học Giao tiếp có thể gặp game rỗng

Giao tiếp là nhánh mặc định cho người mới. Bộ Giao tiếp đi kèm app là 473 thẻ, **hầu hết là cụm nhiều từ**, nhưng nhiều game chỉ nhận từ đơn thuần chữ cái:
- Mưa từ (`rain.ts` `typable`), Bẫy chữ (`grid.ts`), Thám tử từ (`rounds.ts` dòng 140) lọc `^[a-z]+$` và độ dài 3–10 (6 với Bẫy chữ).
- Trong 473 thẻ Giao tiếp chỉ **2 thẻ** qua được bộ lọc này ("speaking", "cheers").

**Đã chạy thử bằng mã thật** với cả 473 thẻ Giao tiếp làm bộ từ đã học: Mưa từ chỉ có **2 từ** để thả (ván kết thúc sau vài giây), Bẫy chữ chỉ đặt được **1 từ** (cần 5), Thám tử từ cho **0 câu** (hiện "Chưa đủ từ để chơi game này"). Chưa xem trên màn hình thật. Hai game này lại nằm trong nhóm "Thử thách hôm nay" mà trang Chơi chọn xoay vòng (`CHALLENGE = run, rain, boss, grid`), nên khoảng một nửa số ngày, mục đầu tiên người học Giao tiếp nhìn thấy gần như không chơi được. (Người học có lẫn từ đơn của nhánh Chứng chỉ ít bị hơn.) Đây là việc nên kiểm đầu tiên.

## 4. Giữ, sửa, bỏ (tạm thời, chờ số liệu)

| Quyết định tạm | Game | Lý do |
|---|---|---|
| **Sửa gấp (bug)** | Mưa từ, Bẫy chữ, Thám tử | Không hợp cụm (mục 3). Hoặc chặn khỏi danh sách khi pool không đủ từ đơn, hoặc cho game dùng cụm (Mưa từ gõ cả cụm, Thám tử bỏ manh mối chữ đầu). |
| **Giữ, là lõi** | Hành trình, Trùm cuối | Có tiến triển trong ván và bất ngờ. Là chỗ nên đầu tư vòng lặp dài (di vật qua nhiều ván, độ khó theo trình). |
| **Giữ, sửa nhỏ** | Chớp, Ghép, Gõ | Nhanh, hợp với "nhiều từ đến hạn ôn". Cần độ khó theo từ yếu. |
| **Cân nhắc gộp** | Nghe và bắt từ, Điền đoạn, Nâng cấp câu, Từ nói dối | Cùng lõi "chọn 1 trong 4". Có thể là các "kiểu câu" trong một game có tiến triển thay vì bốn mục rời. |
| **Giữ vì độc đáo** | Nghe chép, Nghe và điền, Nối chuỗi, Âm nối | Hành động khác hẳn (gõ theo tai, nghe điền, luật chữ cuối). Âm nối cần thêm ôn từ. |

Chưa nên bỏ game nào cho tới khi có tỉ lệ chơi tới cuối (mục 6).

## 5. Thiếu loại trò nào

- **Trò theo lượt dài hạn**: tiến triển qua nhiều ngày (di vật, cấp độ, bộ sưu tập) thay vì mỗi ván về 0.
- **Trò cho cụm và câu** (Giao tiếp): sắp xếp từ thành câu, chọn đáp lại trong tình huống, nghe rồi chọn câu đáp. Hiện hầu như không có.
- **Chơi với bạn**: thách đấu cùng bộ câu hỏi (từng làm bằng `duel`, đã dọn), bảng điểm tuần với bạn học, Nối chuỗi chơi đôi (đang ở #100).
- **Từ yếu có chủ đích**: một "lượt sửa sai" lấy toàn từ hay sai.
- **Mục tiêu ngày đo lượng, không chỉ có hay không**: ví dụ ôn được N từ qua game.

## 6. Đo: cần kéo từ PostHog

Sự kiện đã có: `game_start` (`game`, `round`; `round` > 0 là "Chơi lại") và `game_finish` (`game`, `score`, `right`, `total`). Cần ít nhất 2 tuần dữ liệu.

1. **Tỉ lệ chơi tới cuối** theo game: số `game_finish` / số `game_start` (cùng `game`, lượt đầu `round = 0`).
2. **Chơi lại**: số `game_start` có `round > 0` / số `game_start` có `round = 0`, theo game.
3. **Lượt chơi theo người**: số ván trên người dùng hoạt động, và tỉ lệ người chơi ≥1 ván trong tuần.
4. **Điểm và độ chính xác** (`right / total`) theo game: phát hiện game quá dễ (≈100%) hoặc quá khó.
5. **Người học Giao tiếp vs Chứng chỉ**: tách các số trên theo nhánh (cần thêm thuộc tính nhánh vào sự kiện; hiện chưa có) và riêng **Mưa từ, Bẫy chữ, Thám tử** để xác nhận mục 3.
6. **Bỏ giữa chừng**: `game_start` mà không có `game_finish` cùng phiên.

Thiếu hai thứ để phân tích sâu hơn: thuộc tính `branch` và thời lượng ván trên `game_finish`, và cả sự kiện thoát giữa chừng (`game_abandon`). Thêm ba thứ này là việc nhỏ, nên làm trước khi chờ dữ liệu.

## 7. Nguyên tắc đề xuất cho giai đoạn 2 (chờ duyệt)

1. **Chơi là học**: giữ cơ chế ghi vào ôn như hiện tại, nhưng ghi ngay mỗi câu (không đợi hết ván).
2. **Mỗi game một hành động khác nhau**, không chỉ đổi vỏ của "chọn 1 trong 4".
3. **Có tiến triển qua các ván** (di vật, cấp độ, bộ sưu tập) và mục tiêu ngày đo bằng số từ ôn được.
4. **Có độ khó thích ứng**: từ yếu xuất hiện nhiều hơn, độ khó tăng khi chơi tốt.
5. **Hợp nhánh**: mọi game hoạt động với cụm cho người học Giao tiếp; có game riêng cho tình huống.
6. **Có bất ngờ** nhưng nhẹ: từ vàng, sự kiện ngẫu nhiên, thử thách ngày.
7. **Gắn với Buddy**: điểm tuần so với bạn, chia sẻ kỷ lục, thách đấu một bộ câu hỏi.

## 8. Việc đề xuất làm tiếp và cần bạn duyệt

1. **Sửa bug mục 3** (nhỏ): trang Chơi không hiện hoặc không chọn game không đủ từ hợp lệ; và chọn "Thử thách hôm nay" từ game chơi được. Có thể làm ngay.
2. **Thêm đo** (nhỏ): `branch`, thời lượng, `game_abandon`. Làm ngay.
3. **Chờ 2 tuần** số liệu rồi quyết gộp hoặc bỏ game.
4. Giai đoạn 3 (chia lô) làm sau khi bạn duyệt nguyên tắc ở mục 7.

Câu hỏi cho bạn:
- Đồng ý nguyên tắc mục 7 không, và muốn ưu tiên vòng lặp dài hạn (mục 5 đầu tiên) hay trò cho cụm Giao tiếp?
- Có cho làm ngay hai việc nhỏ (sửa game rỗng, thêm đo)?
