/**
 * Content management: templates per format and the checks the calendar and the numbers
 * view run. Pure functions, tested in content.test.ts.
 */
import type { Channel, ChecklistItem, Content, ContentFormat, Post } from './types';
import { addDays, daysBetween, shortDate } from './week';

/** Production steps per format. A new piece starts with these, all unticked. */
export const CHECKLIST: Record<ContentFormat, string[]> = {
    bai_viet: ['Viết bài', 'Đọc lại tiếng Anh', 'Đọc luật nhóm sẽ đăng'],
    anh: ['Viết chữ trên ảnh', 'Làm ảnh (Canva)', 'Viết caption', 'Đọc lại tiếng Anh'],
    video_ngan: ['Kịch bản + câu mở 3 giây', 'Quay (dọc 9:16)', 'Dựng', 'Phụ đề', 'Ảnh bìa', 'Viết caption', 'Đọc lại tiếng Anh'],
    video_dai: ['Dàn ý', 'Kịch bản', 'Quay', 'Dựng', 'Phụ đề', 'Thumbnail', 'Tiêu đề, mô tả, mốc thời gian', 'Đọc lại tiếng Anh'],
};

export const newChecklist = (f: ContentFormat): ChecklistItem[] => CHECKLIST[f].map(label => ({ label, done: false }));

/** Suggested length per format, seconds (a starting point, not a rule: no data of ours yet). */
export const DURATION_HINT: Partial<Record<ContentFormat, string>> = {
    video_ngan: '20–45 giây',
    video_dai: '5–12 phút',
};

/** A skeleton to start a script from. Written for the câu chêm format. */
export const SCRIPT_TEMPLATE: Partial<Record<ContentFormat, string>> = {
    video_ngan: `[0-3s]
KIỂU: tin nhắn
NÓI: Tình huống + câu hay nói sai: {câu tiếng Anh để trong ngoặc nhọn}
CHỮ: ✗ Câu sai
CHỮ: Sếp: câu trả lời
CẢNH: 

[3-12s]
KIỂU: sai đúng
NÓI: {Câu tự nhiên} rồi giải thích ngắn
CHỮ: ✗ Câu sai
CHỮ: ✓ Câu tự nhiên

[12-22s]
NÓI: Một biến thể, khi nào dùng
CHỮ: 

[22-28s]
KIỂU: kết
NÓI: Nhắc lại câu chính, kết nhẹ (không kêu gọi tải app)
CHỮ: cụm 1 · cụm 2`,
    video_dai: `[0-30s]
NÓI: Vấn đề người xem gặp, video này giải quyết gì
CHỮ: Tiêu đề video

[30-120s]
NÓI: Tình huống 1: câu hay dùng sai, câu tự nhiên, ví dụ
CHỮ: 
CẢNH: 

[120-210s]
NÓI: Tình huống 2
CHỮ: 

[210-300s]
NÓI: Tình huống 3
CHỮ: 

[300-330s]
NÓI: Tóm tắt các câu chính, hỏi người xem hay gặp tình huống nào
CHỮ: Tóm tắt`,
};

/** "Chờ duyệt" only makes sense once every step is done; this is what the board shows. */
export const progress = (c: Pick<Content, 'checklist'>) => {
    const total = c.checklist.length;
    const done = c.checklist.filter(i => i.done).length;
    return { done, total };
};

export const isVideo = (f: ContentFormat) => f === 'video_ngan' || f === 'video_dai';

/* ─────────────── Calendar checks ─────────────── */

export type WarningKind = 'cung_ngay' | 'nhom_day' | 'nhom_cam_link' | 'chua_ghi_so' | 'qua_lich';

export interface Warning {
    kind: WarningKind;
    postIds: string[];
    text: string;
}

const LINK = /https?:\/\/|lexica\.cortexlearn\.app/i;
const hasNumbers = (p: Post) => [p.views, p.clicks, p.comments, p.signups, p.shares, p.saves, p.watch_pct].some(v => v !== null);

/**
 * Rules from noi-dung-cau-chem-2026-12.md: one post per group per week; never the same piece
 * in several groups the same day; no link where the group forbids it; numbers 24–48 h after.
 */
export function calendarWarnings(posts: Post[], content: Content[], channels: Channel[], today: string): Warning[] {
    const out: Warning[] = [];
    const byId = new Map(content.map(c => [c.id, c]));
    const ch = new Map(channels.map(c => [c.id, c]));

    // Same piece, same day, several channels
    const sameDay = new Map<string, Post[]>();
    for (const p of posts) {
        if (!p.content_id) continue;
        const k = `${p.content_id}|${p.posted_at}`;
        sameDay.set(k, [...(sameDay.get(k) ?? []), p]);
    }
    for (const list of sameDay.values()) {
        if (list.length > 1) {
            out.push({ kind: 'cung_ngay', postIds: list.map(p => p.id), text: `"${byId.get(list[0].content_id!)?.title ?? list[0].title}" đăng ${list.length} nơi cùng ngày ${shortDate(list[0].posted_at)}: nên rải ra các ngày khác nhau.` });
        }
    }

    // A group more than once within 7 days
    const byChannel = new Map<string, Post[]>();
    for (const p of posts) {
        if (!p.channel_id || ch.get(p.channel_id)?.kind !== 'nhom') continue;
        byChannel.set(p.channel_id, [...(byChannel.get(p.channel_id) ?? []), p]);
    }
    for (const [id, list] of byChannel) {
        const sorted = [...list].sort((a, b) => a.posted_at.localeCompare(b.posted_at));
        for (let i = 1; i < sorted.length; i++) {
            if (daysBetween(sorted[i - 1].posted_at, sorted[i].posted_at) < 7) {
                out.push({ kind: 'nhom_day', postIds: [sorted[i - 1].id, sorted[i].id], text: `Nhóm "${ch.get(id)!.name}" có 2 bài cách nhau dưới 7 ngày (${shortDate(sorted[i - 1].posted_at)}, ${shortDate(sorted[i].posted_at)}). Mỗi nhóm 1 bài/tuần là đủ.` });
            }
        }
    }

    for (const p of posts) {
        const c = p.content_id ? byId.get(p.content_id) : undefined;
        const channel = p.channel_id ? ch.get(p.channel_id) : undefined;
        if (channel?.allows_link === false && c && LINK.test(`${c.body ?? ''}\n${c.cta ?? ''}`)) {
            out.push({ kind: 'nhom_cam_link', postIds: [p.id], text: `"${c.title}" có link nhưng "${channel.name}" cấm link: bỏ link trước khi đăng.` });
        }
        if (p.status === 'da_dang' && !hasNumbers(p) && p.posted_at <= addDays(today, -1)) {
            out.push({ kind: 'chua_ghi_so', postIds: [p.id], text: `"${p.title}" đăng ${shortDate(p.posted_at)}, chưa ghi số.` });
        }
        if (p.status === 'len_lich' && p.posted_at < today) {
            out.push({ kind: 'qua_lich', postIds: [p.id], text: `"${p.title}" lên lịch ${shortDate(p.posted_at)} nhưng chưa đánh dấu đã đăng.` });
        }
    }
    return out;
}

/* ─────────────── Numbers ─────────────── */

export interface Stats {
    key: string;
    posts: number;
    views: number;
    comments: number;
    clicks: number;
    signups: number;
    shares: number;
    /** Average % watched over the publications that have it, or null. */
    watchPct: number | null;
}

/** Published posts grouped by a key (format, channel, pillar…). Blank numbers count as 0. */
export function statsBy(posts: Post[], key: (p: Post) => string | null): Stats[] {
    const groups = new Map<string, Post[]>();
    for (const p of posts) {
        if (p.status !== 'da_dang') continue;
        const k = key(p) ?? '–';
        groups.set(k, [...(groups.get(k) ?? []), p]);
    }
    return [...groups.entries()]
        .map(([k, list]) => {
            const sum = (f: (p: Post) => number | null) => list.reduce((n, p) => n + (f(p) ?? 0), 0);
            const watched = list.filter(p => p.watch_pct !== null);
            return {
                key: k,
                posts: list.length,
                views: sum(p => p.views),
                comments: sum(p => p.comments),
                clicks: sum(p => p.clicks),
                signups: sum(p => p.signups),
                shares: sum(p => p.shares),
                watchPct: watched.length ? Math.round(watched.reduce((n, p) => n + Number(p.watch_pct), 0) / watched.length) : null,
            };
        })
        .sort((a, b) => b.clicks + b.signups - (a.clicks + a.signups) || b.posts - a.posts);
}

/** The ?src= tag to put on a link for a platform (matches tab Người sources). */
export const SRC: Record<string, string> = { facebook: 'fb', tiktok: 'tt', threads: 'th', youtube: 'yt', instagram: 'ig', khac: 'khac' };

/* ─────────────── How-to per format (shown in tab Nội dung → Hướng dẫn) ─────────────── */

export interface FormatGuide {
    format: ContentFormat;
    where: string;
    size: string;
    length: string;
    structure: string[];
    tips: string[];
    time: string;
}

/**
 * General practice, not measured on Lexica yet (see .agents/he-thong-noi-dung-2026-12.md).
 * Replace with our own numbers once there are ~15 publications per format.
 */
export const FORMAT_GUIDE: FormatGuide[] = [
    {
        format: 'bai_viet',
        where: 'Facebook group, Threads',
        size: 'Chữ, có thể kèm 1 ảnh',
        length: '40–120 chữ',
        structure: ['Dòng đầu: tình huống ai cũng gặp', 'Câu hay nói sai hoặc dài dòng', 'Câu tự nhiên (1–2 câu)', 'Một dòng kết, không bắt buộc hỏi'],
        tips: ['Viết như nhắn cho bạn, một ý mỗi bài', 'Không link trong bài group; ai hỏi mới đưa', 'Không emoji đầu dòng, không "mẹo nhỏ"'],
        time: '~20–30 phút/bài',
    },
    {
        format: 'anh',
        where: 'Facebook, Instagram, Threads',
        size: 'Vuông 1080×1080 hoặc dọc 1080×1350; carousel ≤ 5 ảnh',
        length: '1 ý mỗi ảnh, chữ đọc được trên điện thoại',
        structure: ['Ảnh 1: tình huống + câu sai', 'Ảnh 2: câu đúng, chữ to', 'Ảnh 3: biến thể / khi nào dùng'],
        tips: ['Làm khung Canva một lần rồi dùng lại', 'Chữ trên ảnh lấy nguyên câu từ thẻ Lexica'],
        time: '~10–20 phút/ảnh khi đã có khung',
    },
    {
        format: 'video_ngan',
        where: 'TikTok, Facebook Reels, YouTube Shorts, Instagram Reels',
        size: 'Dọc 9:16 (1080×1920)',
        length: '20–45 giây',
        structure: ['0–3s: câu mở, chữ to trên màn hình', 'Câu tự nhiên, nói chậm một lần', 'Một biến thể / khi nào dùng', 'Nói lại câu chính, kết nhẹ'],
        tips: [
            'Luôn có phụ đề: nhiều người xem không bật tiếng',
            'Quay bằng điện thoại, ánh sáng cửa sổ là đủ; tiếng rõ quan trọng hơn hình đẹp',
            'Một video dùng cho cả TikTok, Reels, Shorts; mỗi nơi một ngày khác nhau',
            'Không kêu gọi tải app trong video; để link ở bio hoặc mô tả',
        ],
        time: '~1–2 giờ/video (kịch bản, quay, dựng, phụ đề)',
    },
    {
        format: 'video_dai',
        where: 'YouTube',
        size: 'Ngang 16:9 (1920×1080), thumbnail 1280×720',
        length: '5–12 phút',
        structure: ['30 giây đầu: vấn đề và video giải quyết gì', '3–5 tình huống, mỗi phần có câu sai → câu tự nhiên → ví dụ', 'Tóm tắt các câu chính', 'Kết: hỏi người xem; link app trong mô tả'],
        tips: [
            'Gộp 3–5 video ngắn cùng chủ đề thành một video dài, đỡ viết lại từ đầu',
            'Mốc thời gian trong mô tả giúp người xem nhảy tới phần cần',
            'Thumbnail: 3–5 chữ, mặt người hoặc tình huống, đọc được ở cỡ nhỏ',
        ],
        time: '~4–8 giờ/video: nặng so với 3–4 giờ/tuần của mảng nội dung',
    },
];
