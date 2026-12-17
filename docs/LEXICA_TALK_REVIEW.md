# Duyệt thẻ Giao tiếp đi kèm app (issue #218)

Tạo bằng `node --experimental-strip-types scripts/talk-review.mjs` (chạy trong `apps/lexica`). **Không sửa file này bằng tay**: sửa thẻ trong `app/data/talkCards.ts` rồi tạo lại.

389 thẻ đang được phát (125 thẻ quá dễ đã ngừng phát, không cần duyệt). Thẻ do AI soạn, chưa có người bản ngữ duyệt.

## Người duyệt xem gì
Mỗi thẻ có 5 chỗ cần xem, ghi vào cột cuối nếu có lỗi (bằng "OK" nếu ổn):
1. **Cụm** có thật sự người bản ngữ nói không, và đúng giọng (thân mật, công sở, Mỹ hay Anh)?
2. **Nghĩa** tiếng Việt đúng với nghĩa trong câu?
3. **Câu dùng thật** (tiếng Việt chêm tiếng Anh) nghe tự nhiên không?
4. **Tình huống** có rõ để người học biết nói gì?
5. **Câu mẫu** tiếng Anh đúng ngữ pháp, tự nhiên, có chứa cụm?

Mức độ: Cơ bản là lời nói hằng ngày; Nâng cao là cụm ít gặp hoặc có sắc thái.

## Cơ bản (62)

| Id | Cụm | Nghĩa | Câu dùng thật | Tình huống | Câu mẫu | Duyệt |
|---|---|---|---|---|---|---|
| g002 | **running late** | Bị trễ giờ | Sáng nay kẹt xe quá, em running late chừng mười lăm phút, mọi người cứ họp trước nha. | Bạn kẹt xe, nhắn cho sếp là sẽ đến trễ. | Sorry, I'm running late. I'll be there in fifteen minutes. | |
| g004 | **take your time** | Cứ từ từ | Bạn cứ take your time chọn món đi, hôm nay mình không vội đâu. | Người bạn chọn quà lâu quá, bạn bảo họ cứ từ từ. | Take your time, there's no rush. | |
| g007 | **pick up** | Đón (ai đó) | Chiều nay anh pick up con ở trường giúp em nhé, em họp tới sáu giờ. | Nhờ bạn đón em gái mình ở sân bay. | Could you pick up my sister at the airport at six? | |
| g008 | **catch up** | Gặp lại hàn huyên | Lâu rồi không gặp, cuối tuần đi cà phê catch up chút đi. | Rủ một người bạn cũ đi cà phê nói chuyện. | Let's grab a coffee and catch up this weekend. | |
| g010 | **make sense** | Hợp lý, hiểu được | Giải thích vậy thì make sense rồi, ban đầu em cứ tưởng lỗi do máy. | Sếp giải thích kế hoạch, bạn nói là đã hiểu. | Thanks, now the plan starts to make sense. | |
| g011 | **figure out** | Tìm ra, nghĩ ra cách | Mất cả buổi tối mới figure out được vì sao wifi ở nhà cứ rớt. | Bạn chưa biết cách giải quyết, hứa sẽ tìm ra. | I'll figure out a way and get back to you. | |
| g013 | **get used to** | Quen với | Mới chuyển sang ca đêm nên em chưa get used to việc ngủ ban ngày. | Kể với bạn là bạn cần thời gian để quen công việc mới. | I need some time to get used to my new job. | |
| g014 | **look forward to** | Mong chờ | Cả phòng đang look forward to chuyến đi Đà Lạt tháng sau. | Trả lời email mời họp, nói bạn mong được gặp họ. | I look forward to meeting you next week. | |
| g016 | **to go** | Mang đi (đồ ăn, nước) | Cho em một ly bạc xỉu to go, em đang trễ giờ làm. | Gọi một ly cà phê mang đi. | Can I get an iced latte to go, please? | |
| g042 | **my bad** | Lỗi của mình | Ủa nhầm phòng hả, my bad, mình tưởng cuộc họp ở tầng ba. | Nhận lỗi vì đi nhầm phòng họp. | Oh, my bad. I thought the meeting was on the third floor. | |
| g045 | **could you** | Bạn có thể...không (nhờ lịch sự) | Em nhờ chị một việc nhỏ, could you gửi lại cho em bản hợp đồng được không? | Nhờ đồng nghiệp gửi lại một tệp. | Could you send me that file again? | |
| g046 | **do me a favor** | Giúp mình một việc | Anh làm ơn do me a favor, chiều nay đón con bé giùm em nhé. | Nhờ bạn thân trông giùm con mèo cuối tuần. | Can you do me a favor and feed my cat this weekend? | |
| g048 | **I'm in** | Mình tham gia | Rủ đi đá bóng tối nay thì I'm in, nhớ đặt sân sớm nha. | Nhận lời rủ đi chơi cuối tuần. | Count me in. I'm in for Saturday. | |
| g050 | **maybe next time** | Lần sau nhé | Tối nay em bận rồi, maybe next time nha chị. | Từ chối lịch sự một lời mời ăn tối. | Thanks for asking, but maybe next time. | |
| g060 | **what do you do** | Bạn làm nghề gì | Gặp người lạ ở tiệc thì câu hỏi đầu tiên hay là what do you do. | Hỏi một người mới quen về công việc của họ. | So, what do you do for work? | |
| g069 | **keep in touch** | Giữ liên lạc | Mai bạn về nước rồi, keep in touch qua Zalo nha. | Chào tạm biệt một người bạn sắp đi xa. | Let's keep in touch. Add me on Zalo. | |
| g071 | **I'll have** | Cho tôi món (khi gọi đồ) | Vào quán là em gọi liền, I'll have phở bò tái và một ly trà đá. | Gọi một món ăn với nhân viên quán. | I'll have the beef noodle soup and an iced tea, please. | |
| g072 | **can I get** | Cho tôi xin (gọi món) | Em ra quầy nói can I get một ly cà phê sữa, ít đá nha. | Gọi một ly nước ở quán cà phê. | Can I get a latte with less ice? | |
| g073 | **for here or to go** | Ăn tại chỗ hay mang đi | Nhân viên hỏi for here or to go, em nói mang đi vì đang trễ giờ. | Bạn là nhân viên quán, hỏi khách ăn tại chỗ hay mang đi. | Welcome! For here or to go? | |
| g077 | **keep the change** | Không cần thối lại | Bác tài chở nhiệt tình nên em đưa tờ năm chục và nói keep the change. | Nói với tài xế taxi khi trả tiền. | Here you go. Keep the change. | |
| g078 | **I'm just looking** | Mình chỉ xem thôi | Nhân viên hỏi cần gì không, em cười nói I'm just looking thôi. | Từ chối nhân viên bán hàng một cách lịch sự. | I'm just looking, thanks. | |
| g079 | **do you have this in** | Có cái này cỡ/màu ...không | Cái áo đẹp quá nhưng chật, em hỏi do you have this in size M không. | Hỏi nhân viên cửa hàng về cỡ áo. | Do you have this in a larger size? | |
| g082 | **it's too expensive** | Đắt quá | Cái túi này đẹp nhưng it's too expensive so với ngân sách của em. | Nói giá quá cao với người bán. | It's too expensive for me. Can you lower the price? | |
| g083 | **I'll take it** | Mình lấy cái này | Thử vừa người, em nói I'll take it rồi ra quầy thanh toán. | Quyết định mua món đồ vừa thử. | It fits well. I'll take it. | |
| g088 | **is this seat taken** | Ghế này có ai ngồi chưa | Quán đông kín, em hỏi is this seat taken trước khi ngồi xuống. | Hỏi xin ngồi chung bàn ở quán đông. | Excuse me, is this seat taken? | |
| g091 | **it's delicious** | Ngon quá | Mẹ nấu canh chua mà cả nhà đều nói it's delicious, ăn hết sạch nồi. | Khen món ăn bạn nấu. | Wow, it's delicious. What's in it? | |
| g092 | **I'm full** | Mình no rồi | Dì cứ gắp thêm mà em phải nói I'm full dì ơi, em ăn hết ba chén rồi. | Từ chối ăn thêm một cách lịch sự. | Thanks, but I'm full. It was a great meal. | |
| g098 | **I'm lost** | Mình bị lạc | Điện thoại hết pin giữa phố lạ, em nói I'm lost và nhờ chú bán nước chỉ giúp. | Nói với người lạ là bạn bị lạc đường. | Sorry, I'm lost. Can you help me? | |
| g113 | **speaking** | Đang nghe máy đây (nghe điện thoại) | Alo, speaking đây, ai gọi vậy ạ, em đang họp nên nói nhỏ. | Trả lời điện thoại khi người gọi hỏi tên bạn. | Hello, this is Lan speaking. How can I help? | |
| g114 | **hold on** | Chờ một chút | Hold on em ra ngoài nghe cho rõ, trong này ồn quá. | Nhờ người gọi chờ máy. | Hold on, let me step outside. | |
| g116 | **I'll text you** | Mình nhắn cho bạn | Cứ yên tâm, I'll text you địa chỉ quán trước khi đi. | Hứa nhắn địa chỉ cho bạn bè. | I'll text you the address in a minute. | |
| g118 | **let me know** | Cho mình biết nhé | Cứ let me know khi nào anh rảnh, em sắp xếp theo giờ của anh. | Nhờ đồng nghiệp báo lại khi có thời gian. | Please let me know when you're free. | |
| g119 | **are you free** | Bạn có rảnh không | Chiều thứ Sáu are you free không, mình đi uống cà phê. | Hỏi một người bạn có rảnh cuối tuần không. | Are you free this Saturday afternoon? | |
| g123 | **I'll be there in** | Mình tới sau ... nữa | Đợi em chút xíu, I'll be there in năm phút nữa thôi. | Báo bạn bè bạn sắp tới nơi. | I'll be there in five minutes. | |
| g124 | **I'll be late** | Mình sẽ trễ | Kẹt xe nên I'll be late khoảng hai mươi phút, anh vào trước nha. | Báo trễ hẹn với đồng nghiệp. | Traffic is bad. I'll be late by twenty minutes. | |
| g125 | **I don't feel well** | Mình thấy không khoẻ | Sáng nay em thấy I don't feel well nên xin phép nghỉ một buổi. | Báo với sếp là bạn thấy không khoẻ. | I don't feel well. May I go home early? | |
| g145 | **it doesn't work** | Nó không chạy | Mới mở hộp mà it doesn't work, bấm nút nguồn không lên. | Báo với cửa hàng món đồ bị hỏng. | I just bought it, and it doesn't work. | |
| g183 | **I'm in a meeting** | Mình đang họp | Đừng gọi giờ này, I'm in a meeting đến tận 3 giờ chiều. | Báo bạn là mình chưa nghe máy được. | Sorry, I'm in a meeting. Can I call you later? | |
| g186 | **let's get started** | Bắt đầu thôi | Mọi người đủ cả rồi, let's get started kẻo trễ giờ. | Mở đầu một buổi họp. | Good morning everyone, let's get started. | |
| g214 | **it's freezing** | Lạnh cóng | Mở cửa sổ ra làm gì, it's freezing! | Than lạnh. | Close the window, it's freezing. | |
| g215 | **what's the weather like** | Thời tiết thế nào | Hôm nay mình đi Đà Lạt, what's the weather like ở đó? | Hỏi thời tiết. | What's the weather like in Da Lat? | |
| g225 | **I'm good at** | Mình giỏi | I'm good at nấu ăn, còn dọn dẹp thì dở. | Nói bạn giỏi gì. | I'm good at cooking. | |
| g226 | **I'm bad at** | Mình dở | Hát thì I'm bad at lắm, đừng bắt mình lên sân khấu. | Thú nhận bạn dở gì. | I'm bad at drawing. | |
| g254 | **I'm worried about** | Mình lo về | I'm worried about kỳ thi tuần sau. | Nói bạn đang lo lắng. | I'm worried about my exam. | |
| g255 | **I'm excited about** | Mình háo hức về | I'm excited about chuyến đi biển tuần sau. | Chia sẻ niềm vui. | I'm excited about the trip. | |
| g256 | **I'm exhausted** | Mình kiệt sức | Làm cả ngày liền, I'm exhausted rồi. | Nói bạn rất mệt. | I'm exhausted, I need to sleep. | |
| g259 | **what's wrong** | Có chuyện gì vậy | Thấy em im lặng nãy giờ, what's wrong? | Hỏi thăm ai có vẻ buồn. | You look upset. What's wrong? | |
| g260 | **don't worry** | Đừng lo | Don't worry, mình sẽ lo phần còn lại. | Trấn an bạn. | Don't worry, I'll handle it. | |
| g262 | **I'm nervous** | Mình hồi hộp | I'm nervous vì sáng mai phỏng vấn. | Nói bạn đang hồi hộp. | I'm nervous about tomorrow. | |
| g267 | **I've lost my wallet** | Mình mất ví | Chết rồi, I've lost my wallet ở đâu đó. | Báo bị mất đồ. | Help, I've lost my wallet. | |
| g294 | **does it fit** | Có vừa không | Mặc rồi, does it fit không chị? | Hỏi có vừa. | Does it fit you? | |
| g322 | **let me think about it** | Để mình suy nghĩ đã | Chưa quyết định được, let me think about it nhé. | Xin thời gian cân nhắc. | Let me think about it and get back to you. | |
| g329 | **I didn't catch that** | Mình nghe không kịp | Xin lỗi, I didn't catch that, bạn nói lại giúp mình. | Nói bạn chưa nghe được. | Sorry, I didn't catch that. | |
| g331 | **what do you mean** | Ý bạn là sao | What do you mean khi nói kế hoạch cần đổi? | Hỏi để làm rõ. | What do you mean by that? | |
| g337 | **may I** | Cho phép mình | May I vào phòng một chút được không ạ? | Xin phép lịch sự. | May I come in? | |
| g341 | **you should** | Bạn nên | Bị cảm thì you should nghỉ ngơi và uống nhiều nước. | Cho lời khuyên. | You should see a doctor. | |
| g348 | **I think so** | Mình nghĩ vậy | Mai có mưa không? I think so, mây đen kéo đến rồi. | Trả lời nhẹ nhàng. | I think so, but I'm not sure. | |
| g349 | **I don't think so** | Mình không nghĩ vậy | Anh ấy có đến không? I don't think so, anh ấy bận lắm. | Phủ định nhẹ. | I don't think so. | |
| g366 | **that's great news** | Tin tuyệt quá | Bạn được thăng chức hả? That's great news! | Phản ứng tin vui. | That's great news, congratulations! | |
| g375 | **it's broken** | Nó bị hỏng | Máy giặt it's broken từ sáng nay rồi. | Báo đồ hỏng. | The washing machine, it's broken. | |
| g384 | **what do you recommend** | Bạn gợi ý món nào | What do you recommend cho người ăn cay được ít thôi? | Hỏi gợi ý món. | What do you recommend here? | |
| g433 | **what's up** | Có gì mới không | What's up, cuối tuần này có gì vui không? | Chào thân mật. | Hey, what's up? | |

## Trung cấp (228)

| Id | Cụm | Nghĩa | Câu dùng thật | Tình huống | Câu mẫu | Duyệt |
|---|---|---|---|---|---|---|
| g017 | **follow up** | Theo sát, nhắc lại sau | Họp xong nhớ follow up với khách bằng email, kẻo họ quên những gì đã chốt. | Viết email nhắc khách về báo giá bạn gửi tuần trước. | I'm just writing to follow up on the quote I sent last week. | |
| g018 | **touch base** | Liên lạc nhanh, cập nhật | Đầu tuần mình touch base năm phút để xem dự án tới đâu rồi nha. | Đề nghị gọi nhanh với đồng nghiệp sáng mai. | Can we touch base tomorrow morning? | |
| g019 | **heads up** | Báo trước | Cảm ơn anh đã cho em cái heads up về lịch họp đổi sang chiều, suýt nữa em đi nhầm giờ. | Báo trước cho cả nhóm là bạn sẽ nghỉ thứ Sáu. | Just a heads up, I'll be off on Friday. | |
| g020 | **on the same page** | Cùng hiểu một ý | Trước khi làm, cả nhóm họp nhanh cho on the same page về hạn chót. | Đề nghị cả nhóm thống nhất trước khi bắt đầu. | Let's make sure we're on the same page before we start. | |
| g021 | **get back to** | Trả lời lại sau | Em chưa có số liệu, để em get back to anh trước năm giờ chiều nay nhé. | Khách hỏi một câu bạn chưa trả lời được ngay. | Good question. Let me get back to you by Friday. | |
| g022 | **out of office** | Vắng mặt, không ở văn phòng | Chị ấy out of office cả tuần nên thư gửi giờ chắc thứ Hai mới đọc. | Báo cho khách là tuần sau bạn vắng mặt. | I'll be out of office next week, so please contact my colleague. | |
| g023 | **work from home** | Làm việc ở nhà | Mưa ngập thế này, sếp cho cả phòng work from home hôm nay. | Xin sếp cho làm ở nhà ngày mai. | Would it be okay if I work from home tomorrow? | |
| g024 | **deal with** | Xử lý, đối phó với | Tháng cuối năm phải deal with cả đống hoá đơn nên phòng kế toán về muộn. | Nói với đồng nghiệp là bạn sẽ xử lý khiếu nại này. | Don't worry, I'll deal with this complaint. | |
| g025 | **come up with** | Nghĩ ra | Cả nhóm bàn cả buổi mới come up with được cái tên cho quán. | Bạn cần thêm thời gian để nghĩ ra ý tưởng tốt hơn. | Give me a day to come up with a better idea. | |
| g026 | **keep in mind** | Lưu ý, nhớ rằng | Đặt vé thì keep in mind là hành lý xách tay chỉ được bảy ký thôi. | Nhắc khách hàng về hạn chót của chương trình khuyến mãi. | Please keep in mind that the offer ends on Sunday. | |
| g027 | **fill out** | Điền (đơn, tờ khai) | Trước khi khám bệnh phải fill out tờ khai ở quầy lễ tân. | Hỏi lễ tân xem bạn có cần điền tờ khai không. | Do I need to fill out this form before the appointment? | |
| g028 | **run out of** | Hết, cạn | Đang nấu dở thì run out of gas, cả nhà phải gọi đồ ăn ngoài. | Báo cho quản lý là văn phòng sắp hết giấy in. | We're about to run out of paper for the printer. | |
| g029 | **show up** | Xuất hiện, có mặt | Hẹn bảy giờ mà gần tám giờ anh ấy mới show up, còn không nhắn trước. | Hỏi bạn bè xem tối nay mấy giờ họ tới. | What time are you going to show up tonight? | |
| g030 | **sort out** | Giải quyết ổn thoả | Lỗi chuyển khoản này để em gọi ngân hàng sort out trong sáng nay. | Hứa với khách là bạn sẽ giải quyết chuyện giao hàng chậm. | We'll sort out the delivery problem today. | |
| g031 | **turn down** | Từ chối | Lương ổn nhưng phải chuyển ra Hà Nội nên em đành turn down lời mời. | Lịch sự từ chối lời mời đi ăn tối nay. | Thanks, but I have to turn down the invitation tonight. | |
| g032 | **point out** | Chỉ ra | Cảm ơn chị đã point out lỗi chính tả trong bản trình bày trước khi gửi khách. | Lịch sự chỉ ra một lỗi nhỏ trong báo cáo của đồng nghiệp. | I just want to point out a small mistake on page two. | |
| g049 | **count me out** | Đừng tính mình | Đi leo núi lúc năm giờ sáng thì count me out, mình ngủ nướng. | Từ chối vui vẻ một buổi đi chơi quá sớm. | Five a.m.? Count me out, I need my sleep. | |
| g052 | **I'd rather not** | Mình không muốn lắm | Đi hát karaoke hả, I'd rather not, hôm nay mình mệt. | Từ chối nhẹ nhàng một việc bạn không muốn làm. | I'd rather not go out tonight. I'm exhausted. | |
| g053 | **if you don't mind** | Nếu bạn không phiền | Em ngồi gần cửa sổ if you don't mind, em dễ say xe. | Xin đổi chỗ ngồi trên xe một cách lịch sự. | Could I switch seats, if you don't mind? | |
| g054 | **that's very kind of you** | Bạn tốt quá | Chị cho em ở nhờ một tuần, that's very kind of you. | Cảm ơn người cho bạn ở nhờ. | That's very kind of you. I'll stay only a few days. | |
| g055 | **I'll take care of it** | Để mình lo | Hoá đơn tiền điện cứ để em, I'll take care of it trong tuần này. | Nhận trách nhiệm xử lý một việc. | Leave it to me. I'll take care of it. | |
| g062 | **how long have you been** | Bạn đã ...bao lâu rồi | Anh nghe giọng chị là biết không phải dân gốc, how long have you been ở Đà Nẵng rồi? | Hỏi một người đã sống ở thành phố này bao lâu. | How long have you been living in Da Nang? | |
| g064 | **I'm originally from** | Quê mình ở | I'm originally from Huế nhưng sống ở Sài Gòn đã mười năm. | Nói quê quán của bạn. | I'm originally from Hue, but I live in Saigon now. | |
| g065 | **small talk** | Chuyện phiếm | Ngồi chung thang máy thì làm small talk về thời tiết là an toàn nhất. | Nói rằng bạn không giỏi nói chuyện phiếm. | I'm not great at small talk, to be honest. | |
| g066 | **it's a small world** | Thế giới nhỏ thật | Hoá ra anh học chung trường với chị em, it's a small world. | Ngạc nhiên khi có người quen chung. | Wow, you know my cousin? It's a small world! | |
| g067 | **what brings you here** | Điều gì đưa bạn tới đây | Gặp du khách ở quán cà phê, em hỏi what brings you here cho dễ bắt chuyện. | Bắt chuyện với một du khách. | So, what brings you here to Vietnam? | |
| g068 | **we should hang out sometime** | Hôm nào đi chơi nhé | Nói chuyện hợp quá, we should hang out sometime, cho mình xin số nha. | Rủ người mới quen gặp lại. | We should hang out sometime. Can I get your number? | |
| g075 | **split the bill** | Chia tiền | Đi nhóm sáu người thì split the bill qua app cho nhanh. | Đề nghị chia đều hoá đơn. | Let's split the bill evenly. | |
| g076 | **it's on me** | Để mình trả | Lương tháng này về rồi, it's on me, mọi người cứ gọi thoải mái. | Mời bạn bè một bữa. | Put your wallet away. It's on me tonight. | |
| g081 | **can you give me a discount** | Giảm giá cho mình được không | Mua cả ba cái thì can you give me a discount một chút được không chị? | Mặc cả nhẹ nhàng khi mua nhiều món. | I'm buying three. Can you give me a discount? | |
| g084 | **do you accept cards** | Bên bạn có nhận thẻ không | Quán nhỏ nên em hỏi do you accept cards trước khi gọi món. | Hỏi quán có thanh toán bằng thẻ không. | Do you accept cards, or is it cash only? | |
| g086 | **I'd like to return this** | Mình muốn trả lại món này | Giày mua nhầm size nên em quay lại nói I'd like to return this. | Đổi trả một món hàng ở cửa hàng. | I'd like to return this. It doesn't fit. | |
| g087 | **do you deliver** | Bên bạn có giao hàng không | Tiệm bánh gần nhà em hỏi do you deliver tới chung cư không. | Hỏi tiệm có giao hàng tận nhà không. | Do you deliver to this area? | |
| g089 | **it's my treat** | Mình mời | Sinh nhật em mà, it's my treat, mọi người đừng giành trả. | Mời bạn bè nhân dịp sinh nhật. | Please, it's my treat. It's my birthday. | |
| g090 | **I'm allergic to** | Mình bị dị ứng với | Gọi món nhớ nói I'm allergic to tôm, kẻo cả buổi phải đi bệnh viện. | Báo với nhân viên bạn dị ứng một món. | I'm allergic to peanuts. Is there any in this? | |
| g100 | **a round trip** | Khứ hồi | Đặt a round trip Hà Nội đi Đà Nẵng rẻ hơn mua hai vé lẻ. | Mua vé khứ hồi. | I'd like a round trip to Da Nang, please. | |
| g101 | **boarding pass** | Thẻ lên máy bay | Quét boarding pass xong mới được vào phòng chờ, nhớ giữ kỹ. | Hỏi nhân viên sân bay về thẻ lên máy bay. | Where can I print my boarding pass? | |
| g102 | **the flight is delayed** | Chuyến bay bị hoãn | Thông báo the flight is delayed hai tiếng, cả nhóm kéo nhau đi ăn. | Báo cho bạn bè chuyến bay bị hoãn. | I'm afraid the flight is delayed by two hours. | |
| g104 | **carry-on** | Hành lý xách tay | Một cái carry-on bảy ký là đủ cho chuyến đi ba ngày. | Hỏi nhân viên hãng bay về hành lý xách tay. | Is this carry-on small enough for the cabin? | |
| g106 | **what time is check-out** | Mấy giờ phải trả phòng | Hỏi lễ tân what time is check-out để còn sắp xếp bữa trưa. | Hỏi giờ trả phòng ở khách sạn. | What time is check-out tomorrow? | |
| g108 | **keep the receipt** | Giữ lại hoá đơn | Mua đồ ở sân bay thì keep the receipt để được hoàn thuế. | Dặn bạn giữ hoá đơn mua hàng. | Don't forget to keep the receipt. | |
| g115 | **can I call you back** | Mình gọi lại sau được không | Đang lái xe nên em nói can I call you back sau mười phút. | Xin gọi lại sau vì bạn đang bận. | I'm driving. Can I call you back in ten minutes? | |
| g117 | **you're breaking up** | Tiếng bị đứt quãng | Sóng yếu quá, you're breaking up nên em nghe không rõ chị nói gì. | Nói với người gọi là sóng yếu, nghe không rõ. | Sorry, you're breaking up. Could you repeat that? | |
| g120 | **I'm tied up** | Mình đang bận việc | Buổi sáng I'm tied up cả buổi, chiều bốn giờ gặp được không? | Nói bạn đang bận và đề xuất giờ khác. | I'm tied up until noon. How about two o'clock? | |
| g121 | **let's reschedule** | Mình hẹn lại nhé | Sếp bận đột xuất nên let's reschedule sang tuần sau. | Đề nghị dời lịch hẹn. | Something came up. Let's reschedule for next week. | |
| g122 | **something came up** | Có việc đột xuất | Xin lỗi nha, something came up ở nhà nên em không đến được. | Huỷ hẹn vì có việc đột xuất. | I'm sorry, something came up and I can't make it. | |
| g128 | **I need to see a doctor** | Mình cần đi khám bác sĩ | Đau bụng cả ngày rồi, em nghĩ I need to see a doctor. | Nói với lễ tân bệnh viện là bạn cần khám. | I need to see a doctor as soon as possible. | |
| g129 | **make an appointment** | Đặt lịch hẹn | Em muốn make an appointment khám răng vào cuối tuần. | Đặt lịch khám răng qua điện thoại. | I'd like to make an appointment with the dentist. | |
| g131 | **side effects** | Tác dụng phụ | Thuốc này có side effects gì không ạ, em còn phải lái xe đi làm. | Hỏi bác sĩ về tác dụng phụ của thuốc. | Does this medicine have any side effects? | |
| g134 | **I'm on a diet** | Mình đang ăn kiêng | Cảm ơn nhưng I'm on a diet nên em xin phép không ăn bánh. | Từ chối món tráng miệng vì ăn kiêng. | No cake for me, thanks. I'm on a diet. | |
| g135 | **thank you for having me** | Cảm ơn đã mời tôi (buổi phỏng vấn) | Kết thúc phỏng vấn nhớ nói thank you for having me, nghe lịch sự và chuyên nghiệp. | Cảm ơn nhà tuyển dụng khi buổi phỏng vấn kết thúc. | Thank you for having me. I enjoyed our conversation. | |
| g136 | **my strengths** | Điểm mạnh của mình | Hỏi về my strengths thì nêu hai điểm, kèm ví dụ ngắn từ công việc cũ. | Trả lời câu hỏi về điểm mạnh. | One of my strengths is staying calm under pressure. | |
| g137 | **my weakness** | Điểm yếu của mình | Khi nói về my weakness, hãy kể cách bạn đang cải thiện chứ đừng giấu. | Trả lời câu hỏi về điểm yếu một cách thành thật. | My weakness is public speaking, but I'm practicing. | |
| g138 | **I'm a quick learner** | Mình học nhanh | Chưa có kinh nghiệm nhưng I'm a quick learner, em học rất nhanh. | Nói với nhà tuyển dụng rằng bạn học nhanh. | I'm new to this field, but I'm a quick learner. | |
| g139 | **I'm looking for** | Mình đang tìm | Em gửi CV vì I'm looking for một vị trí marketing trong công ty công nghệ. | Nói bạn đang tìm việc ở lĩnh vực nào. | I'm looking for a marketing position. | |
| g140 | **years of experience** | Năm kinh nghiệm | Tin tuyển dụng ghi cần ba years of experience, chị có hai năm rưỡi có nộp được không? | Nói bạn có bao nhiêu năm kinh nghiệm. | I have three years of experience in sales. | |
| g141 | **when can you start** | Khi nào bạn có thể bắt đầu | Họ hỏi when can you start, em trả lời là sau khi bàn giao hai tuần. | Bạn là nhà tuyển dụng, hỏi ứng viên khi nào họ có thể bắt đầu. | When can you start? We'd like someone soon. | |
| g143 | **this isn't what I ordered** | Đây không phải món mình gọi | Nhân viên bưng nhầm món, em nói this isn't what I ordered nhưng giọng vẫn nhẹ. | Báo nhân viên rằng món mang ra bị nhầm. | Excuse me, this isn't what I ordered. | |
| g144 | **I'd like a refund** | Mình muốn được hoàn tiền | Hàng giao hỏng nên em viết thư báo và I'd like a refund trong bảy ngày. | Yêu cầu hoàn tiền một đơn hàng lỗi. | The product is broken. I'd like a refund. | |
| g147 | **I've been waiting for** | Mình đã chờ ... rồi | Gọi món đã lâu, em nhắc nhẹ I've been waiting for hai mươi phút rồi ạ. | Nhắc quán về món chờ quá lâu. | I've been waiting for twenty minutes for my food. | |
| g150 | **thanks for your feedback** | Cảm ơn góp ý của bạn | Sau mỗi buổi thử món, quản lý đều nói thanks for your feedback và ghi lại. | Cảm ơn khách đã góp ý. | Thanks for your feedback. We'll fix it right away. | |
| g151 | **move in** | Dọn vào ở | Tháng sau em move in căn hộ mới, đang chờ chủ nhà trả chìa khoá. | Nói với bạn khi nào bạn dọn vào nhà mới. | I'm going to move in next month. | |
| g152 | **move out** | Dọn ra khỏi nhà | Hợp đồng hết tháng này nên em phải move out trước ngày ba mươi. | Báo chủ nhà bạn sắp dọn đi. | We have to move out by the end of the month. | |
| g155 | **the battery is dead** | Pin hết rồi | Điện thoại báo the battery is dead đúng lúc đang gọi xe về. | Nói với bạn điện thoại hết pin. | Sorry, my phone died. The battery is dead. | |
| g160 | **reset my password** | Đặt lại mật khẩu | Bấm quên mật khẩu rồi reset my password qua email là xong. | Nhờ hỗ trợ đặt lại mật khẩu. | Hi, I need to reset my password. | |
| g162 | **update the app** | Cập nhật ứng dụng | Bản mới sửa lỗi rồi, update the app là hết treo. | Khuyên bạn cập nhật ứng dụng. | Try to update the app first. | |
| g163 | **share the screen** | Chia sẻ màn hình | Họp online thì em share the screen để cả nhóm xem cùng bảng số liệu. | Hỏi đồng nghiệp có thấy màn hình bạn chia sẻ không. | Can everyone see it? I'll share the screen. | |
| g164 | **you're on mute** | Bạn đang tắt tiếng | Nói mãi mà cả phòng không nghe, you're on mute kìa chị ơi. | Nhắc đồng nghiệp bật mic trong cuộc họp online. | Sorry to interrupt, but you're on mute. | |
| g167 | **to be honest** | Thật lòng mà nói | Bạn hỏi thì to be honest, mình thấy kế hoạch này hơi vội. | Nói thẳng nhưng nhẹ nhàng ý kiến của bạn. | To be honest, I think the plan is a bit rushed. | |
| g169 | **I see your point** | Mình hiểu ý bạn | Em nói cũng có lý, I see your point nhưng mình cần thêm số liệu. | Ghi nhận ý kiến trước khi đưa ý kiến khác. | I see your point, but I'd like to check the numbers. | |
| g171 | **it's up to you** | Tuỳ bạn quyết | Đi quán nào cũng được, it's up to you, mình ăn gì cũng ổn. | Để người kia chọn quán ăn. | I'm easy. It's up to you. | |
| g176 | **keep me posted** | Cập nhật cho mình nhé | Có kết quả khám thì keep me posted nha, cả nhà đang chờ tin. | Nhờ bạn báo tin khi có kết quả. | Please keep me posted on how it goes. | |
| g182 | **speak up** | Nói lớn lên / lên tiếng | Có ý kiến gì thì cứ speak up trong buổi họp, đừng giữ trong lòng. | Khuyến khích đồng nghiệp lên tiếng. | If you have a concern, please speak up. | |
| g189 | **ask for leave** | Xin nghỉ phép | Em cần ask for leave hai ngày để về quê đám cưới. | Xin sếp cho nghỉ phép. | I'd like to ask for leave next Friday. | |
| g191 | **work overtime** | Làm thêm giờ | Tháng này cả phòng phải work overtime vì dự án gấp. | Than vì phải làm thêm giờ. | We have to work overtime again tonight. | |
| g192 | **pay raise** | Tăng lương | Sau một năm làm tốt, em định xin pay raise với sếp. | Đề nghị sếp tăng lương. | I'd like to discuss a pay raise. | |
| g193 | **job offer** | Lời mời làm việc | Em vừa nhận được job offer từ một công ty mới, vui quá. | Báo tin bạn nhận được lời mời làm việc. | I just got a job offer from another company. | |
| g195 | **in charge of** | Phụ trách | Chị Lan in charge of toàn bộ khâu thiết kế. | Hỏi ai phụ trách việc này. | Who is in charge of this project? | |
| g196 | **give a presentation** | Thuyết trình | Thứ Sáu em phải give a presentation trước cả công ty. | Nói bạn sắp thuyết trình. | I have to give a presentation on Friday. | |
| g197 | **meet the deadline** | Kịp hạn chót | Cả nhóm cố gắng để meet the deadline dù thiếu người. | Cam kết kịp hạn. | We'll do our best to meet the deadline. | |
| g200 | **a team player** | Người biết làm việc nhóm | Nhà tuyển dụng thích em vì em là a team player. | Tự giới thiệu điểm mạnh khi phỏng vấn. | I think I am a team player. | |
| g202 | **transfer money** | Chuyển tiền | Em cần transfer money cho mẹ ở quê trước cuối tuần. | Hỏi cách chuyển tiền. | How can I transfer money abroad? | |
| g203 | **check my balance** | Kiểm tra số dư | Trước khi mua, em mở app check my balance cái đã. | Nói bạn muốn xem số dư. | Let me check my balance first. | |
| g206 | **pay you back** | Trả lại tiền cho bạn | Cảm ơn bạn đã ứng, mai mình pay you back nhé. | Hứa trả tiền cho bạn. | Thanks for lunch, I'll pay you back tomorrow. | |
| g207 | **I'm broke** | Mình hết tiền | Cuối tháng rồi, I'm broke nên đi ăn cơm nhà thôi. | Từ chối đi chơi vì hết tiền. | I can't go out, I'm broke this week. | |
| g208 | **worth it** | Đáng giá | Cái điện thoại này đắt thật nhưng worth it vì camera rất tốt. | Nói món đồ đáng tiền. | It was expensive, but it was worth it. | |
| g210 | **a good deal** | Món hời | Mua hai tặng một, đúng là a good deal. | Khen một món giá tốt. | This is a good deal for the price. | |
| g211 | **on a budget** | Ngân sách hạn hẹp | Cả nhóm đi du lịch on a budget nên ở nhà nghỉ. | Nói bạn có ngân sách ít. | We're travelling on a budget. | |
| g213 | **it's pouring** | Trời đang mưa như trút | Đừng ra ngoài, it's pouring ngoài kia kìa. | Báo trời mưa lớn. | Take an umbrella, it's pouring. | |
| g218 | **as soon as possible** | Càng sớm càng tốt | Khách cần báo giá as soon as possible nên em làm ngay. | Nhờ việc gấp. | Please reply as soon as possible. | |
| g219 | **the day after tomorrow** | Ngày kia | Vé của anh là the day after tomorrow nên còn kịp chuẩn bị. | Nói ngày mốt. | My flight is the day after tomorrow. | |
| g221 | **every other day** | Cách ngày | Anh chạy bộ every other day cho đỡ mệt. | Nói tần suất. | I go to the gym every other day. | |
| g222 | **by the end of the week** | Trước cuối tuần | Em hứa gửi bản sửa by the end of the week. | Hứa thời hạn. | I'll finish it by the end of the week. | |
| g224 | **I'm into** | Mình mê / thích | Dạo này I'm into chạy bộ buổi sáng. | Nói điều bạn đang mê. | I'm into photography these days. | |
| g229 | **binge-watch** | Cày phim liền mạch | Cuối tuần mưa nên em binge-watch cả mùa phim luôn. | Kể cách bạn thư giãn. | I binge-watch series on rainy days. | |
| g232 | **I'm a big fan of** | Mình rất hâm mộ | I'm a big fan of nhạc Trịnh từ hồi nhỏ. | Nói bạn mê điều gì. | I'm a big fan of jazz. | |
| g233 | **kill time** | Giết thời gian | Chờ chuyến bay hai tiếng nên em đọc sách để kill time. | Nói cách bạn chờ. | I read to kill time at the airport. | |
| g234 | **get along with** | Hợp với / hoà thuận với | Em get along with đồng nghiệp mới rất tốt. | Nói bạn hợp với ai. | I get along with my roommate. | |
| g236 | **look after** | Chăm sóc | Cuối tuần em look after em bé giúp chị. | Nhờ hoặc nhận chăm sóc ai. | Can you look after my dog this weekend? | |
| g239 | **break up** | Chia tay | Hai đứa break up từ hè năm ngoái rồi. | Kể chuyện đã chia tay. | I heard they decided to break up last summer. | |
| g240 | **have a crush on** | Phải lòng / thích thầm | Hình như em have a crush on bạn cùng lớp. | Thú nhận đang để ý ai. | I think I have a crush on her. | |
| g242 | **I'm here for you** | Mình luôn ở đây vì bạn | Có chuyện gì cứ gọi, I'm here for you. | An ủi bạn đang buồn. | Whatever happens, I'm here for you. | |
| g245 | **hand in** | Nộp (bài) | Thứ Sáu là hạn hand in bài luận cho cô. | Hỏi hạn nộp bài. | When do I have to hand in the essay? | |
| g247 | **fail the exam** | Trượt kỳ thi | Em sợ fail the exam vì chưa ôn hết chương cuối. | Nói bạn lo trượt thi. | I'm afraid I'll fail the exam. | |
| g248 | **learn by heart** | Học thuộc lòng | Em phải learn by heart cả bài thơ này trước mai. | Nói bạn học thuộc. | I have to learn by heart this whole poem. | |
| g251 | **drop out** | Bỏ học | Anh định drop out để đi làm khởi nghiệp. | Nói về việc bỏ học. | I almost had to drop out in my first year. | |
| g252 | **a piece of cake** | Dễ như ăn kẹo | Bài kiểm tra hôm nay a piece of cake, em làm xong sớm. | Nói việc rất dễ. | That test was a piece of cake. | |
| g253 | **I'm fed up** | Mình chán ngấy rồi | I'm fed up với cái ứng dụng cứ treo hoài. | Than phiền vì quá mệt mỏi. | I'm fed up with this traffic. | |
| g261 | **I'm proud of you** | Mình tự hào về bạn | Thi đậu rồi à? I'm proud of you! | Khen ngợi ai. | I'm proud of you for trying. | |
| g263 | **it's not a big deal** | Không có gì to tát | Lỡ quên thôi mà, it's not a big deal đâu. | Trấn an ai. | Don't apologise, it's not a big deal. | |
| g264 | **I can't stand** | Mình không chịu nổi | I can't stand tiếng ồn ở công trường bên cạnh. | Than phiền. | I can't stand the noise. | |
| g266 | **call an ambulance** | Gọi xe cấp cứu | Có người ngất rồi, mau call an ambulance! | Kêu cứu. | Please call an ambulance! | |
| g268 | **my phone was stolen** | Điện thoại mình bị trộm | Em báo công an vì my phone was stolen ngoài chợ. | Báo mất điện thoại. | My phone was stolen on the bus. | |
| g272 | **it's an emergency** | Đây là trường hợp khẩn cấp | Làm ơn gọi giúp bác sĩ, it's an emergency. | Báo khẩn cấp. | Please hurry, it's an emergency. | |
| g276 | **make a toast** | Nâng ly chúc mừng | Anh được mời make a toast cho cô dâu chú rể. | Phát biểu nâng ly. | I would like to make a toast. | |
| g278 | **bring a friend** | Dẫn theo bạn | Tiệc tối nay bạn có thể bring a friend nếu muốn. | Mời dẫn bạn đi cùng. | Feel free to bring a friend. | |
| g279 | **dress code** | Quy định trang phục | Bữa tiệc này có dress code là đồ đen. | Hỏi cách ăn mặc. | Is there a dress code? | |
| g282 | **see you around** | Hẹn gặp lại | Mình đi trước nhé, see you around! | Tạm biệt thân mật. | It was nice talking. See you around. | |
| g284 | **on the corner** | Ở góc phố | Quán cà phê nằm on the corner của hai con đường. | Chỉ vị trí. | It's on the corner, next to the bank. | |
| g285 | **across from** | Đối diện | Nhà thuốc ở across from trường học. | Chỉ vị trí. | It's across from the post office. | |
| g289 | **fill it up** | Đổ đầy bình | Anh ơi, fill it up cho em nhé. | Nói với nhân viên xăng. | Fill it up, please. | |
| g291 | **I'll drop you off** | Mình sẽ thả bạn xuống | Đi cùng đường mà, I'll drop you off ở nhà. | Đề nghị đưa ai. | I'll drop you off at the station. | |
| g292 | **give me a ride** | Cho mình đi nhờ | Xe em hỏng, anh give me a ride về nhà được không? | Nhờ đi nhờ xe. | Could you give me a ride to the airport? | |
| g295 | **a size smaller** | Nhỏ hơn một cỡ | Cái này rộng quá, cho em a size smaller. | Xin cỡ nhỏ hơn. | Do you have it in a size smaller? | |
| g296 | **out of stock** | Hết hàng | Mẫu này out of stock rồi, mai mới có. | Hỏi vì sao hết. | Sorry, that one is out of stock. | |
| g297 | **gift wrap** | Gói quà | Cho em gift wrap cái này nhé, tặng bạn. | Nhờ gói quà. | Could you gift wrap it, please? | |
| g298 | **free shipping** | Miễn phí vận chuyển | Đơn hàng trên 500k được free shipping. | Hỏi phí ship. | Is there free shipping for this order? | |
| g299 | **track my order** | Theo dõi đơn hàng | Em vào app để track my order xem đã giao chưa. | Hỏi đơn hàng ở đâu. | How can I track my order? | |
| g300 | **exchange it** | Đổi hàng | Áo hơi chật, em muốn exchange it lấy cỡ lớn. | Xin đổi hàng. | Can I exchange it for a larger size? | |
| g306 | **run an errand** | Chạy việc vặt | Chị ra ngoài run an errand một chút rồi về. | Nói đi làm việc vặt. | I have to run an errand this afternoon. | |
| g307 | **pay the bills** | Thanh toán hoá đơn | Đầu tháng nào em cũng pay the bills qua app. | Nói về hoá đơn. | I need to pay the bills today. | |
| g312 | **on the other hand** | Mặt khác | On the other hand, giá thuê ở đây khá rẻ. | Nêu mặt thứ hai. | On the other hand, the price is good. | |
| g314 | **as far as I know** | Theo như mình biết | As far as I know, quán đó đóng cửa lúc 10 giờ. | Nói điều bạn biết. | As far as I know, he left early. | |
| g315 | **the thing is** | Vấn đề là | The thing is, em chưa có đủ tiền để mua. | Nêu vấn đề. | The thing is, I have no time. | |
| g316 | **fair enough** | Cũng có lý | Anh nói vậy thì fair enough, em đồng ý. | Chấp nhận lý lẽ. | Fair enough, let us do it your way. | |
| g318 | **no offense** | Không có ý xúc phạm | No offense, nhưng em nghĩ cách này hơi chậm. | Góp ý khéo. | No offense, but I disagree. | |
| g319 | **in other words** | Nói cách khác | In other words, bạn cần thêm thời gian để hoàn thành. | Diễn đạt lại. | In other words, we need more time. | |
| g320 | **speaking of** | Nhắc mới nhớ | Speaking of du lịch, em đã đặt vé đi Phú Quốc chưa? | Chuyển đề tài. | Speaking of travel, where are you going? | |
| g332 | **I mean** | Ý mình là | I mean, ở đây mọi thứ đều khá ổn, chỉ hơi ồn thôi. | Nói rõ ý hơn. | I mean, it was not that bad. | |
| g333 | **I'm not following** | Mình chưa theo kịp | Xin lỗi, I'm not following, anh giải thích lại được không? | Nói bạn chưa hiểu. | Sorry, I'm not following. Can you explain? | |
| g334 | **could you be more specific** | Bạn nói cụ thể hơn được không | Anh nói chung chung quá, could you be more specific về thời gian? | Nhờ nói rõ hơn. | Could you be more specific about the date? | |
| g338 | **would you mind** | Bạn có phiền không | Would you mind đổi chỗ cho em được không? | Nhờ nhẹ nhàng. | Would you mind closing the door? | |
| g339 | **do you need a hand** | Bạn cần giúp một tay không | Thấy chị xách nặng, do you need a hand không ạ? | Đề nghị giúp. | Do you need a hand with those bags? | |
| g342 | **why don't you** | Sao bạn không | Why don't you thử hỏi trực tiếp sếp xem? | Gợi ý nhẹ. | Why don't you ask him yourself? | |
| g343 | **if I were you** | Nếu mình là bạn | If I were you, mình sẽ nhận lời mời đó ngay. | Cho lời khuyên. | If I were you, I would take the offer. | |
| g346 | **what would you do** | Nếu là bạn thì bạn sẽ làm gì | What would you do nếu bị mất hộ chiếu? | Hỏi ý kiến người khác. | What would you do in my place? | |
| g347 | **I suggest** | Mình đề nghị | I suggest chúng ta họp lại vào sáng thứ Ba. | Đưa ra đề xuất. | I suggest we meet on Tuesday. | |
| g350 | **in my opinion** | Theo ý mình | In my opinion, phương án thứ hai tốt hơn. | Nêu ý kiến. | In my opinion, it is too expensive. | |
| g351 | **I totally agree** | Mình hoàn toàn đồng ý | I totally agree với anh, cách đó hợp lý nhất. | Đồng ý mạnh. | I totally agree with you. | |
| g352 | **I'm not sure about that** | Mình không chắc về điều đó | I'm not sure about that, để em kiểm tra lại đã. | Bày tỏ nghi ngờ. | I'm not sure about that. | |
| g353 | **that depends** | Còn tuỳ | Đi taxi hay xe buýt? That depends vào giờ nào. | Trả lời chưa chắc. | Well, that depends on the weather. | |
| g354 | **you have a point** | Bạn nói cũng có lý | You have a point, em chưa nghĩ tới điều đó. | Công nhận lý lẽ. | You have a point there. | |
| g365 | **I'm sorry to hear that** | Mình rất tiếc khi nghe vậy | I'm sorry to hear that, bạn cần mình giúp gì không? | Chia buồn. | I'm sorry to hear that. | |
| g367 | **you'll be fine** | Bạn sẽ ổn thôi | Đừng lo cho buổi thi, you'll be fine. | Trấn an. | Don't worry, you'll be fine. | |
| g368 | **hang in there** | Cố lên nhé | Dự án sắp xong rồi, hang in there! | Động viên. | Hang in there, it will get better. | |
| g369 | **you deserve it** | Bạn xứng đáng mà | Làm việc chăm vậy thì you deserve it. | Khen thành quả. | You deserve it, you worked hard. | |
| g370 | **keep up the good work** | Cứ phát huy nhé | Kết quả tháng này rất tốt, keep up the good work. | Khen đồng nghiệp. | Keep up the good work! | |
| g372 | **just a trim** | Chỉ tỉa nhẹ thôi | Đừng cắt ngắn, just a trim thôi nhé anh. | Dặn thợ cắt tóc. | Just a trim, please. | |
| g377 | **when will it be ready** | Khi nào xong | When will it be ready để em qua lấy? | Hỏi bao giờ xong. | When will it be ready? | |
| g378 | **drop off** | Gửi lại / mang đến | Em sẽ drop off đồ giặt lúc 5 giờ chiều. | Nói việc gửi đồ. | I need to drop off my laundry. | |
| g385 | **not too spicy** | Đừng cay quá | Cho em phở này not too spicy nhé. | Dặn món ăn. | Not too spicy, please. | |
| g386 | **could we have the check** | Cho chúng tôi tính tiền | Ăn xong rồi, could we have the check ạ? | Xin hoá đơn. | Could we have the check, please? | |
| g387 | **order delivery** | Gọi đồ giao tận nơi | Mưa quá nên mình order delivery thôi. | Nói về gọi đồ. | Let's order delivery tonight. | |
| g390 | **cancel my booking** | Huỷ đặt chỗ | Em muốn cancel my booking vì lịch thay đổi. | Huỷ đặt chỗ. | I need to cancel my booking. | |
| g391 | **confirm my reservation** | Xác nhận đặt chỗ | Em gọi để confirm my reservation tối thứ Bảy. | Xác nhận đặt chỗ. | I would like to confirm my reservation. | |
| g393 | **a tourist attraction** | Điểm du lịch | Chùa này là a tourist attraction nổi tiếng nhất Huế. | Hỏi điểm tham quan. | What is a tourist attraction worth seeing here? | |
| g395 | **entrance fee** | Phí vào cửa | Entrance fee là bao nhiêu một người vậy? | Hỏi giá vé. | How much is the entrance fee? | |
| g396 | **a guided tour** | Tour có hướng dẫn viên | Em đăng ký a guided tour cho dễ hiểu lịch sử. | Hỏi về tour. | Is there a guided tour? | |
| g398 | **jet lag** | Lệch múi giờ | Mới bay về từ Mỹ nên em còn jet lag, buồn ngủ cả ngày. | Nói bạn mệt vì lệch giờ. | I'm still suffering from jet lag. | |
| g399 | **a local dish** | Món địa phương | Đến Huế nhớ thử a local dish là bún bò. | Hỏi món địa phương. | Could you recommend a local dish? | |
| g404 | **I highly recommend** | Mình rất khuyên bạn nên xem | I highly recommend bộ phim đó, hay lắm. | Giới thiệu phim. | I highly recommend this book. | |
| g405 | **it was a waste of time** | Phí thời gian | Phim dở thật, it was a waste of time. | Chê phim. | It was a waste of time. | |
| g406 | **no spoilers** | Đừng tiết lộ nội dung | Mình chưa xem tập cuối, no spoilers nhé! | Dặn đừng kể nội dung. | No spoilers, please! | |
| g407 | **follow me on** | Theo dõi mình trên | Follow me on Instagram để xem ảnh chuyến đi. | Chia sẻ mạng xã hội. | You can follow me on Instagram. | |
| g409 | **scroll through** | Lướt xem | Em thường scroll through điện thoại trước khi ngủ. | Nói thói quen lướt mạng. | I scroll through my feed every night. | |
| g410 | **tag me** | Gắn thẻ mình | Đăng ảnh thì tag me nhé! | Nhờ gắn thẻ. | Tag me in the photo. | |
| g413 | **join a gym** | Đăng ký phòng tập | Năm nay em quyết định join a gym. | Nói kế hoạch tập. | I want to join a gym. | |
| g414 | **stay in shape** | Giữ dáng | Anh chạy bộ để stay in shape. | Nói về giữ dáng. | I run to stay in shape. | |
| g415 | **a day off from work** | Một ngày nghỉ làm | Em xin a day off from work để đi khám. | Nói muốn nghỉ. | I need a day off from work. | |
| g416 | **get enough sleep** | Ngủ đủ giấc | Em phải get enough sleep nếu muốn tỉnh táo. | Nhắc ngủ đủ. | You need to get enough sleep. | |
| g423 | **no signal** | Không có sóng | Ở đây no signal nên em không gọi được. | Báo mất sóng. | Sorry, I have no signal here. | |
| g424 | **out of battery** | Hết pin | Điện thoại em out of battery nên tắt máy. | Báo hết pin. | My phone is out of battery. | |
| g425 | **take a screenshot** | Chụp màn hình | Em take a screenshot gửi anh xem lỗi. | Nhờ chụp màn hình. | Can you take a screenshot of it? | |
| g427 | **it's not loading** | Nó không tải được | Trang web it's not loading, chắc mạng yếu. | Báo không tải được. | The page, it's not loading. | |
| g428 | **connect to the Wi-Fi** | Kết nối Wi-Fi | Em chưa connect to the Wi-Fi của quán được. | Hỏi cách kết nối. | How do I connect to the Wi-Fi? | |
| g430 | **scan the QR code** | Quét mã QR | Anh scan the QR code để xem thực đơn nhé. | Hướng dẫn quét QR. | Please scan the QR code to pay. | |
| g436 | **we have a lot in common** | Tụi mình có nhiều điểm chung | Nói chuyện mới biết we have a lot in common. | Nhận xét điểm chung. | It seems we have a lot in common. | |
| g437 | **introduce you to** | Giới thiệu bạn với | Để mình introduce you to anh Nam, bạn của mình. | Giới thiệu người. | Let me introduce you to my manager. | |
| g438 | **I've heard a lot about you** | Mình nghe nhiều về bạn rồi | I've heard a lot about you từ anh Minh. | Chào lần đầu gặp. | I've heard a lot about you. | |
| g439 | **get to know** | Tìm hiểu / làm quen | Mình muốn get to know đồng nghiệp mới nhiều hơn. | Nói muốn làm quen. | I would love to get to know you better. | |
| g441 | **argue with** | Cãi nhau với | Em không muốn argue with chị về chuyện nhỏ. | Nói về cãi vã. | I do not want to argue with you. | |
| g442 | **make up** | Làm lành | Hai đứa cãi nhau rồi mà cuối cùng cũng make up. | Kể chuyện làm lành. | We had a fight, but we will make up soon. | |
| g443 | **I'm writing to** | Mình viết thư này để | I'm writing to hỏi về vị trí tuyển dụng. | Mở đầu email. | I'm writing to ask about the position. | |
| g444 | **please find attached** | Xin xem tệp đính kèm | Please find attached bản báo giá em đã chuẩn bị. | Gửi tài liệu đính kèm trong email. | Please find attached the contract. | |
| g445 | **best regards** | Trân trọng | Cuối email em ký best regards cho lịch sự. | Kết thúc email. | Best regards, Lan. | |
| g449 | **let me get back to you** | Để mình trả lời bạn sau | Let me get back to you sau khi hỏi sếp nhé. | Hẹn trả lời sau. | Let me get back to you by tomorrow. | |
| g453 | **think it over** | Suy nghĩ kỹ | Em cần think it over trước khi trả lời anh. | Xin thời gian. | I need to think it over. | |
| g454 | **sign the contract** | Ký hợp đồng | Thứ Sáu hai bên sẽ sign the contract. | Nói về ký hợp đồng. | We will sign the contract on Friday. | |
| g457 | **the landlord** | Chủ nhà | Em gọi the landlord để báo vòi nước bị rò. | Nói về chủ nhà. | I need to call the landlord. | |
| g458 | **a deposit** | Tiền đặt cọc | Thuê nhà phải đóng a deposit hai tháng. | Hỏi tiền cọc. | Do I need a deposit? | |
| g461 | **keep the noise down** | Giữ yên lặng | Khuya rồi, anh keep the noise down giúp em nhé. | Nhờ bớt ồn. | Could you keep the noise down, please? | |
| g462 | **the power is out** | Mất điện | The power is out cả khu từ chiều. | Báo mất điện. | The power is out in my building. | |
| g463 | **there is a leak** | Bị rò rỉ | There is a leak ở trần phòng tắm. | Báo rò nước. | There is a leak in the kitchen. | |
| g464 | **move the furniture** | Dọn đồ đạc | Cuối tuần mình move the furniture sang phòng mới. | Nói chuyện chuyển nhà. | Can you help me move the furniture? | |
| g465 | **no big deal** | Không có gì to tát | Lỡ làm đổ nước thôi, no big deal. | Trấn an. | It is no big deal. | |
| g468 | **sort of** | Hơi hơi / kiểu như | Em hiểu bài chưa? Sort of, còn phần cuối thì chưa. | Trả lời nửa vời. | I sort of understand it. | |
| g475 | **be about to** | Sắp sửa làm gì | Anh vừa be about to gọi cho em thì em nhắn tới đúng lúc. | Bạn sắp làm gì đó thì được hỏi. | Sorry, I might be about to lose signal. Can I call you back? | |
| g476 | **used to** | Từng (hồi trước hay làm, giờ không) | Hồi nhỏ em used to ghét rau, giờ thì ăn gì cũng được. | Kể về một thói quen cũ đã bỏ. | I used to hate vegetables, but now I love them. | |
| g477 | **end up** | Rốt cuộc lại, cuối cùng thành | Đi tìm quán phở mà cả nhóm end up ăn cơm tấm. | Kể kết quả ngoài dự định. | We always end up eating late on Fridays. | |
| g478 | **come across** | Tình cờ thấy, tình cờ gặp | Dọn tủ thì em come across mấy tấm ảnh hồi cấp ba. | Kể bạn tình cờ tìm thấy một món đồ cũ. | I did not expect to come across my old teacher at the mall. | |
| g479 | **turn out** | Hoá ra, rốt cuộc là | Tưởng bài khó lắm, turn out lại làm xong trong mười phút. | Nói điều hoá ra khác với dự đoán. | The trip might turn out better than we think. | |
| g480 | **run into** | Tình cờ gặp ai | Em run into thầy cũ ở siêu thị, thầy vẫn nhớ tên em. | Kể bạn tình cờ gặp người quen. | I might run into her at the party tonight. | |
| g481 | **look into** | Xem xét, tìm hiểu (một vấn đề) | Chị ghi nhận rồi, để chị look into vụ hoá đơn này cho em. | Hứa với khách sẽ xem lại vấn đề. | I will look into it and let you know by tomorrow. | |
| g482 | **set up** | Sắp xếp, cài đặt, thiết lập | Anh set up giúp em cuộc họp thứ Hai với bên khách nhé. | Nhờ đồng nghiệp đặt lịch họp. | Could you set up a meeting for Monday morning? | |
| g483 | **call off** | Huỷ (một việc đã định) | Mưa to quá nên cả nhóm phải call off buổi dã ngoại. | Báo tin buổi hẹn bị huỷ. | They had to call off the picnic because of the rain. | |
| g484 | **put off** | Trì hoãn | Đừng put off việc khó nhất đến phút cuối, mệt lắm. | Khuyên bạn bớt trì hoãn. | Try not to put off the hard part of the project. | |
| g485 | **it depends** | Còn tuỳ | Hỏi đi Đà Lạt mất bao lâu thì it depends, kẹt xe là khác ngay. | Trả lời một câu hỏi mà đáp án không chắc. | It depends on the weather. Let me check the forecast. | |
| g486 | **i was wondering if** | Mình đang không biết liệu... (nhờ lịch sự) | Email của em mở đầu bằng i was wondering if chị rảnh thứ Năm không. | Nhờ người lạ giúp, thật lịch sự. | I was wondering if you could help me with this form. | |
| g488 | **i hate to bother you** | Ngại làm phiền bạn quá nhưng... | I hate to bother you, nhưng chị chỉ em chỗ lấy vé với. | Mở đầu một lời nhờ, thật nhẹ nhàng. | I hate to bother you, but could you check this for me? | |
| g489 | **good point** | Ý hay đấy, bạn nói có lý | Cả nhóm im lặng một lúc rồi Lan nói good point, mình quên khoản phí đó. | Công nhận ý của người đối diện. | Good point. I had not thought about the cost. | |
| g490 | **i see what you mean** | Mình hiểu ý bạn rồi | Anh giải thích bằng ví dụ thì em mới i see what you mean. | Cho người ta biết bạn đã hiểu. | I see what you mean, but I still prefer the first option. | |
| g491 | **get cold feet** | Chùn bước vào phút chót | Sắp ký hợp đồng thì ông chủ get cold feet và đòi xem lại. | Kể ai đó bỗng sợ trước ngày quan trọng. | Many people get cold feet right before a big decision. | |
| g492 | **under the weather** | Hơi mệt, không khoẻ lắm | Em hơi under the weather nên hôm nay xin về sớm nhé. | Xin nghỉ vì không khoẻ. | I am feeling a bit under the weather today. | |
| g493 | **break the ice** | Phá vỡ không khí ngượng ngùng | Anh kể chuyện vui đầu buổi để break the ice cho cả phòng. | Nói cách bắt chuyện với người mới. | A quick joke can help break the ice at a party. | |
| g494 | **once in a blue moon** | Hiếm lắm mới có một lần | Anh ấy once in a blue moon mới chịu nấu ăn, mà lần nào cũng ngon. | Nói việc hiếm khi xảy ra. | We only eat out once in a blue moon. | |
| g495 | **keep an eye on** | Để mắt tới, trông chừng | Chị keep an eye on cái nồi giúp em, em xuống lấy đồ chút. | Nhờ hàng xóm trông đồ. | Could you keep an eye on my bag for a minute? | |
| g496 | **sleep on it** | Để mai suy nghĩ thêm | Quyết định lớn vậy thì cứ sleep on it một đêm cho chắc. | Xin thêm thời gian trước khi quyết. | Let me sleep on it and give you an answer tomorrow. | |
| g497 | **at the last minute** | Vào phút chót | Sếp đổi lịch at the last minute nên cả nhóm phải làm thâu đêm. | Than phiền về thay đổi sát giờ. | They cancelled the flight at the last minute. | |

## Nâng cao (99)

| Id | Cụm | Nghĩa | Câu dùng thật | Tình huống | Câu mẫu | Duyệt |
|---|---|---|---|---|---|---|
| g033 | **bring up** | Nêu ra (một vấn đề) | Đừng bring up chuyện tăng lương ngay đầu buổi họp, đợi lúc sếp vui đã. | Nói rằng bạn muốn nêu thêm một vấn đề trong cuộc họp. | I'd like to bring up one more issue before we finish. | |
| g034 | **push back** | Lùi lịch; phản đối | Khách xin push back hạn chót thêm một tuần vì chưa duyệt xong thiết kế. | Đề nghị dời cuộc họp sang thứ Hai tuần sau. | Can we push back the meeting to next Monday? | |
| g035 | **cut corners** | Làm ẩu cho nhanh, cho rẻ | Xây nhà mà cut corners ở phần móng thì vài năm là nứt hết. | Nói với cả nhóm là gấp mấy cũng không được làm ẩu. | We're in a hurry, but we can't cut corners on safety. | |
| g036 | **on short notice** | Báo gấp, sát giờ | Xin lỗi vì báo on short notice, nhưng chiều nay em phải nghỉ để đưa mẹ đi khám. | Xin lỗi vì nhờ đồng nghiệp làm thay vào phút chót. | Sorry to ask on short notice, but could you cover for me today? | |
| g037 | **wrap up** | Kết thúc, chốt lại | Còn mười phút nữa là hết giờ, mình wrap up cuộc họp ở đây nhé. | Đề nghị kết thúc cuộc họp, mai bàn tiếp. | Let's wrap up the meeting here and continue tomorrow. | |
| g038 | **fall through** | Đổ bể, không thành | Kế hoạch đi Phú Quốc có thể fall through vì cả nhóm không ai xin nghỉ được. | Kể với bạn là thoả thuận với khách có thể không thành. | I'm afraid the deal might fall through. | |
| g039 | **think outside the box** | Nghĩ khác đi, sáng tạo | Ngân sách quảng cáo ít thì phải think outside the box, quay video bằng điện thoại cũng được. | Khuyến khích cả nhóm nghĩ cách mới cho chiến dịch. | We need to think outside the box for this campaign. | |
| g040 | **get the hang of** | Bắt đầu quen tay | Mới đầu dùng phần mềm kế toán thấy rối, làm một tuần là get the hang of liền. | Nói với sếp là bạn đã bắt đầu quen việc. | It was hard at first, but I'm starting to get the hang of it. | |
| g056 | **no hard feelings** | Đừng giận nhé | Mình thua vụ cược thì thôi, no hard feelings nha, mai mình khao ly cà phê. | Nói với bạn sau một cuộc tranh cãi nhỏ. | It's fine. No hard feelings, okay? | |
| g107 | **could I get a late check-out** | Cho mình trả phòng muộn được không | Chuyến bay tối nên em hỏi could I get a late check-out tới ba giờ chiều. | Xin trả phòng muộn vì chuyến bay chiều tối. | Could I get a late check-out? My flight is at night. | |
| g130 | **how often should I take** | Mình nên uống bao lâu một lần | Nhận thuốc rồi em hỏi how often should I take thuốc này, trước hay sau ăn. | Hỏi dược sĩ cách uống thuốc. | How often should I take this medicine? | |
| g142 | **salary expectations** | Mức lương mong muốn | Câu hỏi về salary expectations thì nên nói một khoảng chứ đừng một con số cứng. | Trả lời về mức lương mong muốn một cách khéo léo. | My salary expectations are between twenty and twenty-five million. | |
| g146 | **could I speak to the manager** | Cho mình gặp quản lý | Chuyện không giải quyết được thì em nói could I speak to the manager một cách lịch sự. | Xin gặp quản lý khi nhân viên không giải quyết được. | Could I speak to the manager, please? | |
| g148 | **that's not acceptable** | Chuyện này không chấp nhận được | Đặt phòng hướng biển mà được xếp phòng nhìn tường thì that's not acceptable. | Nói với khách sạn bạn không chấp nhận phòng bị đổi. | I booked a sea view, so that's not acceptable. | |
| g149 | **I'm not satisfied with** | Mình không hài lòng với | Sau lần sửa thứ ba, I'm not satisfied with chất lượng dịch vụ bên anh. | Phản hồi về dịch vụ chưa tốt. | I'm not satisfied with the repair service. | |
| g161 | **it keeps crashing** | Nó cứ bị treo | Ứng dụng mới cập nhật mà it keeps crashing, mở lên là tắt. | Báo lỗi ứng dụng bị treo liên tục. | The app is new, but it keeps crashing. | |
| g165 | **it slipped my mind** | Mình quên mất tiêu | Xin lỗi chị, it slipped my mind chuyện gửi hoá đơn, em gửi ngay bây giờ. | Xin lỗi vì lỡ quên một việc nhỏ. | I'm so sorry, it slipped my mind. I'll do it now. | |
| g166 | **I couldn't agree more** | Mình hoàn toàn đồng ý | Sếp nói cần thêm người cho nhóm thì cả phòng đều I couldn't agree more. | Bày tỏ bạn hoàn toàn đồng ý với một ý kiến. | I couldn't agree more. We need more people. | |
| g168 | **let's agree to disagree** | Mình cứ giữ ý kiến riêng nhé | Cãi nhau mãi không ai chịu ai thì let's agree to disagree rồi đi ăn. | Kết thúc một cuộc tranh luận một cách hoà nhã. | We see it differently, so let's agree to disagree. | |
| g170 | **that makes two of us** | Mình cũng vậy | Anh cũng mất ngủ vì deadline à, that makes two of us. | Đồng cảm khi bạn cũng có chung hoàn cảnh. | You're tired too? That makes two of us. | |
| g172 | **cut me some slack** | Châm chước cho mình đi | Mới vào làm một tuần mà, cut me some slack, em còn đang học việc. | Xin đồng nghiệp bớt khắt khe khi bạn mới làm. | I'm new here. Please cut me some slack. | |
| g173 | **I'm swamped** | Mình ngập đầu việc | Cuối quý nên I'm swamped, chắc cuối tuần sau em mới gặp anh được. | Từ chối hẹn vì quá bận. | Sorry, I'm swamped this week. Can we meet next week? | |
| g174 | **rain check** | Hẹn dịp khác | Tối nay em bận nên cho em rain check, tuần sau em mời lại nha. | Xin hẹn lại lời mời một cách lịch sự. | Can I take a rain check? I'm busy tonight. | |
| g175 | **take it with a grain of salt** | Nghe thôi, đừng tin hoàn toàn | Tin đồn trên mạng thì take it with a grain of salt, chờ thông báo chính thức. | Khuyên bạn đừng tin hoàn toàn một tin đồn. | Take it with a grain of salt until it's confirmed. | |
| g177 | **bear with me** | Vui lòng chờ mình một chút | Hệ thống đang chậm, bear with me vài phút để em tra giùm anh. | Xin khách chờ trong lúc bạn tra cứu. | Bear with me for a moment while I check. | |
| g178 | **better late than never** | Muộn còn hơn không | Cuối cùng anh cũng đi khám sức khoẻ rồi, better late than never. | Nói với bạn sau khi họ làm việc trễ. | You finally did it. Better late than never! | |
| g179 | **I'm all ears** | Mình đang nghe đây | Có chuyện gì cứ kể đi, I'm all ears, em không vội gì cả. | Mời bạn nói ra điều họ đang nghĩ. | Go ahead, I'm all ears. | |
| g180 | **it goes without saying** | Khỏi cần nói cũng biết | It goes without saying là hợp đồng này cần được bảo mật tuyệt đối. | Nhấn mạnh một điều hiển nhiên. | It goes without saying that this stays confidential. | |
| g181 | **I'm running behind schedule** | Mình đang trễ tiến độ | Cả nhóm I'm running behind schedule vì lỗi hệ thống, tuần sau sẽ bù lại. | Báo sếp là công việc đang trễ tiến độ. | I'm running behind schedule, but I'll catch up. | |
| g194 | **hand in my resignation** | Nộp đơn nghỉ việc | Sau nhiều đêm suy nghĩ, anh quyết định hand in my resignation vào thứ Hai. | Báo sếp bạn nghỉ việc. | I want to hand in my resignation, effective next month. | |
| g198 | **take the lead** | Đứng ra dẫn dắt | Không ai nói gì nên anh quyết định take the lead trong buổi họp. | Đề nghị bạn dẫn dắt dự án. | Would you like to take the lead on this? | |
| g199 | **off the record** | Nói riêng, không ghi lại | Off the record, em nghĩ kế hoạch này sẽ khó thành công. | Nói ý riêng với đồng nghiệp. | Off the record, I think we should wait. | |
| g212 | **out of my price range** | Quá tầm giá của mình | Căn hộ đó đẹp nhưng out of my price range mất rồi. | Từ chối vì giá cao. | It's lovely, but it's out of my price range. | |
| g231 | **play it by ear** | Tuỳ cơ ứng biến | Chưa có kế hoạch cụ thể đâu, mình play it by ear thôi. | Nói bạn chưa lên kế hoạch. | We'll just play it by ear. | |
| g237 | **take after** | Giống (người thân) | Con bé take after mẹ, cũng hay cười như vậy. | Nhận xét về nét giống. | You really take after your father. | |
| g241 | **ask someone out** | Rủ ai đi hẹn hò | Anh nghĩ mãi mới dám ask someone out vào cuối tuần. | Nói bạn muốn rủ ai đi chơi. | I was too shy to ask someone out. | |
| g249 | **brush up on** | Ôn lại | Trước chuyến đi Mỹ, em brush up on tiếng Anh một chút. | Nói bạn ôn lại kiến thức. | I need to brush up on my English. | |
| g265 | **burn out** | Kiệt sức vì làm việc | Cứ thế này anh sẽ burn out mất. | Cảnh báo kiệt sức. | If you don't rest, you'll burn out. | |
| g283 | **save the date** | Ghi nhớ ngày này | Thiệp mời gửi trước để mọi người save the date. | Mời bạn dự sự kiện. | Please save the date, it is on the 20th. | |
| g288 | **pull over** | Tấp vào lề | Anh làm ơn pull over ở chỗ kia giúp em. | Nhờ tài xế dừng. | Could you pull over here, please? | |
| g311 | **in the meantime** | Trong lúc đó | In the meantime, em sẽ tiếp tục tìm giải pháp khác. | Nói việc làm trong lúc chờ. | I'll start on the draft in the meantime. | |
| g313 | **come to think of it** | Nghĩ lại thì | Come to think of it, em từng gặp chị ấy ở hội thảo. | Chợt nhớ ra điều gì. | Come to think of it, I saw him yesterday. | |
| g317 | **hear me out** | Cho mình nói hết đã | Hear me out, em chưa nói xong kế hoạch mà. | Xin được nói hết. | Hear me out before you decide. | |
| g321 | **to make a long story short** | Nói tóm lại | To make a long story short, tụi mình đã lỡ chuyến bay. | Tóm tắt chuyện dài. | To make a long story short, we missed it. | |
| g323 | **that rings a bell** | Nghe quen quen | Cái tên đó that rings a bell, hình như mình từng gặp. | Nói bạn thấy quen. | Hmm, that rings a bell. | |
| g324 | **for the time being** | Tạm thời | For the time being, mình ở nhà bạn cho đến khi tìm được phòng. | Nói giải pháp tạm. | For the time being, this will do. | |
| g335 | **what I meant was** | Ý mình muốn nói là | What I meant was lịch họp nên dời sang tuần sau. | Nói lại cho đúng ý. | What I meant was that we need more time. | |
| g344 | **you might want to** | Có thể bạn nên | You might want to kiểm tra lại số liệu trước khi gửi. | Gợi ý khéo. | You might want to double-check that. | |
| g345 | **it might be a good idea to** | Có thể là ý hay nếu | It might be a good idea to hỏi ý kiến khách trước. | Đề xuất lịch sự. | It might be a good idea to start earlier. | |
| g355 | **I beg to differ** | Xin phép được không đồng ý | I beg to differ, số liệu này chưa phản ánh đúng. | Phản đối lịch sự. | I beg to differ, if I may. | |
| g356 | **I see it differently** | Mình nhìn khác bạn | I see it differently, vì khách hàng cần sự đơn giản. | Bất đồng lịch sự. | I see it differently, to be honest. | |
| g357 | **for what it's worth** | Dù sao thì | For what it's worth, mình nghĩ bạn đã làm rất tốt. | Đưa ý kiến khiêm tốn. | For what it's worth, I like it. | |
| g358 | **I'm on the fence** | Mình còn lưỡng lự | Giữa hai căn hộ này I'm on the fence, chưa chọn được. | Nói bạn chưa quyết. | I'm on the fence about it. | |
| g359 | **it's a matter of** | Vấn đề nằm ở | It's a matter of thời gian thôi, đừng lo. | Nêu bản chất vấn đề. | It's a matter of time. | |
| g379 | **an extra charge** | Phụ phí | Giao hàng sau 10 giờ tối có an extra charge nhé. | Hỏi về phụ phí. | Is there an extra charge for that? | |
| g380 | **under warranty** | Còn bảo hành | Máy mua tháng trước nên còn under warranty. | Hỏi về bảo hành. | Is it still under warranty? | |
| g397 | **off the beaten track** | Nơi ít du khách | Mình thích đi off the beaten track, tránh chỗ đông. | Nói sở thích du lịch. | We love places off the beaten track. | |
| g400 | **the exchange rate** | Tỷ giá | Hôm nay the exchange rate thay đổi nên đổi tiền chưa lời. | Hỏi tỷ giá. | What is the exchange rate today? | |
| g401 | **travel light** | Đi du lịch nhẹ hành lý | Em luôn travel light, chỉ mang một ba lô. | Nói cách bạn đi. | I like to travel light. | |
| g408 | **go viral** | Lan truyền mạnh | Đoạn clip đó go viral chỉ sau một đêm. | Nói về nội dung nổi tiếng. | I hope the video will go viral overnight. | |
| g411 | **a trending topic** | Chủ đề đang thịnh hành | Vụ này đang là a trending topic trên mạng. | Nói về xu hướng. | It is a trending topic right now. | |
| g417 | **stay hydrated** | Uống đủ nước | Trời nóng nhớ stay hydrated nhé. | Nhắc uống nước. | Remember to stay hydrated. | |
| g418 | **cut down on** | Giảm bớt | Bác sĩ khuyên anh cut down on đường và muối. | Nói giảm thói quen. | I am trying to cut down on sugar. | |
| g420 | **sprain my ankle** | Bị trật mắt cá | Em đá bóng và sprain my ankle hôm qua. | Nói về nguy cơ chấn thương. | I'm afraid I'll sprain my ankle in these shoes. | |
| g426 | **back up** | Sao lưu | Nhớ back up dữ liệu trước khi cập nhật máy. | Nhắc sao lưu. | Please back up your files first. | |
| g429 | **install the update** | Cài bản cập nhật | Máy nhắc em install the update tối nay. | Nói về cập nhật. | I will install the update tonight. | |
| g446 | **looking forward to hearing from you** | Mong sớm nhận được phản hồi | Cuối thư em viết looking forward to hearing from you. | Kết thư. | Looking forward to hearing from you. | |
| g447 | **as discussed** | Như đã trao đổi | As discussed, em gửi anh bản cập nhật hôm nay. | Nhắc lại thoả thuận. | As discussed, I will send the draft. | |
| g448 | **on behalf of** | Thay mặt | On behalf of cả nhóm, em xin cảm ơn quý khách. | Phát biểu thay mặt. | On behalf of the team, thank you. | |
| g450 | **raise a concern** | Nêu lên mối lo ngại | Em muốn raise a concern về tiến độ dự án. | Nêu vấn đề. | I want to raise a concern about the schedule. | |
| g451 | **meet halfway** | Nhượng bộ mỗi bên một nửa | Giá hai bên chênh nhau, mình meet halfway nhé. | Đề xuất thoả hiệp. | Let's meet halfway on the price. | |
| g452 | **a win-win** | Đôi bên cùng có lợi | Cách này là a win-win cho cả hai công ty. | Nói về thoả thuận. | I think this is a win-win for both of us. | |
| g455 | **under pressure** | Chịu áp lực | Em làm việc tốt khi under pressure. | Tự giới thiệu. | I work well under pressure. | |
| g456 | **hit the ground running** | Vào việc ngay lập tức | Chị ấy hit the ground running ngay tuần đầu. | Khen nhân viên mới. | She hit the ground running in her first week. | |
| g459 | **sign a lease** | Ký hợp đồng thuê | Em chuẩn bị sign a lease một năm. | Nói về hợp đồng thuê. | I am ready to sign a lease. | |
| g469 | **by any chance** | Tình cờ | By any chance chị có mang ô không? | Hỏi nhẹ nhàng. | Do you have a pen, by any chance? | |
| g471 | **it's about time** | Cũng đến lúc rồi | It's about time chúng ta đổi sang hệ thống mới. | Nói đã đến lúc. | It's about time we left. | |
| g472 | **look on the bright side** | Hãy nhìn mặt tích cực | Trễ chuyến bay rồi, nhưng look on the bright side, được ăn thêm. | An ủi. | Look on the bright side, you tried. | |
| g473 | **not a chance** | Không đời nào | Mai có đi chơi không? Not a chance, em còn nhiều việc. | Từ chối dứt khoát. | Not a chance, sorry. | |
| g474 | **you can say that again** | Bạn nói đúng quá | Trời nóng thật. You can say that again! | Đồng ý mạnh. | You can say that again! | |
| g498 | **call it a day** | Nghỉ thôi, hôm nay đến đây | Làm từ sáng tới giờ rồi, mình call it a day đi. | Đề nghị kết thúc buổi làm việc. | It is already eight o'clock. Let us call it a day. | |
| g499 | **in the long run** | Về lâu dài | Tiết kiệm lúc này thì in the long run mình sẽ nhẹ gánh hơn nhiều. | Nói về lợi ích lâu dài. | Learning slowly is better in the long run. | |
| g500 | **at the end of the day** | Rốt cuộc thì, nói cho cùng | At the end of the day, quyết định vẫn là của em. | Chốt lại ý chính trong một cuộc bàn bạc. | At the end of the day, you have to do what feels right. | |
| g501 | **the ball is in your court** | Đến lượt bạn quyết định | Tụi anh gửi đề xuất rồi, giờ the ball is in your court. | Nói với đối tác sau khi đã đưa đề nghị. | We have made our offer. The ball is in your court. | |
| g502 | **bite the bullet** | Cắn răng chịu, quyết làm điều khó | Cuối cùng em bite the bullet và nộp đơn nghỉ việc. | Nói về việc khó mà phải làm. | I decided to bite the bullet and talk to my boss. | |
| g503 | **burn the midnight oil** | Thức khuya làm việc | Tuần thi nào em cũng burn the midnight oil tới hai giờ sáng. | Kể thời gian cày khuya ôn bài. | We had to burn the midnight oil to finish the report. | |
| g504 | **a blessing in disguise** | Trong cái rủi có cái may | Trượt phỏng vấn đó hoá ra là a blessing in disguise, vì em tìm được việc tốt hơn. | Nói một chuyện xấu hoá ra có lợi. | Losing that job was a blessing in disguise. | |
| g505 | **spill the beans** | Lỡ tiết lộ bí mật | Đừng spill the beans về tiệc sinh nhật bất ngờ nha. | Dặn bạn giữ kín chuyện. | Please do not spill the beans about the surprise party. | |
| g506 | **hit the sack** | Đi ngủ (nói thân mật) | Mệt quá, em hit the sack sớm đây, mai còn họp. | Nói chuyện thân mật khi đi ngủ. | I am exhausted. I am going to hit the sack. | |
| g507 | **cost an arm and a leg** | Đắt cắt cổ | Cái điện thoại đó cost an arm and a leg, em đành chọn bản cũ. | Than về giá quá cao. | These tickets cost an arm and a leg. | |
| g508 | **speak of the devil** | Vừa nhắc là tới | Speak of the devil, Nam vừa nhắn tới đúng lúc cả nhóm đang nhắc. | Nói khi người vừa được nhắc bỗng xuất hiện. | Speak of the devil, here she comes now. | |
| g509 | **go the extra mile** | Làm vượt mức yêu cầu | Cô ấy luôn go the extra mile để khách hài lòng. | Khen ai đó tận tâm. | Good teams go the extra mile for their customers. | |
| g510 | **draw the line** | Đặt giới hạn, vạch ranh giới | Giúp bạn thì được, nhưng em draw the line ở chuyện nói dối. | Nói ra điều mình không chấp nhận. | I will help you, but I have to draw the line at lying. | |
| g511 | **the last straw** | Giọt nước tràn ly | Bị trễ lương thêm tháng nữa là the last straw, em xin nghỉ. | Nói về điều khiến bạn hết chịu nổi. | When he forgot my birthday again, that was the last straw. | |
| g512 | **rule of thumb** | Nguyên tắc chung, kinh nghiệm chung | Rule of thumb là cứ đến sân bay trước giờ bay hai tiếng. | Chia sẻ một lời khuyên theo kinh nghiệm. | As a rule of thumb, I save ten percent of my pay. | |
| g513 | **caught off guard** | Bị bất ngờ, trở tay không kịp | Câu hỏi của giám khảo làm em hoàn toàn caught off guard. | Kể mình bị hỏi bất ngờ. | I was caught off guard by his question in the interview. | |
| g514 | **beat around the bush** | Nói vòng vo | Anh cứ beat around the bush mãi, nói thẳng đi: có tăng lương không? | Yêu cầu ai nói thẳng. | Please do not beat around the bush. Just tell me. | |
| g515 | **with all due respect** | Với tất cả sự tôn trọng (trước khi phản đối) | With all due respect, em nghĩ số liệu này chưa đủ để kết luận. | Phản đối ý sếp một cách lịch sự. | With all due respect, I think we need more data. | |
| g516 | **cut it out** | Thôi đi, đừng làm vậy nữa | Cut it out đi, em nhột quá, đừng chọc nữa! | Bảo bạn thân dừng trêu. | Please cut it out. That noise is driving me crazy. | |
