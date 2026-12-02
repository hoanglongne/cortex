# Competitors — Lexica (nhánh Giao tiếp, B2C, Việt Nam)

**Ngày kiểm tra:** 2026-11-20 (mọi "as of" bên dưới là ngày này, nhìn một lần = ảnh chụp, không phải lịch sử)
**Trạng thái:** nghiên cứu và đề xuất. **Không xuất bản trang nào.** Lexica chưa mở công khai và chưa có bằng chứng kết quả, nên chưa có gì đủ để đưa lên trang so sánh.

## Quyết định ngắn

1. **Chưa làm trang vs/alternative công khai.** Chưa có người dùng, chưa có testimonial, chưa có Plus/giá thật. Trang so sánh mà thiếu bằng chứng của chính mình thì chỉ là lời tự khen.
2. **Việc nên làm bây giờ:** giữ file dữ liệu đối thủ này làm nguồn duy nhất, dùng nó để (a) chọn câu hỏi cho phỏng vấn người học, (b) viết định vị trên landing một cách công bằng.
3. **Khi nào làm trang đầu tiên:** sau khi có ≥5 buổi phỏng vấn và vài người đã dùng Lexica ≥2 tuần. Trang đầu nên là **"Lexica vs ELSA"** (hoặc "bổ trợ cho ELSA"), vì hai app làm hai việc khác nhau, rồi "Lexica vs Duolingo".

## Hiệu chỉnh quan trọng so với research trước

Trong `customer-research-2026-11.md` có ghi "ELSA chỉ tập trung phát âm/nghe, không dạy ngữ pháp hay từ vựng" (từ một review tiếng Anh). **Trang chính thức của ELSA VN lại nói họ phân tích 5 mặt: phát âm, ngữ điệu, độ trôi chảy, ngữ pháp, từ vựng**, và có hội thoại ngắn, lộ trình AI. Cách nói an toàn là: **ELSA định vị quanh nói và phát âm**; đừng viết "ELSA không có từ vựng". Phần khác biệt của Lexica phải đứng trên **cách học từ** (câu chêm, 4 bước, đếm từ dùng được), không phải trên việc đối thủ "thiếu".

## Dữ liệu đối thủ (dạng YAML, nguồn duy nhất)

```yaml
- name: ELSA Speak
  as_of: 2026-11-20
  positioning: "Học nói/phát âm tiếng Anh; AI nhận diện giọng, chấm đến mức âm tiết" # theo vn.elsaspeak.com
  audience_implied: "Người Việt muốn nói rõ hơn, tự tin hơn khi đi làm và giao tiếp; có mảng B2B doanh nghiệp/trường"
  features_stated_by_them:
    - "Phân tích giọng nói: phát âm, ngữ điệu, độ trôi chảy, ngữ pháp, từ vựng"
    - "Hội thoại ngắn theo tình huống"
    - "Lộ trình cá nhân hoá bằng AI, kiểm tra trình độ miễn phí, từ điển phát âm miễn phí"
    - "Nội dung: trang ghi 10.000+ bài học, 25.000+ bài tập (và một chỗ khác ghi 40.000+): số liệu nội bộ trang không nhất quán"
  claims_by_them_unverified:
    - "50 triệu+ lượt tải toàn cầu, 10 triệu+ tại VN"
    - "4,5 sao"
    - "90% thấy phát âm rõ hơn; 68% thấy nói dễ hơn (không nêu phương pháp hay cỡ mẫu)"
    - "Top 5 thế giới về nhận diện giọng nói (không nêu nguồn)"
  pricing:
    as_of: 2026-11-20
    note: "Giá trên trang VN là giá khuyến mãi kèm mã giảm; không thấy giá tháng hay điều khoản dùng thử trên trang này (không thấy ≠ không có)"
    shown_on_vn_site:
      - {plan: "Premium 1 năm", listed: "2.745.000đ", with_code: "659.000đ"}
      - {plan: "Premium trọn đời", listed: "6.800.000đ", with_code: "2.699.000đ"}
      - {plan: "Pro trọn đời", listed: "4.501.000đ", sale: "2.195.000đ", with_code: "1.199.000đ"}
      - {plan: "Professional 1 năm", listed: "3.250.000đ", sale: "1.505.000đ", with_code: "1.255.000đ"}
    shown_on_app_store_vn_listing: "145.000đ/tháng; gói năm 769.000đ–1.590.000đ (không ghi rõ gói nào, ngày chụp không xác định; có thể lệch với trang web)"
  rating_app_store_vn: "4,7/5, 284 lượt (ngày xem 2026-11-20)"
  common_complaints_public_reviews:
    # Trung bình/Thấp, review cũ, xem customer-research
    - "Chấm điểm đôi khi không đáng tin / nhận diện sai (Capterra/G2, App Store VN 2018)"
    - "Giá cao, khó hoàn tiền (Trustpilot/G2, tiếng Anh)"
    - "Bài học thiên về đọc từ đơn, 'máy móc' (App Store VN 2018, 1 người)"
  strengths_fair_to_acknowledge:
    - "Chấm phát âm chi tiết, độ phủ rộng ở VN, có mảng B2B"
  best_for: "Người cần sửa phát âm và luyện nói có phản hồi chi tiết"
  not_ideal_for: "Chưa có bằng chứng để nói; cần phỏng vấn người dùng"
  we_must_not_say:
    - "ELSA không có từ vựng / ngữ pháp"
    - "ELSA chấm sai / không đáng tin (chỉ có vài review lẻ)"
    - "ELSA đắt hơn Lexica" (Lexica chưa có giá chạy thật)

- name: Duolingo
  as_of: 2026-11-20
  positioning: "Học ngoại ngữ dạng trò chơi, miễn phí, nhiều ngôn ngữ; tự nhận là ứng dụng giáo dục được tải nhiều nhất" # App Store VN
  features_stated_by_them:
    - "Bài học dạng trò chơi: nghe, nói, đọc, viết"
    - "Super: không quảng cáo, 'Trái tim vô hạn', khôi phục chuỗi; dùng thử 14 ngày"
  pricing:
    as_of: 2026-11-20
    shown_on_app_store_vn_listing: "Super: 599.000đ, 689.000đ, 860.000đ (listing không ghi thời hạn từng gói; không thấy gói Max)"
    third_party_not_verified: "Một số trang bên thứ ba ghi ~309.000đ/tháng cho VN; không khớp với listing trên, KHÔNG dùng"
  rating_app_store_vn: "4,7/5, '786 N' xếp hạng (không rõ đơn vị)"
  public_commentary_on_limits:
    # Thấp; phần lớn từ nguồn có lợi ích thương mại (Univext) hoặc review cá nhân
    - "Bài tập thiên về dịch, ít tự tạo câu; khó chuẩn bị cho hội thoại thật (Univext, vnreview, 1 review Substack về tiếng Tây Ban Nha)"
  not_verified:
    - "Chất lượng khoá Anh cho người Việt (không tìm được nguồn đáng tin)"
    - "Duolingo có tính năng hội thoại/Video Call ở VN hay không (trang không tải được nội dung, không suy ra)"
  strengths_fair_to_acknowledge:
    - "Giữ thói quen học mỗi ngày, miễn phí, nhiều người dùng, thiết kế gamification mạnh"
  best_for: "Người mới bắt đầu muốn tạo thói quen và học nhẹ nhàng"
  not_ideal_for: "Chưa có bằng chứng đủ chắc; chỉ là nhận xét bên thứ ba"
  we_must_not_say:
    - "Duolingo không giúp nói được" (chỉ là ý kiến thứ ba, và Duolingo có luyện nói)
    - "Duolingo đắt" (chưa kiểm tra theo thời hạn gói)

- name: Trung tâm tiếng Anh / giáo viên
  role: "ĐỐI TÁC, không phải đối thủ"
  note: "Không đưa vào trang so sánh. Dùng cho B2B/giáo viên (app teach) khi tới giai đoạn đó."
```

## Khác biệt thật của Lexica (chỉ dùng điều CÓ trong sản phẩm, đã đọc code/docs)

| Khác biệt | Có trong sản phẩm? | Bằng chứng kết quả? | Có được dùng trên trang so sánh? |
|---|---|---|---|
| Thẻ câu chêm (từ mới vào bằng câu tiếng Việt quen) | Có (onboarding, docs) | Chưa có | Chỉ như "cách Lexica làm", không như "tốt hơn" |
| 4 bước Hiểu → Nhớ → Gặp → Dùng, chỉ đếm từ dùng được | Có | Chưa có | Như mô tả; không hứa kết quả |
| Phiên Hôm nay 10 phút (Ôn → Học → Đọc → Nói) | Có | Chưa có | Có thể mô tả |
| Luyện nói có máy chấm, chấm trên máy | Có (theo docs/BUSINESS_MODEL) | Chưa đo độ chính xác vs ELSA | **Không so sánh độ chính xác** |
| Không quảng cáo, phần học từ cốt lõi miễn phí | Chính sách trong docs, chưa công khai | N/A | Chỉ sau khi chính sách được chốt công khai |
| Giá Plus 79–99k/tháng | **Bản nháp, chưa chạy thật** | N/A | **Không đưa lên** |

## Đề xuất bộ trang (xếp ưu tiên)

| # | Trang | Định dạng | Khi nào | Lý do |
|---|---|---|---|---|
| 1 | `/vs/elsa` ("Lexica và ELSA: dùng cùng nhau thế nào") | Format 3, giọng bổ trợ | Sau ≥5 phỏng vấn + vài người dùng thật | Hai app làm việc khác nhau; công bằng, ít rủi ro pháp lý, khớp giọng "chia sẻ tri thức" |
| 2 | `/vs/duolingo` | Format 3 | Sau trang 1 | Khác biệt rõ: thói quen/gamification vs dùng được ngoài đời |
| 3 | `/alternatives/elsa-alternatives` (số nhiều, 4–7 app thật) | Format 2 | Chỉ khi có thời gian SEO, sau tháng 3 | Cần liệt kê đối thủ thật; tốn công, kết quả SEO chưa chắc |
| 4 | `/alternatives/duolingo-alternatives` | Format 2 | Sau | Cùng lý do |

**Ngôn ngữ trang:** tiếng Việt. **Từ khoá cần kiểm tra bằng công cụ SEO (chưa có số):** "elsa speak có tốt không", "duolingo có học giao tiếp được không", "app học tiếng Anh giao tiếp", "app học từ vựng giao tiếp".

## Quy tắc khi viết (Evidence Discipline)

- Mỗi claim về ELSA/Duolingo phải có nguồn và ngày. Viết "không thấy trên trang (tính đến 20/11/2026)" thay vì "không có".
- Không đoán động cơ ("vì họ muốn bán gói trọn đời").
- Không dùng mã giảm giá của ELSA làm "giá" (mã thay đổi, có thể là mã đối tác).
- Phân biệt: (1) điều họ nói trên trang, (2) điều bạn nghĩ nó nghĩa là gì với người học, (3) điều bạn khuyên.
- Khi Lexica có số liệu của riêng mình (retention, số từ dùng được), trích số đó thay vì chê đối thủ.
- Kiểm lại giá mỗi quý và trước khi xuất bản.

## Câu hỏi nên thêm vào phỏng vấn (từ phân tích đối thủ)

1. "Bạn đã trả tiền cho ELSA/Duolingo chưa? Gói nào, bao nhiêu, vì sao dừng?"
2. "Cái gì ELSA/Duolingo làm tốt mà bạn không muốn mất?"
3. "Nếu dùng Lexica cùng ELSA, bạn dùng mỗi cái vào lúc nào?" (kiểm tra giả thuyết bổ trợ)
4. "Khi học từ trong ELSA/Duolingo, bạn nhớ được bao lâu? Bạn dùng ra được chưa?"

## Giới hạn của lượt nghiên cứu này

- Không đăng ký/dùng thử hai app (cần bạn hoặc bên khác làm; nên tự dùng thử ELSA và Duolingo ít nhất 1 tuần để viết so sánh trung thực).
- Không tải được trang giá và tính năng Duolingo Super; số ELSA/Duolingo chỉ lấy từ App Store VN và trang chính thức ELSA VN.
- Tìm kiếm không cho ra thảo luận người dùng Việt trên Facebook/Reddit/Voz.
- Số từ khoá/lượng tìm kiếm chưa có.

## Nguồn

- [ELSA Speak Việt Nam (trang chính thức)](https://vn.elsaspeak.com/) — truy cập 2026-11-20
- [ELSA Speak trên App Store VN](https://apps.apple.com/vn/app/elsa-speak-h%E1%BB%8Dc-n%C3%B3i-ti%E1%BA%BFng-anh/id1083804886?l=vi)
- [Duolingo trên App Store VN](https://apps.apple.com/vn/app/duolingo-h%E1%BB%8Dc-ngo%E1%BA%A1i-ng%E1%BB%AF/id570060128?l=vi)
- [Univext: Tại sao Duolingo không giúp bạn giao tiếp thực tế](https://univext.com/vi/blog/278/tai-sao-duolingo-khong-giup-ban-giao-tiep-thuc-te) (nguồn có lợi ích thương mại)
- [vnreview: Học Duolingo có hiệu quả không](https://vnreview.vn/threads/hoc-duolingo-co-hieu-qua-khong-chuyen-gia-noi-ve-hieu-qua-thuc-su.91074/)
- Giá VN của Duolingo từ bên thứ ba (không dùng): [Cybernews](https://cybernews.com/vpn-guides/buy-duolingo-plans-cheaper/), [VPNCentral](https://vpncentral.com/cheapest-duolingo-country)
