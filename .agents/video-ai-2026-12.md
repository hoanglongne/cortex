# Thị trường đang làm video bằng AI thế nào (2026-12-03)

**Loại:** báo cáo nghiên cứu, chưa làm gì theo nó. Chưa đăng ký tool nào, chưa trả tiền.
**Nguồn:** tìm trên web ngày 03/12/2026. Phần lớn là blog so sánh và trang affiliate, tức nguồn thứ cấp và có thể có lợi ích bán hàng. Giá đổi rất nhanh, **phải kiểm lại trên trang chính hãng trước khi trả tiền**.
**Độ tin chung:** thấp–trung bình. Chưa thử tay tool nào.

---

## 1. Bốn cách người ta đang làm

| Cách | Làm gì | Ai hay dùng | Chi phí (theo nguồn, 12/2026) |
|---|---|---|---|
| **A. Người thật quay, AI hỗ trợ dựng** | Tự quay; AI viết kịch bản, tự cắt khoảng lặng, tạo phụ đề tự động, gợi ý hook | Creator cá nhân, giáo viên | CapCut miễn phí đủ dùng; Pro ~$19.99/tháng ở Mỹ, giá VN không thống nhất (222k–290k/tháng) |
| **B. "Faceless": chữ + giọng AI + hình nền** | LLM viết → TTS đọc → Whisper canh thời gian từng chữ → ghép (Remotion/ffmpeg) với hình stock hoặc template | Kênh số lượng lớn, nhiều kênh "tự động" | Gần như chỉ tốn tiền TTS: vài trăm nghìn/tháng hoặc miễn phí |
| **C. Avatar AI (người ảo nói)** | Gõ kịch bản, avatar đọc, nhiều ngôn ngữ | Đào tạo nội bộ công ty, quảng cáo | HeyGen $29–49/tháng (free: 3 video/tháng, 1 phút, có watermark); Synthesia $19–89/tháng |
| **D. Text-to-video tạo cảnh** | Gõ mô tả, model sinh cảnh quay | Quảng cáo, b-roll, cảnh khó quay | Kling free 166 credit/ngày, $6.99/tháng; Veo trong Google AI Pro $19.99/tháng; Runway từ ~$12–15/tháng. API ~$0.10–0.40/giây video |

**Sora:** vài nguồn nói OpenAI đã đóng (bản người dùng 26/04/2026, API 24/09/2026), các nguồn mâu thuẫn nhau. Đừng dựa vào Sora. Độ tin: thấp.

### Tiếng Việt (TTS) cho cách B

- **Vbee:** miễn phí 3.000 ký tự/ngày; gói ~169–499k/tháng.
- **FPT.AI:** API miễn phí 100k ký tự/tháng; có giọng Bắc, Trung, Nam; 500k VND cho 1,5 triệu ký tự.
- **ElevenLabs v3:** có tiếng Việt; Starter $6/tháng; cần thẻ quốc tế.
- **Kokoro:** Lexica đang dùng cho tiếng Anh. Không có tiếng Việt chính thức, chỉ có bản cộng đồng (Kokoro-Vietnamese, VieNeu-TTS). **Chưa nghe thử chất lượng.**

Video Lexica trộn câu Việt và câu Anh, nên với cách B phải ghép 2 giọng (giọng Việt cho phần giải thích, Kokoro tiếng Anh cho câu mẫu). Nghe được không thì **chưa biết**: phải thử.

---

## 2. Luật nền tảng (quan trọng hơn chuyện tool)

- **TikTok:** bắt buộc gắn nhãn nội dung AI trông như thật (nhắc lại 03/2026); tự gắn nhãn nếu file có metadata C2PA. Độ tin: trung bình.
- **YouTube:** phải tự khai nội dung "thay đổi hoặc tổng hợp trông như thật". Hoạt hình và chữ trên nền thì không cần. Không khai có thể bị phạt, đến mức tạm ngưng kiếm tiền. Độ tin: trung bình.
- **YouTube "inauthentic content"** (đổi tên 07/2025, làm rõ 07/2026): video **làm hàng loạt theo template, lặp lại, ít giá trị** không được kiếm tiền. Dùng AI viết kịch bản hay dựng thì vẫn OK. Nguồn: TechCrunch 20/07/2026, Tubefilter 13/07/2026, trang hỗ trợ YouTube. Độ tin: trung bình–cao.
- **EU AI Act Điều 50** (nghĩa vụ minh bạch) áp dụng từ 02/08/2026. Lexica không nhắm EU nên ít liên quan. Nguồn thứ cấp.

Hệ quả: cách B làm hàng loạt chính là thứ YouTube đang siết. Một kênh tiếng Anh "faceless" làm từ template rất dễ rơi vào nhóm "lặp lại".

---

## 3. Người xem có tin video AI không

- **Không tìm thấy** nghiên cứu nào riêng về tài khoản dạy tiếng Anh bằng AI trên TikTok. ("Không thấy" không có nghĩa là không có.)
- Khảo sát ngành của Kapwing: 59% trong 500 video TikTok đầu tiên mà một tài khoản mới thấy là AI, so với 21% trên Shorts. Nguồn ngành, độ tin thấp.
- Thí nghiệm 617 người: nhãn "AI" làm giảm cảm giác chân thật nhưng **không** giảm độ tin nội dung (PMC 2026). Một nghiên cứu (PaperTok, arXiv 2601.18218) thấy độ tin phụ thuộc hoàn cảnh. Độ tin: thấp–trung bình, vì khác bối cảnh với Lexica.

Với Lexica: định vị là "thành thật", và cái người ta mua là **"người này nói được, mình cũng nói được"**. Avatar ảo hoặc giọng máy đi ngược điều đó. Đây là **suy luận**, chưa có dữ liệu từ người học Lexica.

---

## 4. Hợp với Lexica tới đâu

Ràng buộc: 3–4 giờ/tuần cho nội dung, ngân sách ~3 triệu/tháng, giọng "thành thật", trộn Việt và Anh, phase 1 hết 15/01/2027.

| Cách | Hợp? | Vì sao | Độ tin |
|---|---|---|---|
| A. Tự quay + AI dựng | **Nên dùng** | Rẻ nhất, giữ mặt và giọng thật. Dashboard đã có teleprompter và file .srt; CapCut lo phần cắt | Trung bình |
| B. Faceless (chữ + giọng) | **Thử nhỏ, có điều kiện** | Rẻ và nhanh, hợp loại "1 câu chêm / 15 giây". Rủi ro: giọng Việt máy nghe giả, YouTube siết template | Thấp |
| C. Avatar | **Không** lúc này | Tốn tiền, trái định vị thành thật, phải gắn nhãn | Trung bình |
| D. Text-to-video | **Chỉ làm b-roll** | Một cảnh quán cà phê hay sảnh khách sạn khi không quay được; không dùng làm nội dung chính | Trung bình |

---

## 5. Đề xuất

1. **Bây giờ:** quay 6 video bằng cách A (kịch bản đã có, teleprompter, phụ đề .srt → CapCut). Không mua gì.
2. **Thử nghiệm nhỏ cho cách B** (đã dựng 3 video thử ngày 03/12, xem `faceless-thu-2026-12.md`; chưa đăng):
   - lấy 3 kịch bản có sẵn, làm bản faceless: chữ to + giọng (FPT.AI/Vbee bản miễn phí cho tiếng Việt, Kokoro cho câu Anh), dựng bằng ffmpeg từ chính file kịch bản;
   - đăng xen với bản quay mặt **cùng chủ đề**, cùng kênh;
   - so số lượt xem hết (% xem), comment, bấm link sau 7 ngày;
   - giới hạn: ~3 giờ làm, 0 đồng; nếu giọng nghe giả khi tự nghe lại thì dừng, không đăng.
   - Lưu ý: 3 cặp video là quá ít để kết luận. Chỉ coi là tín hiệu "theo dõi".
3. **Không làm:** avatar AI, kênh tự động đăng hàng loạt, mua tài khoản CapCut "share" giá rẻ (rủi ro mất tài khoản).
4. **Gắn nhãn:** nếu dùng giọng AI hoặc cảnh AI trông như thật thì bật nhãn AI trên TikTok/YouTube. Chữ trên nền màu và giọng máy rõ ràng không cần nhãn, nhưng nói thẳng trong caption ("giọng đọc AI") cho đúng giọng thành thật.

---

## 6. Nguồn (truy cập 03/12/2026)

**Tool tạo video, giá**
- coverr.co/blog/runway-vs-sora-vs-veo-3-1-vs-kling-pricing-2026
- rangy.ai/blog/ai-video-generators-compared-2026/
- curionic.net (so sánh tháng 06/2026)
- toolcenter.ai

**Avatar**
- creatify.ai
- rinzara.com
- techverdict.io

**Faceless pipeline**
- github.com/medevs/awesome-faceless
- github.com/hassancs91/claude-faceless-shorts-creator
- instavar.com
- rendercomp.com

**Nhãn AI**
- storrito.com
- clipspeed.ai
- creatorsagency.co

**YouTube**
- techcrunch.com/2026/07/20/youtube-clarifies-policies-around-ai-slop-and-upsetting-videos/
- tubefilter.com (13/07/2026)
- support.google.com/youtube/answer/1311392

**CapCut**
- nemovideo.com
- bigvu.tv/blog/capcut-pricing-2026
- aialleyway.com

**TTS tiếng Việt**
- lingoreup.com
- giaiphapvideoai.vn
- aiviet.io
- huggingface.co/anphunl/Kokoro-Vietnamese
- github.com/pnnbao97/VieNeu-TTS

**Độ tin của người xem**
- pmc.ncbi.nlm.nih.gov/articles/PMC13295875/
- arxiv.org/pdf/2601.18218
- pexo.ai (thống kê Kapwing)
- heise.de
