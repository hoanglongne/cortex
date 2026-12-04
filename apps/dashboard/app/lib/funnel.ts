import type { Person, Post } from './types';

export interface FunnelStep {
    label: string;
    count: number;
}

/** Reached-at-least counts, so a step never shows more people than the one before it. */
const invited = (p: Person) => !!p.invited_at || p.stage !== 'danh_sach' || !!p.interview1_at;
const trying = (p: Person) => p.sessions > 0 || p.stage === 'dang_dung' || p.has_account;

export function interviewFunnel(people: Person[]): FunnelStep[] {
    const b2c = people.filter(p => p.segment === 'b2c');
    return [
        { label: 'Trong danh sách', count: b2c.length },
        { label: 'Đã mời', count: b2c.filter(invited).length },
        { label: 'Đã phỏng vấn', count: b2c.filter(p => !!p.interview1_at).length },
        { label: 'Đang dùng thử', count: b2c.filter(trying).length },
        { label: 'Dùng ≥3 phiên', count: b2c.filter(p => p.sessions >= 3).length },
        { label: 'Phỏng vấn vòng 2', count: b2c.filter(p => !!p.interview2_at).length },
    ];
}

export function teacherFunnel(people: Person[]): FunnelStep[] {
    const gv = people.filter(p => p.segment === 'gv');
    return [
        { label: 'Trong danh sách', count: gv.length },
        { label: 'Đã nhắn', count: gv.filter(invited).length },
        { label: 'Đã nói chuyện', count: gv.filter(p => !!p.interview1_at).length },
        { label: 'Muốn thử', count: gv.filter(p => p.willing_trial === true).length },
    ];
}

const sum = (posts: Post[], k: 'comments' | 'clicks' | 'signups') => posts.reduce((n, p) => n + (p[k] ?? 0), 0);

export function contentFunnel(all: Post[], people: Person[]): FunnelStep[] {
    const posts = all.filter(p => p.status !== 'len_lich');
    return [
        { label: 'Bài đã đăng', count: posts.length },
        { label: 'Comment', count: sum(posts, 'comments') },
        { label: 'Bấm link', count: sum(posts, 'clicks') },
        { label: 'Người tới từ nội dung', count: people.filter(p => ['fb', 'tt', 'th', 'yt', 'ig'].includes(p.source)).length },
    ];
}

/** Gifts given to interviewees: the only money the interview workstream spends. */
export const giftsSpent = (people: Person[]) => people.reduce((n, p) => n + p.gift_vnd, 0);
