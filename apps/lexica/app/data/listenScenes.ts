/**
 * "Nghe rồi làm theo": the three listening scenes (docs/LEXICA_GAMES_PLAN.md). The learner acts on
 * what was said (answers a friend, fills an order, fixes a boarding pass) instead of writing it down.
 *
 * Every English line has a clip made in advance (public/listen/<clip id>.mp3, with its length and
 * waveform in listenClips.json). After changing a line, run `npm run scenes` in tools/lexica-voices;
 * __tests__/unit/listenScenes.test.ts fails while a clip does not match its line.
 */

export type FriendId = 'mia' | 'leo' | 'emma' | 'jake';
export type VoiceId = FriendId | 'c1' | 'c2' | 'c3' | 'c4' | 'pa1' | 'pa2';
export type ClipSound = 'plain' | 'cafe' | 'airport';

/** A phrase worth keeping from a scene; `card` when it is in the Giao tiếp deck. */
export interface ScenePhrase { text: string; vi: string; card?: string }

export interface ChatTurn {
    say: string;
    vi: string;
    /** Pieces of `say` to highlight once answered. */
    marks: string[];
    /** The phrase this turn turns on. */
    phrase: ScenePhrase;
    ok: string;
    /** Wrong answers, each with what the friend says back. */
    no: [reply: string, back: string][];
}
export interface ChatScene { id: string; who: FriendId; about: string; mine: string; turns: ChatTurn[]; bye: string }

export const FRIEND_NAME: Record<FriendId, string> = { mia: 'Mia', leo: 'Leo', emma: 'Emma', jake: 'Jake' };

export const CHATS: ChatScene[] = [
    {
        id: 'dinner', who: 'mia', about: 'Tối nay hai bạn có hẹn ăn tối', mine: 'Tối nay 7 giờ nha Mia!',
        turns: [
            {
                say: "Hey! I'm so sorry, but I have to take a rain check on dinner tonight. I'm feeling a bit under the weather.",
                vi: 'Mia hẹn dịp khác vì thấy không khoẻ.', marks: ['take a rain check', 'under the weather'],
                phrase: { text: 'take a rain check', vi: 'hẹn dịp khác', card: 'g174' },
                ok: 'Ôi, nghỉ cho khoẻ nha. Mình hẹn hôm khác!',
                no: [['Trời mưa à? Nhớ mang ô nha!', "Umbrella? No, no! I mean I'm sick. I can't come tonight."], ['Oke, bảy giờ gặp nhé!', "Seven? Wait, no. I just said I can't make it tonight."]],
            },
            {
                say: "Aw, thanks! How about Saturday? I'm not sure where yet, so let's just play it by ear.",
                vi: 'Mia rủ thứ Bảy, còn đi đâu thì tới đó tính.', marks: ['play it by ear'],
                phrase: { text: 'play it by ear', vi: 'tới đâu tính tới đó', card: 'g231' },
                ok: 'Oke, tới hôm đó rồi mình tính!',
                no: [['Bài nào hay vậy? Gửi tôi nghe với!', "What song? There's no song! I mean, let's decide later."], ['Để tôi đặt chỗ cũ luôn nha.', "No, don't book anything yet! Let's see how we feel on Saturday."]],
            },
            {
                say: "Oh, and guess what? Jake finally spilled the beans. He's moving to Canada! But act surprised when he tells you, okay?",
                vi: 'Jake đã nói ra bí mật. Mia dặn bạn giả vờ bất ngờ.', marks: ['spilled the beans', 'act surprised'],
                phrase: { text: 'spill the beans', vi: 'nói ra bí mật', card: 'g505' },
                ok: 'Thiệt hả! Yên tâm, tôi sẽ giả vờ chưa biết.',
                no: [['Đổ đậu ra sàn hả? Có ai lau chưa?', 'Clean up what? No! I mean he told me his secret.'], ['Để tôi gọi hỏi Jake liền!', "No, no, don't call him! He doesn't know that I told you."]],
            },
        ],
        bye: "Ha! You're the best. See you Saturday!",
    },
    {
        id: 'moving', who: 'leo', about: 'Leo sắp dọn nhà', mine: 'Chủ nhật tôi qua phụ dọn nhà nha.',
        turns: [
            {
                say: "Hey! So, I got the keys on really short notice. I'm moving tomorrow, not Sunday. Can you still help?",
                vi: 'Leo được báo gấp nên mai dọn luôn, hỏi bạn còn phụ được không.', marks: ['on really short notice'],
                phrase: { text: 'on short notice', vi: 'báo gấp, sát giờ', card: 'g036' },
                ok: 'Mai hả? Được, tôi tới!',
                no: [['Oke, Chủ nhật gặp nha.', "No, not Sunday! I'm moving tomorrow."], ['Cần làm chìa khoá hả? Để tôi tìm tiệm.', 'What? No, I have the keys. I need your help tomorrow!']],
            },
            {
                say: "Great! Just a heads up, the elevator is broken, and I live on the fifth floor. So eat a big breakfast!",
                vi: 'Leo báo trước: thang máy hư, nhà ở tầng năm.', marks: ['a heads up'],
                phrase: { text: 'heads up', vi: 'lời báo trước', card: 'g019' },
                ok: 'Leo thang bộ năm tầng hả? Để tôi mang giày thể thao.',
                no: [['Tốt quá, đi thang máy cho khoẻ.', 'I wish! The elevator is broken. We have to use the stairs.'], ['Tầng năm có bán đồ ăn sáng hả?', "No, there's no restaurant there! There are just a lot of stairs."]],
            },
            {
                say: "Thanks so much. I owe you one! Dinner's on me tomorrow, so pick any place you like.",
                vi: 'Leo mang ơn bạn, mai Leo bao ăn tối.', marks: ['I owe you one', "Dinner's on me"],
                phrase: { text: 'I owe you one', vi: 'tôi nợ bạn một lần giúp', card: 'g521' },
                ok: 'Vậy tôi chọn lẩu nha!',
                no: [['Nợ tôi bao nhiêu vậy?', "Ha, not money! I mean you helped me, so I'm buying dinner."], ['Để tôi trả tiền cho.', "No way! It's on me. You're helping me all day."]],
            },
        ],
        bye: 'Hot pot it is! See you tomorrow morning.',
    },
    {
        id: 'report', who: 'emma', about: 'Emma làm chung nhóm với bạn', mine: 'Báo cáo tới đâu rồi Emma?',
        turns: [
            {
                say: "Hi! Honestly, I've got far too much work today. Could we push the meeting back to Thursday?",
                vi: 'Emma nhiều việc quá, xin dời họp sang thứ Năm.', marks: ['push the meeting back'],
                phrase: { text: 'push back', vi: 'dời ra sau', card: 'g034' },
                ok: 'Được, dời qua thứ Năm nha.',
                no: [['Oke, vậy mình họp sớm hơn.', 'Not earlier, later! Can we do Thursday instead?'], ['Vậy khỏi họp luôn nha.', 'No, we still need the meeting! Just on Thursday, please.']],
            },
            {
                say: "Brilliant. One more thing. I think we cut corners on the numbers. Let's check them again before we send it.",
                vi: 'Emma thấy phần số liệu làm ẩu, muốn kiểm lại trước khi gửi.', marks: ['cut corners'],
                phrase: { text: 'cut corners', vi: 'làm ẩu cho nhanh', card: 'g035' },
                ok: 'Đồng ý, mình kiểm lại số liệu.',
                no: [['Để tôi cắt lại mép giấy.', "Not the paper! I mean we did it too fast, and we didn't check."], ['Ừ, gửi luôn đi cho nhanh.', "No, please don't send it yet! The numbers might be wrong."]],
            },
            {
                say: "Great. I'll get the ball rolling tonight, and you can take over tomorrow.",
                vi: 'Tối nay Emma bắt đầu trước, mai bạn làm tiếp.', marks: ['get the ball rolling', 'take over'],
                phrase: { text: 'get the ball rolling', vi: 'bắt đầu cho việc chạy', card: 'g544' },
                ok: 'Oke, bạn bắt đầu trước, mai tôi làm tiếp.',
                no: [['Tối nay đá banh hả? Mấy giờ?', "Football? No! I mean I'll start the work tonight."], ['Vậy tối nay tôi làm hết nha.', "No, no, I'll start tonight. You take over tomorrow."]],
            },
        ],
        bye: "Perfect. It's so easy to work with you!",
    },
    {
        id: 'party', who: 'jake', about: 'Jake đang lo tiệc sinh nhật cho Mia', mine: 'Tiệc của Mia sao rồi Jake?',
        turns: [
            {
                say: "Okay, so the party's on Friday, but Mia has no idea. If she asks you anything, just keep a straight face!",
                vi: 'Tiệc bất ngờ. Mia có hỏi thì bạn cứ tỉnh bơ.', marks: ['has no idea', 'keep a straight face'],
                phrase: { text: 'keep a straight face', vi: 'giữ mặt tỉnh bơ', card: 'g574' },
                ok: 'Yên tâm, tôi sẽ tỉnh bơ.',
                no: [['Mia chọn quán chưa?', "She doesn't know about it! It's a surprise."], ['Để tôi rủ Mia đi chung.', "No! Don't tell her! It's a surprise party."]],
            },
            {
                say: "Everyone is chipping in for the cake. It's about ten dollars each. Is that okay?",
                vi: 'Mọi người góp tiền mua bánh, mỗi người mười đô.', marks: ['chipping in'],
                phrase: { text: 'chip in', vi: 'góp tiền', card: 'g606' },
                ok: 'Được, tôi góp mười đô.',
                no: [['Bánh ăn với khoai tây chiên hả?', "Chips? No! I mean we're all sharing the cost."], ['Oke, vậy bạn trả hết nha.', "What? No, everyone pays a little. It's ten dollars each."]],
            },
            {
                say: 'Awesome. Oh, the cake shop closes at six, not eight. Can you swing by before that?',
                vi: 'Tiệm bánh đóng cửa lúc sáu giờ, Jake nhờ bạn ghé lấy.', marks: ['swing by'],
                phrase: { text: 'swing by', vi: 'ghé qua', card: 'g661' },
                ok: 'Được, tôi ghé lấy trước sáu giờ.',
                no: [['Oke, bảy giờ tôi ghé.', 'Seven is too late! They close at six.'], ['Tiệm có xích đu hả? Thích vậy!', 'A swing? No, I mean, can you stop at the shop?']],
            },
        ],
        bye: "You're amazing. See you Friday. And remember, not a word to Mia!",
    },
    {
        id: 'interview', who: 'leo', about: 'Sáng nay Leo đi phỏng vấn', mine: 'Phỏng vấn sao rồi Leo?',
        turns: [
            {
                say: 'Well, it started great, but then they asked about my weaknesses, and my mind went blank.',
                vi: 'Hỏi tới điểm yếu thì đầu óc Leo trống rỗng.', marks: ['went blank'],
                phrase: { text: 'go blank', vi: 'đầu óc trống rỗng', card: 'g613' },
                ok: 'Ai cũng có lúc bị khựng mà.',
                no: [['Vậy là trúng tuyển rồi hả?', "I don't think so! I couldn't say a word."], ['Bạn để trống tờ đơn hả?', "No, it wasn't a form! I just forgot everything."]],
            },
            {
                say: 'I know. But guess what? They just called me. I have a second interview on Tuesday. Fingers crossed!',
                vi: 'Leo được gọi phỏng vấn vòng hai vào thứ Ba, mong may mắn.', marks: ['Fingers crossed'],
                phrase: { text: 'fingers crossed', vi: 'cầu cho may mắn', card: 'g578' },
                ok: 'Chúc may mắn thứ Ba nha!',
                no: [['Ngón tay bạn bị sao vậy?', 'My fingers are fine! It means wish me luck.'], ['Tiếc quá, thôi lần sau nha.', "No, it's good news! They want to see me again on Tuesday."]],
            },
            {
                say: "Thanks! But this time, I'm not going to wing it. Can you practice with me on Monday night?",
                vi: 'Lần này Leo không ứng biến nữa, nhờ bạn tập chung tối thứ Hai.', marks: ['wing it'],
                phrase: { text: 'wing it', vi: 'ứng biến, không chuẩn bị', card: 'g614' },
                ok: 'Tối thứ Hai mình tập nha.',
                no: [['Đúng rồi, cứ tới đâu nói tới đó.', "No, that's what I did last time! I want to prepare."], ['Tối thứ Ba tập nha?', 'Tuesday is the interview! Monday night, please.']],
            },
        ],
        bye: "You're the best. I'll bring the coffee!",
    },
    {
        id: 'beach', who: 'emma', about: 'Bạn rủ Emma đi chơi xa', mine: 'Cuối tuần này đi biển không?',
        turns: [
            {
                say: "I'd love to! But can we find a hotel that doesn't cost an arm and a leg? I'm saving money this month.",
                vi: 'Emma muốn đi nhưng tìm chỗ nào đừng quá đắt.', marks: ['cost an arm and a leg'],
                phrase: { text: 'cost an arm and a leg', vi: 'đắt cắt cổ', card: 'g507' },
                ok: 'Để tôi tìm chỗ nào rẻ.',
                no: [['Tay chân bạn bị đau hả?', "No, I'm fine! I mean, nothing too expensive, please."], ['Tôi đặt khách sạn năm sao rồi đó.', "Five stars? I can't pay for that! Something cheaper, please."]],
            },
            {
                say: "Lovely. And can we leave early? If we hit the road by six in the morning, we'll miss the traffic.",
                vi: 'Emma muốn sáu giờ sáng lên đường để khỏi kẹt xe.', marks: ['hit the road'],
                phrase: { text: 'hit the road', vi: 'lên đường', card: 'g657' },
                ok: 'Oke, sáu giờ sáng xuất phát.',
                no: [['Đụng xe hả? Có sao không?', "No, nobody hit anything! I mean, let's leave at six."], ['Sáu giờ chiều đi cũng được.', 'Not in the evening! Six in the morning, before the traffic.']],
            },
            {
                say: 'Perfect. And bring a warm jacket, just in case. It gets cold by the sea at night.',
                vi: 'Emma dặn mang áo ấm phòng khi trời lạnh.', marks: ['just in case'],
                phrase: { text: 'just in case', vi: 'phòng khi cần', card: 'g646' },
                ok: 'Rồi, tôi bỏ thêm áo khoác.',
                no: [['Đi biển nóng lắm, khỏi mang áo.', "It's hot in the day, but it's cold at night! Bring a jacket."], ['Để tôi mang cái va li lớn.', 'Not a suitcase! Just a jacket.']],
            },
        ],
        bye: "I can't wait. See you on Saturday!",
    },
    {
        id: 'cinema', who: 'jake', about: 'Bạn đang đợi Jake trước rạp phim', mine: 'Bạn tới đâu rồi Jake?',
        turns: [
            {
                say: "I'm so sorry, I totally lost track of time! I'm just leaving home now. Give me twenty minutes.",
                vi: 'Jake quên để ý giờ, giờ mới ra khỏi nhà.', marks: ['lost track of time'],
                phrase: { text: 'lose track of time', vi: 'quên cả giờ giấc', card: 'g550' },
                ok: 'Oke, hai mươi phút nữa nha.',
                no: [['Bạn bị lạc đường hả?', "No, I'm not lost! I forgot the time. I'm leaving now."], ['Vậy sắp tới rồi, tôi ra cửa đón.', "Not yet! I'm still at home. Twenty minutes!"]],
            },
            {
                say: "Oh no, now I'm stuck in traffic. The movie starts at seven thirty, right? Go in without me.",
                vi: 'Jake kẹt xe, bảo bạn cứ vào trước.', marks: ['stuck in traffic', 'without me'],
                phrase: { text: 'get stuck', vi: 'bị kẹt', card: 'g660' },
                ok: 'Tôi vô trước, giữ ghế cho bạn.',
                no: [['Tôi đứng đợi ngoài cửa nha.', "No, don't wait outside! You'll miss the beginning."], ['Vậy thôi mình đi về.', "No, don't go home! I'm still coming. Just go in first."]],
            },
            {
                say: "Okay, I'm here! Sorry again. Let me make it up to you. The popcorn is on me.",
                vi: 'Jake muốn bù cho bạn, mời bạn bắp rang.', marks: ['make it up to you'],
                phrase: { text: 'make it up to you', vi: 'bù lại cho bạn', card: 'g551' },
                ok: 'Vậy cho tôi phần lớn nha!',
                no: [['Bạn đi trang điểm hả?', 'Makeup? No! I mean I want to say sorry with popcorn.'], ['Được, để tôi trả tiền bắp.', "No, no, I'm paying! I was late, remember?"]],
            },
        ],
        bye: 'One large popcorn, coming up!',
    },
    {
        id: 'badday', who: 'emma', about: 'Emma vừa đi làm về', mine: 'Hôm nay đi làm sao rồi?',
        turns: [
            {
                say: "Oh, what a day. My boss has been getting on my nerves since nine o'clock this morning.",
                vi: 'Sếp làm Emma bực mình từ sáng.', marks: ['getting on my nerves'],
                phrase: { text: 'get on my nerves', vi: 'làm tôi bực mình', card: 'g571' },
                ok: 'Sếp lại làm bạn bực hả?',
                no: [['Gặp sếp nên hồi hộp hả?', "I'm not nervous, I'm annoyed! He was so difficult today."], ['Sếp bạn dễ thương ghê.', "Lovely? Not today! He was so annoying."]],
            },
            {
                say: 'Yes! I almost lost my temper in the meeting, but I took a deep breath and said nothing.',
                vi: 'Emma suýt nổi nóng nhưng kìm lại được.', marks: ['almost lost my temper'],
                phrase: { text: 'lose my temper', vi: 'nổi nóng', card: 'g572' },
                ok: 'Giỏi, nhịn được là hay rồi.',
                no: [['Bạn la sếp luôn hả?', 'No! I almost did, but I stayed quiet.'], ['Mất đồ trong phòng họp hả?', "I didn't lose anything! I mean I almost got angry."]],
            },
            {
                say: 'Thanks for listening. I just needed to get that off my chest. Anyway, how was your day?',
                vi: 'Emma chỉ cần nói ra cho nhẹ lòng, rồi hỏi thăm bạn.', marks: ['get that off my chest'],
                phrase: { text: 'get something off your chest', vi: 'nói ra cho nhẹ lòng', card: 'g552' },
                ok: 'Kể ra được là nhẹ rồi. Ngày của tôi cũng ổn!',
                no: [['Ngực bạn bị đau hả?', "No, I'm not ill! I just needed to talk about it."], ['Để mai tôi gặp sếp bạn nói chuyện.', "Oh no, please don't! I just wanted to talk to a friend."]],
            },
        ],
        bye: 'I feel so much better now. Good night!',
    },
    {
        id: 'noodles', who: 'mia', about: 'Mia vừa ăn thử quán mới', mine: 'Quán mới mở sao rồi Mia?',
        turns: [
            {
                say: "Oh, the noodles really hit the spot! But the cake was a rip-off. Twelve dollars for one tiny piece!",
                vi: 'Mì ăn đã lắm, còn bánh thì chặt chém.', marks: ['hit the spot', 'a rip-off'],
                phrase: { text: 'hit the spot', vi: 'ăn đúng cơn thèm', card: 'g561' },
                ok: 'Vậy tới ăn mì thôi, khỏi bánh.',
                no: [['Vậy mình tới ăn bánh đi!', "No, skip the cake! It's way too expensive. Get the noodles."], ['Mì dở vậy luôn hả?', "No, the noodles were perfect! It's the cake that was bad."]],
            },
            {
                say: "Do you want to grab a bite there tomorrow? I finish work at six thirty.",
                vi: 'Mia rủ mai đi ăn, sáu rưỡi Mia tan làm.', marks: ['grab a bite'],
                phrase: { text: 'grab a bite', vi: 'đi ăn chút gì', card: 'g556' },
                ok: 'Được, mai bạn tan làm rồi mình đi.',
                no: [['Con gì cắn bạn hả?', "Nothing bit me! I'm asking you to have dinner."], ['Trưa mai tôi rảnh nè.', "I'm at work at lunchtime! How about after six thirty?"]],
            },
            {
                say: "Great! But let's go Dutch this time, okay? You always pay for me.",
                vi: 'Lần này Mia muốn phần ai nấy trả.', marks: ['go Dutch'],
                phrase: { text: 'go Dutch', vi: 'phần ai nấy trả', card: 'g605' },
                ok: 'Oke, lần này phần ai nấy trả.',
                no: [['Món Hà Lan hả? Lạ vậy.', 'No, not Dutch food! I mean we each pay for ourselves.'], ['Vậy bữa này bạn bao hả?', 'Not exactly! We each pay for our own food.']],
            },
        ],
        bye: 'Deal! Come hungry!',
    },
    {
        id: 'exam', who: 'leo', about: 'Mai Leo có bài thi', mine: 'Mai thi rồi, học tới đâu rồi Leo?',
        turns: [
            {
                say: "Don't ask. I have to cram for history tonight, and I haven't even opened the book.",
                vi: 'Leo phải học nhồi môn sử tối nay mà chưa mở sách.', marks: ['cram for'],
                phrase: { text: 'cram for', vi: 'học nhồi trước ngày thi', card: 'g611' },
                ok: 'Trời, chưa mở sách luôn hả?',
                no: [['Vậy là học xong hết rồi!', "Finished? I haven't started!"], ['Môn toán thì khó thiệt.', "It's not math, it's history! And I know nothing."]],
            },
            {
                say: 'I might have to pull an all-nighter. Can you send me your notes on chapters three and four?',
                vi: 'Leo chắc phải thức trắng, xin ghi chép chương ba và bốn.', marks: ['pull an all-nighter'],
                phrase: { text: 'pull an all-nighter', vi: 'thức trắng đêm', card: 'g582' },
                ok: 'Tôi gửi chương ba với bốn liền.',
                no: [['Tôi gửi chương mười ba nha.', 'Not thirteen! Three and four, please.'], ['Ừ, vậy ngủ sớm cho khoẻ.', "Sleep? No, I mean I'm going to study all night!"]],
            },
            {
                say: 'You just saved my life. Wait, the teacher just emailed us. They put off the exam until next week!',
                vi: 'Bài thi dời sang tuần sau.', marks: ['put off'],
                phrase: { text: 'put off', vi: 'hoãn lại', card: 'g484' },
                ok: 'Dời qua tuần sau hả? Vậy ngủ đi!',
                no: [['Vậy mai thi cố lên nha!', "There's no exam tomorrow! It's next week now."], ['Bỏ thi luôn hả? Sướng!', "No, we still have the exam! It's just next week."]],
            },
        ],
        bye: "I'm going to sleep for twelve hours. Good night!",
    },
];

// ── Ghi order ──────────────────────────────────────────────────────────

export const MENU = {
    latte: 'Latte', americano: 'Americano', tea: 'Trà', chocolate: 'Sô-cô-la nóng', water: 'Nước suối',
    cookie: 'Bánh quy', cheesecake: 'Bánh phô mai', sandwich: 'Bánh mì kẹp',
} as const;
export type MenuItem = keyof typeof MENU;
export const EXTRAS = { oat: 'Yến mạch', nosugar: 'Không đường', ice: 'Đá', warm: 'Hâm nóng', togo: 'Mang đi' } as const;
export type Extra = keyof typeof EXTRAS;
export type CustomerId = 'c1' | 'c2' | 'c3' | 'c4';

export interface Order {
    id: string;
    who: CustomerId;
    say: string;
    /** The four lines on the slip. */
    menu: MenuItem[];
    /** The boxes under them. */
    extras: Extra[];
    want: Partial<Record<MenuItem, number>>;
    with: Extra[];
    marks: string[];
    phrase: ScenePhrase;
}

export const ORDERS: Order[] = [
    { id: 'o1', who: 'c1', say: 'Hi! Can I get a latte with oat milk, please, and a cookie? Oh, actually, make that two cookies. To go, please.', menu: ['latte', 'americano', 'cookie', 'cheesecake'], extras: ['oat', 'nosugar', 'togo'], want: { latte: 1, cookie: 2 }, with: ['oat', 'togo'], marks: ['make that two'], phrase: { text: 'make that two', vi: 'đổi thành hai cái' } },
    { id: 'o2', who: 'c2', say: "Good morning! Two americanos, please, no sugar. The cheesecake looks amazing, but I'd better not. We'll have it here.", menu: ['latte', 'americano', 'cookie', 'cheesecake'], extras: ['oat', 'nosugar', 'togo'], want: { americano: 2 }, with: ['nosugar'], marks: ["I'd better not"], phrase: { text: "I'd better not", vi: 'thôi, không nên' } },
    { id: 'o3', who: 'c3', say: "Hey, I'm in a bit of a rush. Can I get an americano, a latte, and, you know what? Scratch the latte. Just the americano, and a slice of cheesecake to go.", menu: ['latte', 'americano', 'tea', 'cheesecake'], extras: ['ice', 'nosugar', 'togo'], want: { americano: 1, cheesecake: 1 }, with: ['togo'], marks: ['Scratch the latte'], phrase: { text: 'scratch the latte', vi: 'bỏ ly latte đi' } },
    { id: 'o4', who: 'c4', say: "Hello! I'd like a hot tea and a sandwich, please. Could you warm up the sandwich? And I'll have it here, thanks.", menu: ['tea', 'latte', 'sandwich', 'cookie'], extras: ['ice', 'warm', 'togo'], want: { tea: 1, sandwich: 1 }, with: ['warm'], marks: ['warm up the sandwich', "I'll have it here"], phrase: { text: 'warm up', vi: 'hâm nóng' } },
    { id: 'o5', who: 'c1', say: "Hi there! Three hot chocolates for the kids, and just one water for me. No, wait, two waters. My husband's coming too. To go, please.", menu: ['chocolate', 'tea', 'water', 'cookie'], extras: ['oat', 'ice', 'togo'], want: { chocolate: 3, water: 2 }, with: ['togo'], marks: ['No, wait'], phrase: { text: 'no, wait', vi: 'à khoan, đổi lại' } },
    { id: 'o6', who: 'c2', say: "One iced latte, please. And is that cheesecake? Hmm, I had some yesterday. I'll go for a cookie instead.", menu: ['latte', 'tea', 'cookie', 'cheesecake'], extras: ['oat', 'ice', 'togo'], want: { latte: 1, cookie: 1 }, with: ['ice'], marks: ["I'll go for", 'instead'], phrase: { text: "I'll go for ... instead", vi: 'thôi lấy ... thay vào' } },
    { id: 'o7', who: 'c4', say: 'Can I have an iced tea with no sugar, please? And the same for my friend. Nothing to eat, thanks.', menu: ['tea', 'latte', 'cookie', 'sandwich'], extras: ['ice', 'nosugar', 'togo'], want: { tea: 2 }, with: ['ice', 'nosugar'], marks: ['the same for my friend'], phrase: { text: 'the same for my friend', vi: 'bạn tôi cũng vậy' } },
    { id: 'o8', who: 'c3', say: "Morning! The usual, please. Oh, you're new here! That's one americano, no sugar, and two sandwiches to go.", menu: ['americano', 'latte', 'sandwich', 'cookie'], extras: ['nosugar', 'warm', 'togo'], want: { americano: 1, sandwich: 2 }, with: ['nosugar', 'togo'], marks: ['The usual'], phrase: { text: 'the usual', vi: 'như mọi khi' } },
    { id: 'o9', who: 'c1', say: 'Could I get two lattes, one cookie and one cheesecake? Actually, hold the cookie. My daughter just changed her mind.', menu: ['latte', 'chocolate', 'cookie', 'cheesecake'], extras: ['oat', 'nosugar', 'togo'], want: { latte: 2, cheesecake: 1 }, with: [], marks: ['hold the cookie', 'changed her mind'], phrase: { text: 'hold the cookie', vi: 'khỏi lấy bánh quy' } },
    { id: 'o10', who: 'c2', say: "A hot chocolate with oat milk, please. And a sandwich, but don't warm it up. I like it cold.", menu: ['chocolate', 'latte', 'sandwich', 'cheesecake'], extras: ['oat', 'warm', 'togo'], want: { chocolate: 1, sandwich: 1 }, with: ['oat'], marks: ["don't warm it up"], phrase: { text: "don't warm it up", vi: 'đừng hâm nóng' } },
    { id: 'o11', who: 'c4', say: "Hi! Can I get four cups of tea to go, please, and one cheesecake? Oh, hang on, more people are coming. Better make it three cheesecakes.", menu: ['tea', 'americano', 'cookie', 'cheesecake'], extras: ['ice', 'nosugar', 'togo'], want: { tea: 4, cheesecake: 3 }, with: ['togo'], marks: ['hang on', 'Better make it three'], phrase: { text: 'better make it three', vi: 'thôi lấy ba cái cho chắc' } },
    { id: 'o12', who: 'c3', say: "I'll take a latte and a cookie. Oh, and leave out the sugar, please. And make it iced. It's so hot outside!", menu: ['latte', 'americano', 'cookie', 'sandwich'], extras: ['ice', 'nosugar', 'togo'], want: { latte: 1, cookie: 1 }, with: ['ice', 'nosugar'], marks: ['leave out the sugar', 'make it iced'], phrase: { text: 'leave out', vi: 'đừng cho vào' } },
];

/** What a customer says when the order is right, and when it is not. */
export const CUSTOMER_SAYS: Record<CustomerId, { yes: string; no: string }> = {
    c1: { yes: 'Lovely. Thank you so much!', no: "Hmm, sorry, that's not quite what I ordered." },
    c2: { yes: "Perfect. That's exactly what I needed.", no: "Oh, I don't think that's my order." },
    c3: { yes: 'Awesome. You just saved my morning!', no: "Wait, that's not it. And I'm really late!" },
    c4: { yes: 'Wonderful, thank you. Have a nice day!', no: "I'm sorry, but I asked for something else." },
};

// ── Loa sân bay ────────────────────────────────────────────────────────

export interface AirCall {
    say: string;
    options: [string, string, string];
    /** Index of the right option, or 'other': the call is for another flight. */
    answer: 0 | 1 | 2 | 'other';
    set?: { gate?: string; time?: string };
    marks: string[];
    why: string;
    phrase?: ScenePhrase;
}
export interface AirTrip { id: string; flight: string; from: string; to: string; gate: string; time: string; seat: string; calls: AirCall[] }

export const TRIPS: AirTrip[] = [
    {
        id: 'bangkok', flight: '205', from: 'Sài Gòn', to: 'Bangkok', gate: '12', time: '8:30', seat: '14A',
        calls: [
            { say: 'Attention please. Passengers on flight two oh five to Bangkok. Your departure gate has changed. Please make your way to gate fifteen.', options: ['Cổng 15', 'Cổng 50', 'Cổng 5'], answer: 0, set: { gate: '15' }, marks: ['two oh five', 'gate fifteen'], why: 'fifteen nhấn ở cuối, fifty nhấn ở đầu.', phrase: { text: 'fifteen / fifty', vi: '15 nhấn cuối, 50 nhấn đầu' } },
            { say: 'Good evening. Flight two fifty to Singapore is now boarding at gate fifty. Passengers to Singapore, please go to gate fifty.', options: ['Cổng 50', 'Lên ngay', 'Giờ lên: 2:50'], answer: 'other', marks: ['two fifty to Singapore'], why: 'Chuyến 250 đi Singapore, không phải chuyến 205 của bạn.' },
            { say: 'Flight two oh five to Bangkok is running behind schedule. We are sorry for the delay. The new boarding time is ten past nine.', options: ['Giờ lên: 8:50', 'Giờ lên: 9:10', 'Giờ lên: 10:09'], answer: 1, set: { time: '9:10' }, marks: ['running behind schedule', 'ten past nine'], why: 'ten past nine là 9 giờ 10.', phrase: { text: 'running behind schedule', vi: 'trễ so với lịch' } },
            { say: 'This is the final call for flight two oh five to Bangkok. The gate is about to close. All remaining passengers, please board immediately.', options: ['Đợi thêm chút', 'Ra quầy đổi vé', 'Chạy ra cổng'], answer: 2, marks: ['final call', 'about to close'], why: 'final call là lần gọi cuối, cổng sắp đóng.', phrase: { text: 'final call', vi: 'lần gọi cuối' } },
        ],
    },
    {
        id: 'tokyo', flight: '317', from: 'Đà Nẵng', to: 'Tokyo', gate: '8', time: '2:20', seat: '24C',
        calls: [
            { say: 'Attention, passengers on flight three one seven to Tokyo. Due to bad weather, boarding has been pushed back to three fifty.', options: ['Giờ lên: 3:15', 'Giờ lên: 2:50', 'Giờ lên: 3:50'], answer: 2, set: { time: '3:50' }, marks: ['pushed back to three fifty'], why: 'pushed back là bị dời trễ hơn.', phrase: { text: 'pushed back', vi: 'bị dời trễ hơn', card: 'g034' } },
            { say: 'Gate change for flight three one seven to Tokyo. Please go to gate thirty, next to the coffee shop.', options: ['Cổng 13', 'Cổng 30', 'Cổng 3'], answer: 1, set: { gate: '30' }, marks: ['gate thirty'], why: 'thirty nhấn ở đầu, thirteen nhấn ở cuối.', phrase: { text: 'thirteen / thirty', vi: '13 nhấn cuối, 30 nhấn đầu' } },
            { say: 'Passengers on flight three seven zero to Osaka, please go to gate thirteen. Your flight is ready to board.', options: ['Cổng 13', 'Cổng 3', 'Lên ngay'], answer: 'other', marks: ['three seven zero to Osaka'], why: 'Chuyến 370 đi Osaka, không phải chuyến 317 của bạn.' },
            { say: 'Flight three one seven to Tokyo is now boarding. Families with small children, and passengers in rows twenty to thirty, may board first.', options: ['Lên trước', 'Đợi gọi sau', 'Ra quầy hỏi'], answer: 0, marks: ['rows twenty to thirty'], why: 'Ghế 24C nằm ở hàng 24, trong khoảng 20 tới 30 nên được lên trước.', phrase: { text: 'rows twenty to thirty', vi: 'từ hàng 20 tới hàng 30' } },
        ],
    },
    {
        id: 'seoul', flight: '640', from: 'Hà Nội', to: 'Seoul', gate: '21', time: '11:05', seat: '8F',
        calls: [
            { say: 'Flight six fourteen to Busan has been cancelled. Passengers to Busan, please go to the service desk.', options: ['Ra quầy hỏi', 'Đi về', 'Đợi thêm chút'], answer: 'other', marks: ['six fourteen to Busan'], why: 'Chuyến 614 đi Busan, không phải chuyến 640 của bạn.' },
            { say: 'Passengers on flight six forty to Seoul. Your flight is on time, but the gate has changed. Please go to gate seventeen.', options: ['Cổng 70', 'Cổng 7', 'Cổng 17'], answer: 2, set: { gate: '17' }, marks: ['on time', 'gate seventeen'], why: 'Giờ giữ nguyên, chỉ đổi cổng. seventeen nhấn ở cuối.', phrase: { text: 'on time', vi: 'đúng giờ' } },
            { say: 'This is an announcement for flight six forty to Seoul. The flight is full today, so large bags must be checked in. Please bring them to the gate desk.', options: ['Mang túi lớn lên máy bay', 'Đem túi lớn ra quầy', 'Ra quầy đổi vé'], answer: 1, marks: ['must be checked in'], why: 'Máy bay đầy nên túi lớn phải ký gửi.', phrase: { text: 'check in a bag', vi: 'ký gửi hành lý' } },
            { say: 'Good news for passengers on flight six forty to Seoul. We will board twenty minutes early, at a quarter to eleven.', options: ['Giờ lên: 10:45', 'Giờ lên: 11:15', 'Giờ lên: 11:25'], answer: 0, set: { time: '10:45' }, marks: ['a quarter to eleven'], why: 'a quarter to eleven là 11 giờ kém 15.', phrase: { text: 'a quarter to eleven', vi: '11 giờ kém 15' } },
        ],
    },
    {
        id: 'sydney', flight: '118', from: 'Sài Gòn', to: 'Sydney', gate: '5', time: '7:45', seat: '31K',
        calls: [
            { say: 'Flight one eighteen to Sydney has been delayed by half an hour. Boarding will now begin at a quarter past eight.', options: ['Giờ lên: 7:15', 'Giờ lên: 8:15', 'Giờ lên: 8:45'], answer: 1, set: { time: '8:15' }, marks: ['delayed by half an hour', 'a quarter past eight'], why: 'a quarter past eight là 8 giờ 15.', phrase: { text: 'a quarter past eight', vi: '8 giờ 15' } },
            { say: 'Passengers on flight one eighteen to Sydney, please have your passport and boarding pass ready before you reach the gate.', options: ['Cầm sẵn hộ chiếu và vé', 'Đi làm lại hộ chiếu', 'Ra quầy lấy vé'], answer: 0, marks: ['have your passport and boarding pass ready'], why: 'have ... ready là chuẩn bị sẵn.', phrase: { text: 'have it ready', vi: 'chuẩn bị sẵn' } },
            { say: 'This is the last call for flight one eighty to Melbourne. Gate nineteen is now closing.', options: ['Cổng 19', 'Cổng 90', 'Chạy ra cổng'], answer: 'other', marks: ['one eighty to Melbourne'], why: 'Chuyến 180 đi Melbourne, không phải chuyến 118 của bạn.' },
            { say: 'Final call for flight one eighteen to Sydney. We are now boarding at gate nine, not gate five. The doors will close in five minutes.', options: ['Cổng 5', 'Cổng 19', 'Cổng 9'], answer: 2, set: { gate: '9' }, marks: ['gate nine, not gate five'], why: 'Cổng mới là 9, còn 5 là cổng cũ và số phút còn lại.', phrase: { text: 'final call', vi: 'lần gọi cuối' } },
        ],
    },
];

// ── Clips ──────────────────────────────────────────────────────────────

export interface ClipLine { id: string; voice: VoiceId; sound: ClipSound; text: string }

export const chatClip = (scene: string, turn: number, wrong?: number): string => `chat-${scene}-${turn + 1}${wrong === undefined ? '' : 'ab'[wrong]}`;
export const byeClip = (scene: string): string => `chat-${scene}-bye`;
export const orderClip = (id: string): string => `cafe-${id}`;
export const customerClip = (who: CustomerId, right: boolean): string => `cafe-${who}-${right ? 'yes' : 'no'}`;
export const airClip = (trip: string, call: number): string => `air-${trip}-${call + 1}`;

/** Every line of every scene, with its clip id, voice and the room it is heard in. */
export function clipLines(): ClipLine[] {
    return [
        ...CHATS.flatMap((s) => [
            ...s.turns.flatMap((t, i) => [
                { id: chatClip(s.id, i), voice: s.who, sound: 'plain' as const, text: t.say },
                ...t.no.map(([, back], k) => ({ id: chatClip(s.id, i, k), voice: s.who, sound: 'plain' as const, text: back })),
            ]),
            { id: byeClip(s.id), voice: s.who, sound: 'plain' as const, text: s.bye },
        ]),
        ...ORDERS.map((o) => ({ id: orderClip(o.id), voice: o.who, sound: 'cafe' as const, text: o.say })),
        ...(Object.keys(CUSTOMER_SAYS) as CustomerId[]).flatMap((c) => [
            { id: customerClip(c, true), voice: c, sound: 'cafe' as const, text: CUSTOMER_SAYS[c].yes },
            { id: customerClip(c, false), voice: c, sound: 'cafe' as const, text: CUSTOMER_SAYS[c].no },
        ]),
        ...TRIPS.flatMap((t) => t.calls.map((c, i) => ({ id: airClip(t.id, i), voice: (i % 2 ? 'pa2' : 'pa1') as VoiceId, sound: 'airport' as const, text: c.say }))),
    ];
}
