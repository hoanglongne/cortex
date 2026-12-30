# Chơi: thiết kế lại cho có chiều sâu và có chất riêng (issue #220, giai đoạn 2)

Ngày: 2026-12-08. Đọc cùng `docs/LEXICA_GAMES_AUDIT.md` (giai đoạn 1, phân tích 16 game hiện có).

Đây là bản thiết kế, chưa phải code. Mọi con số (điểm, tỉ lệ, thời lượng) là điểm xuất phát để thử, không phải kết quả đo. Phần nào là phán đoán của mình thì ghi rõ.

---

## 0. Tóm tắt một trang

**Chẩn đoán.** 16 game hiện tại phần lớn là bản sao của Quizlet và Kahoot: Ghép (Quizlet Match), Mưa từ (Quizlet Gravity), Chớp (Kahoot), cộng tám game "chọn 1 trong 4" đổi vỏ. Mỗi game đúng một hành động, chơi xong là hết, ván sau về 0. Không có quyết định nào đáng nghĩ, không có gì tích lại, không có gì của riêng Lexica. "Vô thưởng vô phạt" là đúng nghĩa đen: không thưởng gì đáng giữ, không mất gì đáng sợ.

**Đề xuất.** Một game chính có chiều sâu, **Chợ Đêm**, và gom các game cũ làm "loại khách" bên trong nó. Giữ lại vài bài luyện nhanh có hành động thật sự khác nhau.

**Chợ Đêm trong một câu.** Bạn dọn một sạp ở chợ đêm. Hàng trên sạp là **chính những từ bạn đã học** (thẻ sưu tầm của bạn), và khách đến hỏi mua bằng thứ tiếng chêm Việt–Anh. Bạn phải nhớ ra từ để bán. **Từ sắp quên bán được giá cao nhất.**

**Vì sao đây là chất riêng của Lexica, không bê từ đâu về:**
1. **Hàng là từ của bạn.** Mỗi người một bộ bài khác nhau, lớn lên theo việc học. Album, ấn bản Holo, chủ đề đều có chỗ dùng trong game.
2. **Khách nói tiếng chêm, rồi tiếng Anh dần.** Đầu đêm khách nói "Cho chị một bó rau, nhưng phải *fresh* nha". Về khuya khách nói hẳn tiếng Anh. Đây là nguyên tắc số 3 của Lexica ("tiếng Việt rút dần", `docs/LEXICA_DIRECTION.md`) biến thành nhịp của một ván chơi.
3. **Chợ đêm là nền tối.** Hướng thiết kế B đã chọn nền tối làm mặc định, khối màu phẳng, viền đen, bóng lệch. Đèn lồng, bảng hiệu sạp, thẻ từ nghiêng là những thứ đã có sẵn trong ngôn ngữ hình ảnh đó.
4. **Luật học nằm trong luật chơi, không dán bên ngoài.** Từ yếu đáng giá hơn, nên người chơi muốn tối đa điểm sẽ tự giữ từ yếu trên sạp. Đó chính là ôn đúng lúc theo khoa học trí nhớ.

**Thứ tự làm.**
- **P0:** sửa game rỗng cho người học Giao tiếp, thêm đo. Làm ngay.
- **P1:** "Đêm thử", bản nhỏ nhất của Chợ Đêm, chạy thử 2 tuần với tiêu chí dừng rõ.
- **P2:** đủ luật, khách quen, phiên chợ chung với bạn. Chỉ làm khi P1 đạt.
- **P3:** dọn game cũ.

---

## 1. Phân tích sâu: điều gì làm một game học từ đáng chơi

### 1.1 Người ta quay lại game vì ba vòng lặp

| Vòng | Thời lượng | Câu hỏi người chơi tự hỏi | Lexica hiện có |
|---|---|---|---|
| **Khoảnh khắc** | vài giây | "Mình chọn gì bây giờ?" | Có, nhưng lựa chọn luôn là đúng hoặc sai, không có cân nhắc |
| **Ván** | 5–10 phút | "Ván này mình chơi theo hướng nào?" | Chỉ Hành trình và Trùm có chút hướng đi |
| **Dài hạn** | ngày, tuần | "Lần sau mình mở được gì, đi tới đâu?" | **Không có** |

Một game có chiều sâu cần cả ba vòng. Lexica mới có vòng thứ nhất, và ở dạng nghèo nhất (một đáp án đúng, không có đánh đổi).

### 1.2 Chiều sâu đến từ đâu

Đọc các game cùng thể loại được chơi lại nhiều (Slay the Spire, Balatro, Into the Breach, cả Tiến lên), chiều sâu đến từ cùng một nhóm cấu trúc:
- **Đánh đổi.** Không có lựa chọn tốt nhất hiển nhiên: dùng lá bài mạnh bây giờ hay giữ cho combo sau.
- **Cộng hưởng (synergy).** Hai thứ bình thường đặt cạnh nhau thành mạnh. Người chơi tự phát hiện, và cảm giác "mình nghĩ ra" là phần thưởng lớn nhất.
- **Ngẫu nhiên có quyền xử lý.** Bài chia ngẫu nhiên, nhưng người chơi luôn có cách xoay xở (đổi bài, bỏ bài, chọn đường).
- **Xây dựng qua ván.** Bộ bài, đồ vật, luật mới thay đổi cách chơi những ván sau.
- **Rủi ro mình tự chọn.** Mạo hiểm để được nhiều hơn, và thua vì quyết định của mình, không vì xui.

Game hiện tại của Lexica không có cấu trúc nào trong năm cấu trúc trên, trừ chút ngẫu nhiên ở Hành trình.

### 1.3 Ràng buộc từ khoa học học tập (không được phá)

Đây là những kết quả kinh điển, đã được lặp lại nhiều lần (testing effect của Roediger và Karpicke; "desirable difficulties" của Bjork; hiệu ứng giãn cách trong các tổng hợp của Cepeda và cộng sự):
1. **Tự nhớ ra (recall) giúp nhớ lâu hơn nhận ra (recognition).** Chọn 1 trong 4 là nhận ra. Gõ hoặc nói ra từ là tự nhớ. Game hiện tại gần như toàn nhận ra.
2. **Ôn lúc sắp quên là hiệu quả nhất.** Ôn từ đang nhớ chắc gần như không thêm gì. Game hiện tại lấy ngẫu nhiên trong từ đã học, không quan tâm từ nào sắp quên.
3. **Khó vừa phải thì nhớ lâu hơn**, kể cả khi lúc chơi thấy mình làm kém hơn.
4. **Gặp từ trong nhiều ngữ cảnh khác nhau** giúp dùng được từ ngoài đời.

Và một rủi ro cần tránh: phần thưởng cho tốc độ hơn độ chính xác dạy người chơi đoán bừa. Chớp hiện đang thưởng tốc độ.

### 1.4 Ràng buộc từ chính Lexica

- **"Vui để quay lại, không vui thay cho học"** (nguyên tắc 5). Phiên Hôm nay vẫn là đường chính. Game không được thành chỗ trốn bài.
- **Phần thưởng chỉ đến từ việc nhớ thật, không phạt việc chưa biết** (`docs/LEXICA_ENGAGEMENT_SPEC.md`). Mọi rủi ro trong game chỉ áp lên từ đã học.
- **Không tiền thật, không bán may mắn.** Không thêm tiền tệ dài hạn mới. Kinh tế dài hạn đã có (Hộp, Bụi, Vé, Băng), không làm lạm phát nó.
- **Hướng thiết kế B:** phẳng, viền đen, bóng lệch, mỗi màn một khối xanh chanh, vàng cho phần thưởng.
- **Chạy offline** (app đóng gói tĩnh), nên luật chơi phải là hàm thuần chạy trên máy.
- **Hai nhánh:** người học Giao tiếp có bộ toàn cụm từ. Mọi luật phải chạy được với cụm (bài học từ giai đoạn 1).

### 1.5 Vì sao không vá từng game

Vá Mưa từ cho nhanh hơn, thêm hiệu ứng cho Chớp thì vẫn là các bản Quizlet. Không có vòng lặp dài hạn thì không có lý do quay lại, dù từng ván có đẹp đến đâu. Phải có **một** nơi để đầu tư sâu, và các game cũ trở thành nguyên liệu cho nơi đó.

---

## 2. Chợ Đêm

### 2.1 Bối cảnh và giọng

- **Nơi chốn:** một con phố chợ đêm. Mỗi ván là **một đêm bán hàng**.
- **Bạn:** chủ một sạp nhỏ. Hàng trên sạp là các **thẻ từ** của bạn, đúng mẫu thẻ trong Album (màu chủ đề, ấn bản, độ nghiêng `TILTS`).
- **Khách:** người qua đường, khách quen, và mỗi đêm một vị khách khó tính cuối giờ.
- **Giọng:** khách nói đúng giọng chợ, thân mật, đùa ("Bán cho em cái gì *affordable* thôi nha, cuối tháng rồi"). Khách chính là các câu chêm của thẻ (`scenario`) và tình huống của thẻ Giao tiếp (`situation`), không phải viết mới từ đầu.
- **Nhịp tiếng:** đầu đêm câu chêm một từ tiếng Anh; giữa đêm nửa Việt nửa Anh; về khuya khách nói hẳn tiếng Anh. Mức "về khuya" theo mức Núm vặn của người học, nên người mới không bị ngợp.

### 2.2 Một đêm diễn ra thế nào

```
Dọn sạp (chọn hàng) → Phiên 1: Chợ mở (4 khách) → Nhập hàng
→ Phiên 2: Đông khách (4 khách) → Nhập hàng
→ Phiên 3: Khuya (3 khách) → Khách khó tính → Đóng sạp (tổng kết)
```

Mục tiêu: 6–10 phút một đêm. Mỗi phiên có một **mức doanh thu** phải đạt; thiếu thì mất một **Uy tín**. Có 3 Uy tín; mất hết thì chợ tan sớm (vẫn được tổng kết và ghi ôn).

### 2.3 Sạp và tay bài

- **Bộ hàng của đêm** gồm khoảng 20 thẻ rút từ từ đã học. Cách rút là phần học quan trọng nhất:
  - khoảng 60% là từ **sắp quên** (khả năng còn nhớ hôm nay khoảng 0,6–0,9 theo mô hình người học, ưu tiên từ đến hạn ôn);
  - 30% từ đang vững, để có combo;
  - 10% từ yếu nhất (dễ sai, nhiều điểm).
- **Trên tay** luôn có 5 thẻ. Bán xong lá nào thì rút lá khác.
- **Mặt thẻ theo tầng nhớ.** Từ mới qua tầng "nhận ra" thì thẻ hiện **mặt tiếng Anh**. Từ đã mở tầng "tự nhớ lại" thì thẻ hiện **mặt tiếng Việt**, và muốn bán phải tự nói hoặc gõ ra tiếng Anh. Càng học, sạp càng "lật mặt" sang tiếng Việt, tức là game tự khó lên đúng theo trình của bạn.

### 2.4 Khách hỏi mua gì (đơn hàng)

Hai loại đơn, đây là chỗ tạo ra lựa chọn thật:

**Đơn theo tính chất.** Khách không hỏi một từ cụ thể mà hỏi kiểu hàng:
- "Lấy cho chị hai món đồ ăn" (2 thẻ chủ đề Ăn uống);
- "Có gì để nói với sếp không?" (thẻ chủ đề Công sở, hoặc thẻ có mức trang trọng cao);
- "Một câu xin lỗi cho lịch sự" (cụm Giao tiếp nhóm xin lỗi).

Bạn chọn **những thẻ nào** trên tay để bán (đây là quyết định), rồi **chứng minh** từng thẻ (đây là phần ôn).

**Đơn theo yêu cầu.** Khách nói một câu chêm có chỗ trống hoặc một tình huống: "Năm nay xoài ___ lắm, cả xóm ăn không hết". Nếu thẻ đúng có trên tay, bạn bán nó. Nếu không có, bạn vẫn có thể **nói thẳng** ra từ đó từ trí nhớ: không cần thẻ, điểm gấp đôi. Đây là tự nhớ ra thuần túy, và là nước đi mạo hiểm có thưởng.

### 2.5 Chứng minh: phần ôn bên trong mỗi lần bán

Mỗi thẻ bán ra phải qua một bước chứng minh ngắn. Cách chứng minh quyết định giá:

| Cách | Hành động | Hệ số | Ghi vào mô hình người học |
|---|---|---|---|
| Chọn | Chọn nghĩa đúng trong 3 (thẻ mặt Anh) | ×1 | `recog` |
| Gõ | Gõ từ tiếng Anh từ nghĩa (thẻ mặt Việt) | ×1,5 | `recall` |
| Nói | Nói cụm trong tình huống (Giao tiếp, dùng luyện nói có sẵn) | ×2 | `produce` |

Sai thì thẻ **ế**: rời sạp cho hết đêm và quay lại ôn ngay (như sai trong ôn tập). Kết quả được ghi **ngay sau mỗi câu**, không đợi hết ván như game hiện tại.

### 2.6 Tính giá: luật làm nên chiều sâu

```
Giá một món = Giá gốc × Hệ số chứng minh × Hàng non × Ấn bản
Doanh thu một đơn = Tổng giá các món × Combo
```

- **Giá gốc:** theo độ khó của thẻ (mức trình độ).
- **Hàng non:** `1 + (1 − R) × 2`, trần ×2, trong đó R là khả năng còn nhớ hôm nay. Một thẻ chỉ còn 50% khả năng nhớ được ×2; thẻ nhớ chắc gần ×1. **Đây là luật quan trọng nhất của cả thiết kế:** luật chơi và luật học cùng chỉ một hướng.
- **Ấn bản:** Thường ×1, Bạc ×1,1, Holo ×1,25, Huyền thoại ×1,5. Đủ để thấy thẻ đẹp có ích, không đủ để thay việc nhớ (nguyên tắc "hiếm là đẹp, không là lợi thế học tập lớn").
- **Combo** (mở dần qua các đêm, xem 2.9):
  - **Đồng màu:** 2+ thẻ cùng chủ đề trong một đơn, +50% mỗi thẻ thêm.
  - **Họ từ:** thẻ có chung gốc (`surgeryModule`, ví dụ *abundant* và *redundant* chung gốc *und-*), ×2. Người chơi phải biết gốc từ mới thấy combo, nên đây là kiến thức thật, không phải mẹo game.
  - **Đúng cặp:** thẻ được bán kèm một từ hay đi cùng nó (`collocations`), +30.
  - **Đủ câu:** với Giao tiếp, bán liền một chuỗi cụm thành một mẩu hội thoại hợp lý.

Đánh đổi xuất hiện tự nhiên: bán thẻ yếu bây giờ khi tay đang có combo đồng màu, hay giữ để chờ thẻ cùng gốc? Nói thẳng để lấy ×2, hay chọn cho chắc? Tất cả các câu hỏi đó đều dẫn người chơi tới việc ôn đúng từ cần ôn.

### 2.7 Nhập hàng (giữa các phiên)

Sau mỗi phiên, bạn được **tiền boa** (chỉ dùng trong đêm, hết đêm thì mất) và chọn 1 trong 3 thứ:
- **Bùa** (giống Joker của Balatro): đổi luật cho hết đêm.
- **Dọn sạp:** bỏ bớt 2 thẻ khỏi bộ hàng. Người chơi giỏi sẽ bỏ thẻ đã nhớ chắc vì giá thấp. Một lựa chọn rất "game", và cũng chính là ôn đúng chỗ.
- **Nhập thêm:** thêm 2 thẻ yếu vào bộ hàng (rủi ro hơn, giá cao hơn).

**Bùa khởi đầu** (P1 dùng 6, P2 mở rộng lên khoảng 20; tên Việt, vật quen ở chợ):

| Bùa | Tác dụng |
|---|---|
| Đèn lồng đỏ | Thẻ chủ đề được chọn đầu đêm ×1,5 |
| Bàn tính | Mỗi combo trong đêm cộng dồn +10% cho combo sau |
| Quạt mo | Khách kiên nhẫn hơn (thời gian chứng minh dài hơn) |
| Ấm trà | Hồi 1 Uy tín khi qua phiên |
| Phong bì đỏ | Đầu mỗi phiên nhận tiền boa ngẫu nhiên |
| Gương soi | Mỗi phiên một lần: hiện chữ cái đầu khi gõ |
| Chổi rơm | Mỗi phiên một lần: đổi cả tay bài |
| Mõ | Khách khó tính lộ yêu cầu trước một phiên |

### 2.8 Khách khó tính: gom game cũ vào đây

Mỗi đêm kết thúc bằng một vị khách khó tính. Phần lớn game cũ trở thành các vị khách này. Bộ sinh câu hỏi trong `rounds.ts` được dùng lại gần như nguyên.

| Khách | Lấy từ game cũ | Thử thách |
|---|---|---|
| Bà thám tử | Thám tử từ | Đoán từ qua manh mối mở dần, ít manh mối nhiều tiền |
| Tay buôn hàng giả | Từ nói dối | Bốn cụm, một cụm bị tráo từ. Bắt hàng giả |
| Sếp Tây | Nâng cấp câu | Chọn cách nói trang trọng nhất (hợp nhánh Chứng chỉ) |
| Nhà báo | Điền đoạn | Câu thật trong bài đọc, điền từ còn thiếu |
| Khách gọi điện | Nghe và bắt từ, Nghe và điền | Chỉ nghe, không thấy chữ |
| Người nước ngoài lạc đường | (mới, Giao tiếp) | Nói đúng cụm theo tình huống, có luyện nói |

Hành trình và Trùm cuối không mất đi: cấu trúc nhiều tầng, Uy tín và trùm cuối chính là khung của một đêm.

### 2.9 Vòng dài hạn: vì sao muốn mở sạp tối mai

1. **Mở luật dần.** Đêm đầu chỉ có đơn một món và cách chứng minh "chọn". Đêm 2 mở "gõ", đêm 3 mở đồng màu, đêm 5 mở họ từ, đêm 7 mở khách khó tính thứ hai... Người chơi học luật như học một trò chơi bài, không phải đọc hướng dẫn.
2. **Khách quen.** 3 nhân vật ở P2 (thêm dần lên khoảng 8), mỗi người gắn một chủ đề:
   - cô Ba bán xôi (Ăn uống);
   - anh xe ôm công nghệ (Đi lại);
   - chị trưởng phòng (Công sở).

   Bán đúng ý khách quen nhiều lần thì mở một mẩu chuyện của họ (đoạn hội thoại ngắn dùng cụm Giao tiếp, có thể lấy từ bài đọc dạng hội thoại có sẵn). Câu chuyện kéo dài qua nhiều đêm. Đây là móc giữ chân bằng tò mò, không bằng phần thưởng.
3. **Sạp lớn dần.** Bảng hiệu, đèn, mái che: mở bằng cột mốc (số đêm qua, khách quen kết thân, bộ Album đủ), không mua được. Hiện trên hồ sơ, chia sẻ được.
4. **Hạng sạp.** Một con số tăng giảm theo kết quả các đêm (kiểu Elo), quyết định mức doanh thu cần đạt. Game khó lên cùng người chơi, không bao giờ quá dễ hoặc quá khó lâu.
5. **Nối với kinh tế có sẵn, có trần.** Đóng sạp trọn đêm được tính vào nguồn Hộp, trong trần 3 Hộp/ngày đã có. Không tạo tiền tệ dài hạn mới. Hộp chỉ trao khi **đã xong phiên Hôm nay**, để game không thay đường học chính.

### 2.10 Chơi cùng bạn

- **Phiên chợ chung:** mỗi ngày một "hạt giống" chung cho mọi người (cùng khách, cùng sự kiện, cùng bùa được chào), nhưng mỗi người bán bằng bộ từ của mình. Điểm quy đổi theo hạng sạp để so được.
- **Bảng tuần với bạn học** (Buddy): chỉ bạn đã kết nối, không có bảng công khai cho người lạ.
- **Bóng hôm qua:** so đêm nay với đêm tốt nhất của chính mình (giống "đấu với chính mình hôm qua" đã có).
- Sau này: hai người bày sạp cạnh nhau, tranh khách (thời gian thực, gắn #100).

### 2.11 Một lượt chơi mẫu

> Phiên 2, tay bài: *feasible* (Công sở, mặt Việt "khả thi"), *abundant* (Ăn uống, mặt Anh), *redundant* (Công sở, mặt Việt "dư thừa"), *deadline* (Công sở, mặt Anh), *crave* (Ăn uống, mặt Việt "thèm").
>
> Khách: "Chị cần mấy món cho buổi họp sếp nha."
>
> Bạn có ba thẻ Công sở. Bán cả ba thì có combo đồng màu. Nhưng *redundant* đang ở mức nhớ 55% (hàng non ×1,9) và phải gõ (×1,5). Bạn còn nhớ *abundant* chung gốc *und-* với *redundant*, nên nếu giữ *redundant* lại đến đơn sau, bán cùng *abundant* sẽ được họ từ ×2.
>
> Bạn bán *feasible* và *deadline* lấy đồng màu, giữ *redundant* chờ đơn sau. Đơn kế: "Có gì nói về đồ ăn dư thừa không em?" Bạn bán *abundant* và gõ *redundant*. Đúng cả hai, được họ từ.

Mọi quyết định trong lượt này đều xoay quanh việc nhớ từ nào, từ nào đang yếu, từ nào chung gốc. Không có quyết định nào là mẹo tách rời khỏi tiếng Anh.

### 2.12 Hình và tiếng

- **Hình:** nền tối có sẵn làm trời đêm. Sạp là một khối phẳng viền đen; đèn lồng là hình tròn khối vàng. Khách là hình người khối phẳng tối giản, mỗi khách quen một màu và một vật nhận diện (nồi xôi, mũ bảo hiểm, cặp tài liệu). Không cần họa sĩ cho P1: làm bằng các khối có sẵn của hướng B. Thẻ trên tay dùng đúng thành phần thẻ từ của Album.
- **Đúng hệ màu:** đúng là khối xanh chanh (mỗi màn một khối), tiền và bùa là vàng, thẻ ế là ô trắng viền đỏ gạch ngang.
- **Tiếng:** tiếng chợ nền rất nhỏ (tắt được), tiếng bàn tính lách cách khi tính tiền, tiếng xu khi được boa. Rung nhẹ khi combo (đã có `haptics.ts`).
- **Chữ:** bảng hiệu sạp dùng tên người chơi ("Sạp của Long"), số tiền chạy kiểu bàn tính khi tổng kết.

---

## 3. Trang Chơi sau khi làm lại

| Nhóm | Nội dung | Vì sao giữ |
|---|---|---|
| **Chợ Đêm** (khối chính) | Đêm mới, Phiên chợ chung hôm nay, khách quen, sạp | Nơi duy nhất có chiều sâu |
| **Luyện nhanh** | Chớp (nhiều từ đến hạn, sửa để thưởng chính xác hơn tốc độ), Gõ (gộp Mưa từ làm một chế độ) | Ôn nhanh khi ít thời gian, hành động khác nhau |
| **Luyện nghe** | Nghe chép, Nghe và điền, Âm nối (thêm ôn từ) | Hành động riêng (nghe), không có trong Chợ Đêm ở mức sâu này |
| **Chơi với bạn** | Nối chuỗi | Trò chữ thuần, hợp chơi đôi (#100) |

**Rút khỏi trang Chơi** (sau khi có số liệu, xem mục 5):
- **Vào Chợ Đêm làm khách:** Thám tử từ, Từ nói dối, Nâng cấp câu, Điền đoạn, Nghe và bắt từ. **Hành trình** và **Trùm cuối** thành khung của một đêm.
- **Bỏ:** **Ghép** (lật thẻ chủ yếu luyện nhớ vị trí, không phải nhớ từ) và **Bẫy chữ** (tìm chữ trong lưới luyện dò chữ cái, không chạy được với cụm).

Từ 16 ô còn khoảng 7, mỗi ô một lý do tồn tại riêng.

**Mục tiêu ngày:** đổi từ "chơi 1 ván" sang "**ôn 20 từ qua chơi**". Một con số có nghĩa với việc học, không đạt được bằng cách mở một ván rồi thoát.

---

## 4. Lộ trình

| Bước | Nội dung | Ước tính (của mình) | Điều kiện |
|---|---|---|---|
| **P0** | Game rỗng với người học Giao tiếp: không chọn vào "Thử thách hôm nay", hiện lý do thay vì ván hỏng. Sự kiện game thêm `branch`, thời lượng, `game_abandon`. | 1 ngày | Làm ngay |
| **P1: Đêm thử** | Luật thuần `lib/games/market/` có test: bộ hàng theo độ nhớ, tay 5 thẻ, 2 loại đơn, chọn và gõ, hàng non, đồng màu, 6 bùa, 3 phiên, 1 khách khó tính (Bà thám tử). Ghi ôn từng câu. Một màn hình. Chưa có khách quen, chưa có mở luật. | 1–2 tuần | Sau P0 |
| Thử P1 | 2 tuần chạy thật, so với tiêu chí ở mục 5 | 2 tuần | |
| **P2** | Họ từ, đúng cặp, cách chứng minh "nói", mở luật theo đêm, hạng sạp, 3 khách quen và chuyện của họ, các khách khó tính còn lại, phiên chợ chung, bảng tuần với bạn, sạp lớn dần, nối Hộp | 3–4 tuần | P1 đạt |
| **P3** | Trang Chơi mới (mục 3), rút game cũ, mục tiêu ngày mới | 1 tuần | Sau P2 và có số liệu |

---

## 5. Đo và tiêu chí dừng

**Cho P1** (2 tuần sau khi mở cho mọi người):

| Chỉ số | Mức đạt | Mức dừng |
|---|---|---|
| Đêm bắt đầu mà chơi tới cuối phiên 1 | ≥ 60% | < 35% |
| Đêm bắt đầu mà chơi tới đóng sạp | ≥ 35% | < 20% |
| Người chơi 1 đêm mà chơi đêm khác trong 3 ngày | ≥ 30% | < 15% |
| Thời lượng trung vị một đêm | 6–10 phút | > 15 phút |
| Độ nhớ sau 7 ngày của từ ôn trong Chợ Đêm, so với từ ôn trong Hôm nay | Không kém hơn 5 điểm % | Kém hơn 10 điểm % |
| Người chơi vẫn xong phiên Hôm nay như trước | Không giảm | Giảm > 10% |

Dòng cuối là chốt chặn của nguyên tắc "không vui thay cho học": nếu game kéo người ta khỏi phiên Hôm nay thì dừng, dù số chơi đẹp đến đâu.

**Sự kiện cần có** (thêm ở P0 và P1):
- `game_start` và `game_finish` có thêm `branch`, `ms`.
- `game_abandon` khi thoát giữa chừng.
- `market_night_start`, `market_session_end` (phiên, doanh thu, mức cần đạt, Uy tín còn), `market_night_end` (đêm qua được mấy phiên, điểm, số thẻ ôn, số thẻ ế), `market_pick` (lựa chọn khi nhập hàng).
- Bằng chứng mô hình người học có nguồn mới `game`, để đo được dòng "độ nhớ sau 7 ngày".

---

## 6. Rủi ro và cách giảm

| Rủi ro | Mức | Cách giảm |
|---|---|---|
| Quá phức tạp, người mới bỏ ngay | Cao | Đêm đầu chỉ có đơn một món và cách "chọn"; luật mở dần. P1 chỉ có hai combo. Đo tỉ lệ qua phiên 1. |
| Người chơi cố tình làm sai để từ yếu đi, lấy giá cao | Thấp | Sai là thẻ ế (mất món cho cả đêm) và có thể mất Uy tín, nên thiệt ngay trong đêm. R lấy từ lịch ôn, không đổi trong đêm. |
| Game thay phiên Hôm nay | Vừa | Hộp chỉ trao khi đã xong Hôm nay; theo dõi chỉ số cuối mục 5. |
| Đầu tư lớn mà không ai chơi | Vừa | P1 nhỏ, có tiêu chí dừng; P2 chỉ làm khi P1 đạt. |
| Bảng điểm không công bằng (mỗi người một bộ từ) | Vừa | Chỉ so với bạn đã kết nối, điểm quy đổi theo hạng sạp, và luôn có so với chính mình. |
| Khách nói tiếng chêm nghe gượng | Vừa | Dùng câu chêm có sẵn của thẻ (đã duyệt nội dung), không sinh mới bằng AI trong P1. |
| Bộ Giao tiếp toàn cụm nên luật dựa trên chữ cái không chạy | Đã biết | Không có luật nào trong Chợ Đêm dựa trên chữ cái hay độ dài từ. Gõ cụm thì chấm theo từng từ (như Nghe chép). |
| Màu chủ đề là cách duy nhất nhận ra đồng màu | Thấp | Mỗi chủ đề có biểu tượng kèm màu, cho người khó phân biệt màu. |

---

## 7. Đã quyết (chủ dự án giao quyền quyết, 2026-12-08)

1. Đi theo **Chợ Đêm** làm game chính; game cũ thành khách hoặc bị rút theo mục 3.
2. Làm **P0 ngay**.
3. Làm **P1** sau P0, và chỉ làm P2 khi P1 đạt tiêu chí ở mục 5.
4. Không bỏ game cũ nào trước khi có số liệu P0 và P1.

## 8. Còn mở, cần chủ dự án xem lại khi có bản chơi được

- Tên "Chợ Đêm" và giọng khách (đùa đến mức nào là vừa).
- Khách quen: chọn 3 nhân vật đầu tiên, và ai viết chuyện của họ.
- Có cho Chợ Đêm vào app giáo viên làm bài tập ở nhà không (điểm đổ về lớp như Đấu trường).

---

## 9. P1 "Đêm thử": đã làm (2026-12-08)

- **Luật:** `apps/lexica/app/lib/games/market.ts` (thuần, 12 test trong `__tests__/unit/market.test.ts`). **Màn:** `app/play/MarketGame.tsx`, mở ở `/play/game?g=market`, có ô "Chợ Đêm" (nhãn Thử) đầu nhóm Thử thách và trong vòng xoay "Thử thách hôm nay".
- **Có:** bộ hàng 20 thẻ theo độ nhớ, tay 5 thẻ, khách hỏi theo chủ đề (1 hoặc 2 món) hoặc hỏi một món (trên tay, hoặc "nói thẳng" từ trí nhớ ×2), chứng minh bằng chọn nghĩa hoặc gõ, hàng non, combo đồng màu, 6 bùa, dọn sạp và nhập thêm, 3 phiên và khách khó tính, Uy tín. Khách nói câu chêm của thẻ ở phiên 1, nghĩa tiếng Việt ở phiên 2, câu tiếng Anh ở phiên 3 (nếu thẻ có).
- **Ghi ôn ngay từng câu** (`submitReviewAnswer`), nên rời giữa đêm vẫn giữ kết quả. Hết đêm chỉ cộng một ván vào mục tiêu ngày.
- **Khác bản thiết kế, để P1 nhỏ:**
  - Khách khó tính là 3 câu gõ từ trí nhớ, lấy từ yếu nhất còn lại (Bà thám tử không chạy được với cụm Giao tiếp, để P2).
  - Chưa có tiền boa: nhập hàng là chọn miễn phí 1 trong 3.
  - Mặt thẻ: thẻ ở trạng thái "gold" hoặc "mastered" lật mặt Việt (chưa dùng tầng "tự nhớ lại" của mô hình người học, vì tầng đó mở rất chậm).
  - Chưa có ấn bản (Holo...), họ từ, đúng cặp, khách quen, mở luật dần, phiên chợ chung.
- **Mức doanh thu** tính theo giá gốc trung bình của sạp (6,5 / 8 / 9 lần, khách khó tính 6,5 lần), chỉnh bằng mô phỏng 200 đêm: người bán đúng hết trụ được khoảng 95% số đêm, đúng 90% trụ được khoảng 85–90%, đúng 40% chỉ trụ được khoảng 15–20%. Người chơi thật có chiến thuật nên sẽ dễ hơn mô phỏng; cần số liệu thật để chỉnh tiếp.
- **Đã chạy thử trên trình duyệt** (Playwright, máy 390 px): 7 đêm trọn vẹn với người học Giao tiếp và Chứng chỉ, không lỗi console sau khi sửa hai lỗi tìm thấy (bùa bị lấy hai lần khi bấm nhanh; phiên kết thúc bằng "Mời khách khác" thì không hiện hàng để nhập).
- **Đo:** `market_night_start`, `market_session_end`, `market_pick`, `market_night_end`, cùng `game_start`/`game_finish`/`game_abandon` (`docs/EVENTS.md`). Tiêu chí ở mục 5.

## 10. P2: đã làm sớm theo yêu cầu (2026-12-09)

Chủ dự án yêu cầu làm luôn, không chờ số liệu P1. Mục 5 vẫn là cách đo: nếu P2 làm số liệu xấu đi thì tắt từng phần.

- **Biến cố đêm.** Phiên 1 luôn yên. Phiên 2 có thể có Đoàn khách Tây, Mưa rào hoặc Cúp điện; phiên 3 có Mưa rào hoặc Cúp điện; hai phiên không trùng biến cố. Mưa: mỗi khách chờ 15 giây, hết giờ thì khách đi (đồng hồ dừng khi đang chứng minh). Cúp điện: thẻ úp, chỉ thấy màu chủ đề; thẻ mới rút hiện mặt 3 giây. Khách Tây: cả phiên nói tiếng Anh. Giá ×1,3 đến ×1,4.
- **Mặc cả** (từ phiên 2). Khách trả 60%. Bán ngay, hoặc mặc cả: chọn đúng câu khách muốn thì giá ×1,6, sai thì khách đi. Thẻ Chứng chỉ dùng `upgradeModule` (chọn cụm có đúng sắc thái được mô tả); thẻ Giao tiếp dùng `situation` (chọn câu đúng tình huống, mỗi câu che cụm của nó để không lộ đáp án). Câu mặc cả không ghi vào ôn, vì nó hỏi một cụm khác với từ trên thẻ.
- **Khách gian** (từ phiên 2). Khách nói một nghĩa cho thẻ trên tay, đúng hoặc sai (50/50). Vạch mặt đúng: được phạt tiền, thẻ ở lại. Tin nhầm: mất thẻ và đền tiền. Nghi oan: khách bỏ đi. Có ghi vào ôn. Lúc này tay bài bị ẩn, vì thẻ mặt Việt sẽ lộ nghĩa.
- **Khách quen.** 5 người: Cô Tư (ăn uống), Anh Kevin (mạng xã hội, nói Vietglish), Bé Na (học hành), Chú Ba (tiền bạc), Chị Linh (công sở). Mỗi đêm tối đa 2 người, mỗi phiên tối đa 1. Bán sai cho ai thì người đó nhớ từ đó (tối đa 5 từ) và đêm sau quay lại hỏi, gõ từ trí nhớ, kể cả khi từ đó không có trên sạp. Độ thân (Mới quen, Quen mặt, Khách ruột) cho tiền boa tới +100%. Lưu trên máy (`lexica-market`), không đồng bộ giữa các máy.
- **Phiên chợ chung.** Hạt giống ngẫu nhiên theo ngày: ai cũng gặp cùng biến cố, cùng khách ở cùng thời điểm, cùng hàng nhập (từ trên sạp vẫn là của riêng mỗi người). Kết quả đầu tiên trong ngày được gửi lên server (`supabase/migrations/0016_market_daily.sql`) và so với bạn học (bạn thường và bạn ẩn danh đang ghép, theo `lexica_can_play`). Chỉ gửi điểm và số phiên đạt, không gửi từ. Nút Khoe chia sẻ một đoạn chữ không có từ nào.
- **Độ khó** (mô phỏng 300 đêm): biết hết thì trụ được 97–99% số đêm, biết 90% thì 94%, biết 70% thì 61–66%, đoán (40%) thì 18–23%. Trung bình mỗi đêm có 0,8 lần mặc cả, 0,7 khách gian và 1,9 lượt khách quen.
- **Cần làm trên Supabase:** chạy `bash supabase/migrate.sh up` (thử trên project test trước). Chưa chạy thì bảng điểm chỉ hiện "Đăng nhập và có mạng…" và game vẫn chơi bình thường.


## 11. P3 (phần không phá gì): đã làm (2026-12-15)

- **Mục tiêu ngày đổi** từ "chơi 1 ván" sang "**ôn 20 từ qua chơi**" (`lib/games/daily.ts`: `GAME_GOAL = 20`, `wordsOn`). Đếm số câu đã trả lời trong game, nên mở một ván rồi thoát không tính. Nhật ký cũ không có số từ thì tính là 0. Chợ Đêm đếm số câu đã chứng minh trong đêm.
- **Chợ Đêm** bỏ nhãn "Thử", đổi thành "Chính".
- **Chưa làm, chờ số liệu thật** (mục 5): gộp hoặc bỏ game cũ (Ghép, Bẫy chữ, bốn game "chọn 1 trong 4"), gộp Mưa từ vào Gõ, bố cục trang Chơi theo mục 3. Không có truy cập PostHog từ môi trường làm việc; cần kéo các số ở `docs/LEXICA_GAMES_AUDIT.md` mục 6 rồi quyết.

## 12. P3 và vòng dài hạn: đã làm (2026-12-28)

Chủ dự án yêu cầu làm tiếp #220 khi app chưa ra mắt, nên chưa có số liệu người chơi. Vì vậy **không xoá game nào**; game trùng lõi chỉ được xếp xuống dưới.

- **Mở luật dần** (`RULES`): đêm 1 chỉ có khách mua một món; đêm 2 mua hai món (combo); đêm 3 biến cố; đêm 4 mặc cả; đêm 5 khách gian; đêm 6 khách khó tính mới. Hai đêm đầu mức doanh thu thấp hơn (×0,75 và ×0,9). Phiên chợ chung mở sau 2 đêm và luôn có đủ luật.
- **Sạp lớn dần** (`STALLS`): mỗi phiên đạt doanh thu là một điểm tiếng thơm, không bao giờ mất. Sáu cỡ: 0, 4, 12, 26, 48, 80 điểm. Sạp lớn đòi doanh thu cao hơn (tới ×1,2); từ cỡ thứ ba mở đêm có sẵn một bùa. Thay cho "hạng sạp" kiểu Elo ở mục 2.9: một con số chỉ tăng thì dễ hiểu và không phạt. Người đã chơi trước bản này được quy đổi từ số đêm cũ.
- **Khách khó tính mới** (`marketGuests.ts`): Tay buôn hàng giả (Từ nói dối), Nhà báo (Điền đoạn), Sếp Tây (Nâng cấp câu), Khách gọi điện (Nghe và bắt từ). Khoảng một phần ba số đêm vẫn là khách bắt gõ từ trí nhớ.
- **Chuyện khách quen** (`marketStories.ts`): 5 người, mỗi người 3 mẩu, mở ở độ thân 1, 3, 6.
- **Mọi game:** từ sắp quên được hỏi nhiều hơn (`deal`), rời giữa chừng vẫn giữ các câu đã trả lời, đáp án sai cùng dạng (cụm hoặc từ) với đáp án đúng.
- **Chớp:** sai mất 3 giây và câu đó quay lại sau 3 câu. **Mưa từ:** nhận cụm tới 20 ký tự, cụm dài rơi chậm hơn, nên người học Giao tiếp chơi được.
- **Trang Chơi** theo mục 3: Chợ Đêm trên cùng, rồi Luyện nhanh, Nghe rồi làm theo, Luyện nghe, Thử thách; bảy game chọn đáp án và ghép chữ nằm trong "Game khác".
- **Độ khó** (mô phỏng 300 đêm mỗi mức): đêm đầu người nhớ 70% trụ được 89%, người đoán 45%; sạp lớn nhất người nhớ 90% trụ được 93–94%, nhớ 70% còn 69–72%, đoán 22–23%.
- **Chưa làm:** họ từ và đúng cặp (hiếm khi hai từ chung gốc cùng nằm trên tay 5 thẻ), chứng minh bằng nói, nối với Hộp. Bỏ hẳn game nào thì chờ số liệu thật.

## 13. Giao diện bên trong các game (2026-12-29)

Mỗi game chơi trên một khối màu (`Stage` trong `app/play/scenes/parts.tsx`) và có cảnh riêng, thay cho thẻ nhạt giống nhau:

| Game | Cảnh |
|---|---|
| Chớp | Quả bom, dây cháy là thời gian còn lại |
| Từ nói dối | Bốn nghi phạm, kẻ nói dối bị dài mũi |
| Thám tử từ | Manh mối ghim giấy, đáp án bị đóng dấu Loại |
| Điền đoạn | Trang sách thiếu một từ |
| Nâng cấp câu | Quân cờ leo thêm một bậc mỗi câu đúng |
| Gõ | Máy đánh chữ, chữ đang gõ hiện lên giấy |
| Mưa từ | Bầu trời đổi màu theo cấp, mái nhà là vạch cuối |
| Hành trình | Đường bảy tầng, mỗi phòng là một cánh cửa |
| Trùm cuối | Người chơi đấu trùm, trùm đổi màu và dán băng khi mất máu |
| Nối chuỗi | Chuỗi mắt xích, đối thủ là robot |
| Bẫy chữ | Quân chữ trên bảng gỗ |
| Ghép | Lưng thẻ có hình đồ vật |
| Nghe chép / Nghe và điền / Nghe và bắt từ | Băng cassette / radio và giấy vở / radio |
| Chợ Đêm | Khách có mặt mũi đứng trước quầy, thẻ bày trên quầy, đèn lồng là Uy tín |

Quy tắc khi thêm game: màu trên khối giống nhau ở nền sáng và tối, nên chỉ dùng trắng, mực và màu thương hiệu (`app/play/parts.tsx`), không dùng `text-ink`, `bg-surface`. Câu hỏi chọn đáp án dùng chung `Answers`. Hình vẽ ở `app/components/brand/GameArt.tsx`.
