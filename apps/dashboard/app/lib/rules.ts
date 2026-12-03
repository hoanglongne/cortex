import type { Person, Post } from './types';
import type { Product } from './products';
import { daysBetween } from './week';

export type RuleState = 'chua_du' | 'on' | 'dung';

export interface RuleResult {
    state: RuleState;
    /** One line: where we are against the threshold. */
    detail: string;
}

/** Việc 1: after N first interviews, M or more negative signals → stop marketing, fix the product. */
export function interviewRule(people: Person[], p: Product): RuleResult {
    const done = people.filter(x => x.segment === 'b2c' && x.interview1_at);
    const negatives = done.filter(x => x.signal === 'tieu_cuc').length;
    const { interviews, negatives: max } = p.stop;
    if (negatives >= max) {
        return { state: 'dung', detail: `${negatives}/${done.length} người thấy không cần hoặc thấy câu chêm "kỳ".` };
    }
    if (done.length < interviews) {
        return { state: 'chua_du', detail: `${done.length}/${interviews} buổi, ${negatives} tín hiệu xấu.` };
    }
    return { state: 'on', detail: `${done.length} buổi, ${negatives} tín hiệu xấu (ngưỡng ${max}).` };
}

/** Việc 2: after N posts, almost nobody clicked or signed up → change platform or format. */
export function contentRule(all: Post[], p: Product): RuleResult {
    const posts = all.filter(x => x.status !== 'len_lich');
    const clicks = posts.reduce((n, x) => n + (x.clicks ?? 0) + (x.signups ?? 0), 0);
    const { posts: max, minClicks } = p.stop;
    if (posts.length < max) return { state: 'chua_du', detail: `${posts.length}/${max} bài, ${clicks} lượt bấm/đăng ký.` };
    if (clicks < minClicks) return { state: 'dung', detail: `${posts.length} bài mà chỉ ${clicks} lượt bấm/đăng ký.` };
    return { state: 'on', detail: `${posts.length} bài, ${clicks} lượt bấm/đăng ký.` };
}

/** Việc 3: after N teacher conversations with nobody willing to try → park B2B. */
export function teacherRule(people: Person[], p: Product): RuleResult {
    const talked = people.filter(x => x.segment === 'gv' && x.interview1_at);
    const willing = talked.filter(x => x.willing_trial).length;
    const max = p.stop.teacherTalks;
    if (willing > 0) return { state: 'on', detail: `${willing} giáo viên sẵn sàng thử (${talked.length} cuộc).` };
    if (talked.length < max) return { state: 'chua_du', detail: `${talked.length}/${max} cuộc, chưa ai sẵn sàng thử.` };
    return { state: 'dung', detail: `${talked.length} cuộc, không ai muốn thử.` };
}

export type MessageKind = 'moi_nghi' | 'nguy_co' | 'da_bo';

export interface NextMessage {
    kind: MessageKind;
    /** Days since the person last studied. */
    idle: number;
    /** Which slot to fill: 1 or 2. */
    slot: 1 | 2;
}

/**
 * Who to check on today (.agents/churn-prevention-2026-11.md §2–3):
 * only people trying the app who agreed to be messaged and never asked us to stop;
 * idle 3+ days → first message; idle 7+ days → second; at most two messages, ever.
 * Never two messages within 3 days of each other.
 */
export function nextMessage(x: Person, today: string): NextMessage | null {
    if (x.stage !== 'dang_dung' || !x.consent_msg || x.stop_messages || !x.last_study) return null;
    const idle = daysBetween(x.last_study, today);
    if (idle < 3) return null;
    const sent = [x.msg1_at, x.msg2_at].filter((d): d is string => !!d);
    if (sent.length >= 2) return null;
    const kind: MessageKind = idle >= 14 ? 'da_bo' : idle >= 7 ? 'nguy_co' : 'moi_nghi';
    if (sent.length === 0) return { kind, idle, slot: 1 };
    // A message sent before they last studied belongs to an earlier break; it still counts toward the two.
    const last = sent.sort().at(-1)!;
    if (daysBetween(last, today) < 3) return null;
    if (idle < 7) return null;
    return { kind, idle, slot: 2 };
}

export const MESSAGE_TEMPLATES: Record<MessageKind, { label: string; text: string }> = {
    moi_nghi: {
        label: 'Mới nghỉ',
        text: 'Chào [tên], mình thấy bạn chưa học mấy hôm nay, không sao đâu. Mình đang cố làm phiên 10 phút này ít nặng hơn. Hôm qua có chỗ nào làm bạn thấy phiền hay quá dài không? Bạn nói thật giúp mình nhé, có gì mình sửa.',
    },
    nguy_co: {
        label: 'Có nguy cơ',
        text: '[Tên] ơi, mình hỏi lần cuối thôi nhé: bạn muốn mình chỉnh số từ mỗi ngày xuống ít hơn, hay Lexica chưa hợp với bạn? Cả hai câu trả lời đều giúp mình rất nhiều.',
    },
    da_bo: {
        label: 'Đã bỏ (hỏi lý do)',
        text: 'Chào [tên], mình muốn hiểu vì sao bạn dừng học Lexica. Không cần quay lại, mình chỉ cần 3–5 phút nghe bạn kể thật (mình gửi 50k cảm ơn nếu bạn đồng ý). Bạn rảnh khi nào?',
    },
};

export function fillName(text: string, name: string): string {
    const first = name.trim().split(/\s+/).at(-1) ?? name;
    return text.replace('[tên]', first).replace('[Tên]', first);
}
