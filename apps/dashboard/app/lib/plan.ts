/**
 * The long-term plan, the workstreams and the positioning, as read-only config.
 * Source of truth is still .agents/*.md: when one of those changes, change this file
 * (each block names the document it comes from).
 */
import type { Workstream } from './types';

/* ───────────────────────── Roadmap (Lộ trình) ───────────────────────── */

/** A condition the dashboard can measure, or one you check by hand. */
export type Check =
    | { kind: 'active3plus'; min: number }
    | { kind: 'd1' }
    | { kind: 'd7' }
    | { kind: 'interview2'; min: number }
    | { kind: 'manual' };

export interface Condition {
    text: string;
    check: Check;
    source: string;
}

export interface Phase {
    id: number;
    name: string;
    when: string;
    /** Phase 1 has real dates; later ones are estimates from BUSINESS_MODEL.md §6. */
    start?: string;
    end?: string;
    status: 'xong' | 'dang' | 'sau';
    goal: string;
    work: string[];
    exit: Condition[];
}

export const PHASES: Phase[] = [
    {
        id: 0,
        name: 'Chuẩn bị',
        when: 'Xong tháng 11/2026',
        status: 'xong',
        goal: 'Có định vị, có app đủ ổn để mời người thử, và đo được.',
        work: [
            'Định vị v5: ICP Giao tiếp, đối thủ ELSA và Duolingo',
            'Onboarding rút gọn: vào thẳng phiên Hôm nay',
            'Sự kiện PostHog cho onboarding và phiên học',
            'Màn "chào mừng quay lại" cho người nghỉ ≥3 ngày',
            'Dashboard này',
        ],
        exit: [],
    },
    {
        id: 1,
        name: '30–50 người dùng đầu tiên',
        when: '30/11/2026 – 15/01/2027',
        start: '2026-11-30',
        end: '2027-01-15',
        status: 'dang',
        goal: 'Có người dùng thật và biết họ có quay lại không. Không phải "tăng trưởng".',
        work: ['Phỏng vấn và mời dùng thử', 'Nội dung câu chêm trên Facebook group', 'Làm quen 5 giáo viên', 'Phỏng vấn vòng 2 có câu hỏi giá'],
        exit: [
            { text: '≥30 người đã dùng ≥3 phiên', check: { kind: 'active3plus', min: 30 }, source: 'pricing §7' },
            { text: 'Có số quay lại ngày 1 đầu tiên', check: { kind: 'd1' }, source: 'pricing §7' },
            { text: 'Có số quay lại ngày 7 đầu tiên', check: { kind: 'd7' }, source: 'pricing §7' },
            { text: '≥5 người (cùng phân khúc) đã trả lời phỏng vấn vòng 2', check: { kind: 'interview2', min: 5 }, source: 'pricing §7' },
        ],
    },
    {
        id: 2,
        name: 'Kiểm giá, thu tiền thử',
        when: 'Dự kiến tháng 2–3/2027 (sau Tết)',
        status: 'sau',
        goal: 'Chứng minh có người chịu trả tiền, chưa cần hoà vốn.',
        work: [
            'Thử 3 mức 79k / 99k / 129k; thuê bao tháng và gói trả trước',
            'Hỏi cơ quan thuế; đăng ký hộ kinh doanh nếu cần',
            'Cờ Plus trong Supabase, thanh toán PayOS / VietQR',
            'Mời lên Plus ở ngày 14–15 của lộ trình',
        ],
        exit: [
            { text: '≥3–5 người chịu trả trước hoặc đặt cọc (hoặc khoảng giá lặp lại ở ≥5 người)', check: { kind: 'manual' }, source: 'pricing §7' },
            { text: 'Đã hỏi cơ quan thuế và biết phải đăng ký gì', check: { kind: 'manual' }, source: 'pricing §11' },
            { text: 'Chính sách tạm dừng / hoàn tiền đã chốt', check: { kind: 'manual' }, source: 'churn §8' },
            { text: 'Thanh toán chạy thật', check: { kind: 'manual' }, source: 'BUSINESS_MODEL §6' },
        ],
    },
    {
        id: 3,
        name: 'Giáo viên, trung tâm và nhánh Chứng chỉ',
        when: 'Dự kiến tháng 3–6/2027',
        status: 'sau',
        goal: 'Có lớp học dùng Lexica giữa hai buổi học, rồi bắt đầu tính tiền. Đây là nhánh "ra tiền" lâu dài.',
        work: [
            '1–2 lớp thí điểm miễn phí 4–8 tuần (app Teach)',
            'Nói giá với giáo viên sau khi có dữ liệu',
            'Trang giá trên landing',
            'Trang "Lexica và ELSA: dùng cùng nhau" khi đủ bằng chứng',
        ],
        exit: [
            { text: '1–2 lớp thí điểm có 4–8 tuần dữ liệu', check: { kind: 'manual' }, source: 'pricing §7' },
            { text: '≥1 giáo viên hoặc trung tâm trả tiền', check: { kind: 'manual' }, source: 'BUSINESS_MODEL §6' },
        ],
    },
    {
        id: 4,
        name: 'Gọi vốn hay tự nuôi',
        when: 'Dự kiến giữa năm 2027',
        status: 'sau',
        goal: 'Quyết hướng đi dựa trên số thật.',
        work: [
            'Hoà vốn hạ tầng ~2,5 triệu/tháng ≈ 26 người trả 99k, hoặc ~63 học viên B2B',
            'Trả lương cho người làm ~20–30 triệu/tháng cần ~250–300 người trả',
        ],
        exit: [
            { text: 'Có doanh thu hằng tháng (MRR) và tỉ lệ bỏ của người trả tiền', check: { kind: 'manual' }, source: 'BUSINESS_MODEL §8' },
            { text: 'Có số quay lại ngày 30', check: { kind: 'manual' }, source: 'BUSINESS_MODEL §7' },
        ],
    },
];

export const CURRENT_PHASE = PHASES.find(p => p.status === 'dang')!;

export interface PlanNumbers {
    active3plus: number;
    d1Known: boolean;
    d7Known: boolean;
    interview2: number;
}

/** null = checked by hand (the dashboard cannot see it). */
export function conditionMet(c: Check, n: PlanNumbers): { met: boolean; now?: string } | null {
    switch (c.kind) {
        case 'active3plus':
            return { met: n.active3plus >= c.min, now: `${n.active3plus}/${c.min}` };
        case 'd1':
            return { met: n.d1Known, now: n.d1Known ? 'đã có' : 'chưa có' };
        case 'd7':
            return { met: n.d7Known, now: n.d7Known ? 'đã có' : 'chưa có' };
        case 'interview2':
            return { met: n.interview2 >= c.min, now: `${n.interview2}/${c.min}` };
        case 'manual':
            return null;
    }
}

/* ───────────────────────── Workstreams (Mảng việc) ───────────────────────── */

export interface WorkstreamPlan {
    id: Extract<Workstream, 'phong_van' | 'noi_dung' | 'giao_vien'>;
    name: string;
    what: string;
    why: string;
    goal: string[];
    hours: string;
    money: string;
    /** Planned spend over phase 1, VND, for the money bar. */
    moneyCap: number;
    steps: string[];
    stopRule: string;
    docs: { file: string; what: string }[];
}

/** From marketing-ideas-2026-11.md, "3 việc nên làm". */
export const WORKSTREAMS: WorkstreamPlan[] = [
    {
        id: 'phong_van',
        name: 'Phỏng vấn và mời dùng thử',
        what: 'Mỗi buổi phỏng vấn kết thúc bằng lời mời dùng thử Lexica, rồi hỏi "còn ai nên thử không?".',
        why: 'Chưa có người dùng thì không kênh nào rẻ hơn mời trực tiếp. Vừa có người thật, vừa có lời người học thật để viết bài.',
        goal: ['8–10 buổi phỏng vấn', '30–50 người dùng ≥3 phiên', 'Số quay lại ngày 1 và 7 đầu tiên'],
        hours: '4–5 giờ/tuần',
        money: '1–1,5 triệu quà phỏng vấn (100–150k/buổi)',
        moneyCap: 1_500_000,
        steps: [
            'Ghi 30 người đúng ICP vào tab Người',
            'Gửi tin mời (mẫu trong interview-kit), nhờ tạo tài khoản ngay',
            'Phỏng vấn vòng 1 (~30 phút), cuối buổi đưa link',
            'Theo dõi số phiên; nghỉ ≥3 ngày thì nhắn hỏi thăm (tối đa 2 tin/14 ngày)',
            'Người dùng ≥3 phiên: phỏng vấn vòng 2, có câu hỏi giá',
        ],
        stopRule: 'Sau 6 buổi, nếu ≥4 người thấy không cần app hoặc thấy câu chêm "kỳ": dừng marketing, quay về sửa sản phẩm và định vị.',
        docs: [
            { file: 'interview-kit-2026-11.md', what: 'Tin mời, kịch bản vòng 1 và 2' },
            { file: 'customer-research-2026-11.md', what: 'Kế hoạch 10 buổi, câu hỏi' },
            { file: 'churn-prevention-2026-11.md', what: 'Khi nào nhắn, mẫu tin' },
            { file: 'pricing-2026-11.md §6', what: 'Câu hỏi giá vòng 2' },
        ],
    },
    {
        id: 'noi_dung',
        name: 'Nội dung câu chêm',
        what: 'Mỗi tuần 2–3 bài ngắn trên Facebook group, mỗi bài một tình huống thật kèm vài cụm tiếng Anh dùng được. Cho đi, không bán.',
        why: 'Đúng giọng "chia sẻ tri thức"; gần như không tốn tiền; kiểm xem người ta thấy câu chêm dễ nhớ hay kỳ.',
        goal: ['15–20 bài', '≥10 người từ nội dung vào dùng thử', 'Chép lại lời người học trong comment'],
        hours: '3–4 giờ/tuần',
        money: '0–200k (nếu cần công cụ)',
        moneyCap: 200_000,
        steps: [
            'Chọn 3–5 nhóm học tiếng Anh giao tiếp, đọc luật nhóm',
            'Đăng từ tài khoản cá nhân, không link trong bài',
            'Ai hỏi mới đưa link lexica.cortexlearn.app/?src=fb',
            'Lên kế hoạch và lịch trong tab Nội dung; sau 24–48 giờ ghi số',
            'Chép nguyên văn comment đáng chú ý vào Lời người học',
            'Bài nào có tín hiệu thì làm lại thành video ngắn; video dài chỉ khi đã có vài video ngắn cùng chủ đề',
            'Video: bạn thu tiếng Việt hoặc quay mặt, công cụ tools/video dựng ra mp4 + phụ đề (câu tiếng Anh đọc bằng giọng của app); 3 kiểu: câu chêm có cảnh, slide giải thích, giới thiệu tính năng quay từ app',
        ],
        stopRule: 'Sau 15 bài mà gần như không ai bấm link hay nhắn hỏi: đổi nền tảng hoặc định dạng, không tăng giờ làm.',
        docs: [
            { file: 'noi-dung-cau-chem-2026-12.md', what: '6 bài mẫu và giọng viết' },
            { file: 'he-thong-noi-dung-2026-12.md', what: 'Cách dùng tab Nội dung, video ngắn và video dài' },
            { file: 'tools/video/README.md', what: 'Công cụ dựng video từ kịch bản + giọng bạn thu' },
            { file: 'tools/video/catalog/README.md', what: 'Ảnh mẫu từng kiểu cảnh và cách viết KIỂU:' },
            { file: 'apps/lexica/app/data/talkCards.ts', what: 'Nguồn câu chêm' },
        ],
    },
    {
        id: 'giao_vien',
        name: 'Làm quen giáo viên, trung tâm',
        what: 'Mỗi tuần nhắn 1 giáo viên tự mở lớp hoặc trung tâm nhỏ, mời xem app 15 phút và hỏi ý kiến. Không bán.',
        why: 'B2B là nơi ra tiền về lâu dài và giáo viên mang cả lớp. Giữ một đường nhỏ để không mất B2B khi làm B2C.',
        goal: ['5 cuộc trò chuyện', '2–3 giáo viên sẵn sàng thử', '1 lớp thí điểm nhỏ'],
        hours: '1 giờ/tuần',
        money: '0đ',
        moneyCap: 0,
        steps: [
            'Ghi 10 giáo viên, trung tâm có thể nhắn qua người quen',
            'Mời xem app 15 phút',
            'Hỏi "bạn muốn thấy gì từ app để thấy đáng dùng với lớp?"',
            'Ghi câu trả lời, chưa hứa tính năng; thí điểm miễn phí',
        ],
        stopRule: 'Sau 5 cuộc mà không ai muốn thử: ghi lý do, để B2B lại sau.',
        docs: [
            { file: 'marketing-ideas-2026-11.md', what: 'Việc 3' },
            { file: 'pricing-2026-11.md §9', what: 'B2B thí điểm miễn phí' },
        ],
    },
];

/** Ideas parked on purpose, with the reason (marketing-ideas-2026-11.md, "Cái chưa làm"). */
export const DEFERRED: { idea: string; why: string; when: string }[] = [
    { idea: 'Quảng cáo trả phí (Facebook, Google)', why: 'Chưa biết người dùng có quay lại không, chưa có giá: tiền quảng cáo sẽ mua người bỏ đi.', when: 'Khi có số quay lại' },
    { idea: 'Trang so sánh với ELSA, Duolingo', why: 'Chưa có bằng chứng của riêng Lexica; thiếu bằng chứng thì chỉ là tự khen.', when: 'Sau ≥5 phỏng vấn và vài người dùng ≥2 tuần' },
    { idea: 'Product Hunt', why: 'Khán giả chủ yếu quốc tế, không đúng ICP Việt Nam.', when: 'Chưa có mốc' },
    { idea: 'Chương trình giới thiệu hai chiều', why: 'Cần người dùng đang hài lòng trước; giờ hỏi tay "còn ai nên thử không?".', when: 'Sau giai đoạn 1' },
    { idea: 'Tiện ích Chrome', why: 'Việc code lớn, chưa có tín hiệu cần.', when: 'Khi có tín hiệu' },
    { idea: 'Tổng kết cuối năm', why: 'Chưa có người dùng để tổng kết.', when: 'Cuối 2027' },
    { idea: 'SEO, glossary', why: 'Chậm có kết quả; đợi nội dung cho thấy chủ đề nào chạm.', when: 'Sau tháng 3/2027' },
];

/* ───────────────────────── Positioning (Định vị) ───────────────────────── */

export type Confidence = 'thap' | 'trung_binh' | 'cao';

/** From product-marketing.md (v5.1) and competitors-2026-11.md (checked 2026-11-20). */
export const POSITIONING = {
    updated: '2026-12-03',
    oneLiner: 'Lexica – học từ tiếng Anh từ chính câu tiếng Việt của bạn.',
    what: 'Mỗi ngày một phiên ~10 phút: Ôn → Học → Đọc → Nói. Từ mới đến trong câu tiếng Việt có chêm tiếng Anh, rồi dần sang đoạn tiếng Anh và nói thành tiếng. Mỗi từ đi qua Hiểu → Nhớ → Gặp → Dùng, và app chỉ đếm từ bạn dùng được.',
    problem: 'Người Việt không thiếu từ tiếng Anh; họ thiếu con đường để một từ đi từ "nghe quen" tới "nói ra được".',
    icp: [
        { who: 'Người học giao tiếp (B2C)', role: 'Ưu tiên ngay bây giờ', detail: 'Muốn nói được trong họp, email, tin nhắn, đời thường. Biết từ nhưng không dám dùng.' },
        { who: 'Người luyện IELTS (Chứng chỉ)', role: 'Lâu dài', detail: 'Cần vốn từ đúng band, nhớ lâu, có luyện nói.' },
        { who: 'Giáo viên, trung tâm (B2B)', role: 'Đối tác, lâu dài', detail: 'Muốn học viên học đều giữa hai buổi và thấy ai đang bỏ.' },
    ],
    personaNote: 'Chưa có persona: mỗi phân khúc cần ≥5 người phỏng vấn thật. Hiện có 0.',
    antiPersona: ['Muốn lên band trong vài ngày', 'Chỉ cần ngữ pháp hoặc Writing', 'Muốn học hoàn toàn bằng tiếng Anh'],
    differentiators: [
        { what: 'Thẻ câu chêm: từ mới vào bằng câu tiếng Việt quen', say: 'Mô tả "Lexica làm thế này", không nói "tốt hơn"' },
        { what: '4 bước Hiểu → Nhớ → Gặp → Dùng, chỉ đếm từ dùng được', say: 'Mô tả, không hứa kết quả' },
        { what: 'Phiên Hôm nay 10 phút', say: 'Mô tả được' },
        { what: 'Luyện nói trong vòng học, chấm trên máy', say: 'Không so độ chính xác với ELSA' },
        { what: 'Phần học từ cốt lõi miễn phí, không quảng cáo', say: 'Chỉ nói công khai khi chính sách đã công bố' },
    ],
    wordsUse: ['từ dùng được', 'câu chêm', '10 phút mỗi ngày', '4 bước', 'nói ra được'],
    wordsAvoid: ['học thuộc lòng', 'hack band', 'cam kết lên band', 'dopamine', 'Tinder swipe', 'Cyber-Arcade'],
    voice: [
        { trait: 'Gần gũi, thật', means: 'Nói như người Việt nói, có chêm tiếng Anh', not: 'Suồng sã, teen-code' },
        { trait: 'Cho đi tri thức', means: 'Chia sẻ miễn phí phần cốt lõi', not: 'Hô khẩu hiệu "vì cộng đồng"' },
        { trait: 'Thành thật', means: 'Không hứa quá, nói rõ ước lượng', not: 'Né số liệu' },
        { trait: 'Gọn, bình tĩnh', means: 'Ngắn, ít hô hào', not: 'Lạnh lùng' },
    ],
    socialRule: 'Bài mạng xã hội: viết như nhắn cho bạn, một ý mỗi bài. Không "lưu ngay", không emoji đầu dòng, không "mẹo nhỏ", không link trong bài.',
    competitors: [
        {
            name: 'ELSA Speak',
            asOf: '20/11/2026',
            fair: 'Định vị quanh nói và phát âm; chấm phát âm chi tiết, phủ rộng ở Việt Nam, có mảng B2B. Trang VN nói có phân tích phát âm, ngữ điệu, trôi chảy, ngữ pháp, từ vựng.',
            price: '145.000đ/tháng trên App Store VN (ngày chụp không xác định)',
            mustNot: ['"ELSA không có từ vựng / ngữ pháp"', '"ELSA chấm sai" (chỉ có vài review lẻ)', '"ELSA đắt hơn Lexica" (Lexica chưa có giá)'],
        },
        {
            name: 'Duolingo',
            asOf: '20/11/2026',
            fair: 'Học dạng trò chơi, miễn phí, giữ thói quen mỗi ngày rất tốt.',
            price: 'Super: 599k / 689k / 860k trên App Store VN (listing không ghi thời hạn)',
            mustNot: ['"Duolingo không giúp nói được" (chỉ là ý kiến bên thứ ba, và Duolingo có luyện nói)', '"Duolingo đắt" (chưa kiểm theo thời hạn gói)'],
        },
    ],
    writingRules: [
        'Claim về đối thủ phải có nguồn và ngày; viết "không thấy trên trang (tính đến …)" thay vì "không có".',
        'Không đoán động cơ của đối thủ.',
        'Không dùng mã giảm giá của ELSA làm "giá".',
        'Khi Lexica có số của mình, trích số đó thay vì chê đối thủ.',
    ],
    assumptions: [
        { text: 'ELSA mạnh phát âm nhưng giá cao với người học', confidence: 'trung_binh' as Confidence, how: 'Hỏi trong phỏng vấn đã trả ELSA chưa, vì sao dừng' },
        { text: 'Duolingo giữ thói quen nhưng khó giúp nói', confidence: 'thap' as Confidence, how: 'Phỏng vấn' },
        { text: 'Học từ theo danh sách thì dễ quên', confidence: 'thap' as Confidence, how: 'Phỏng vấn, số quay lại' },
        { text: 'Người học thấy câu chêm dễ nhớ (không thấy "kỳ")', confidence: 'thap' as Confidence, how: 'Phỏng vấn + comment Facebook; đây là ngưỡng dừng' },
        { text: 'Người học giao tiếp chịu trả 79–129k/tháng', confidence: 'thap' as Confidence, how: 'Phỏng vấn vòng 2, thử cam kết' },
        { text: 'Nỗi sợ nói sai ở chỗ làm là lý do tìm app', confidence: 'thap' as Confidence, how: 'Chưa có bằng chứng nào' },
    ],
    learnings: [
        { date: '2026-12-03', text: 'Giai đoạn 1 kết thúc 15/01/2027; chỉ sang kiểm giá khi đủ điều kiện, không theo lịch.', evidence: 'Quyết định của bạn', status: 'Đã chốt' },
        { date: '2026-12-03', text: 'Giọng bài mạng xã hội: nói như nhắn cho bạn, ngắn, một ý; không link trong bài.', evidence: 'Bạn chê bản 1 "cringe, formal"', status: 'Đã chốt' },
        { date: '2026-12-03', text: 'Kênh nội dung đầu tiên: Facebook group.', evidence: 'Quyết định của bạn, chưa có dữ liệu', status: 'Đã chốt, chờ số sau 15 bài' },
        { date: '2026-12-03', text: 'Người thử được nhờ tạo tài khoản bằng email ngay khi mời.', evidence: 'Để theo dõi từng người và không mất tiến độ khi đổi máy', status: 'Đã chốt' },
    ],
};

export const CONFIDENCE: Record<Confidence, string> = { thap: 'Thấp', trung_binh: 'Trung bình', cao: 'Cao' };
