import { describe, expect, it } from 'vitest';
import { calendarWarnings, newChecklist, progress, statsBy } from './content';
import type { Channel, Content, Post } from './types';

const post = (o: Partial<Post>): Post => ({
    id: Math.random().toString(36).slice(2), product: 'lexica', platform: 'facebook', posted_at: '2026-12-08', title: 'Bài', url: null,
    views: null, clicks: null, comments: null, signups: null, notes: null, content_id: null, channel_id: null, status: 'da_dang', shares: null, saves: null, watch_pct: null, ...o,
});
const content = (o: Partial<Content>): Content => ({
    id: 'c1', product: 'lexica', title: 'Kẹt xe', format: 'bai_viet', status: 'san_sang', pillar: null, hook: null, body: null, script: null, cta: null, assets: null,
    card_refs: null, duration_sec: null, checklist: [], parent_id: null, due: null, notes: null, created_at: '', updated_at: '', ...o,
});
const group = (o: Partial<Channel>): Channel => ({ id: 'g1', product: 'lexica', platform: 'facebook', kind: 'nhom', name: 'Nhóm A', url: null, allows_link: null, rules: null, status: 'thu', notes: null, ...o });

describe('checklists', () => {
    it('gives videos their production steps, unticked', () => {
        const c = newChecklist('video_ngan');
        expect(c.map(i => i.label)).toContain('Phụ đề');
        expect(progress({ checklist: c })).toEqual({ done: 0, total: c.length });
    });
});

describe('calendarWarnings', () => {
    const today = '2026-12-10';
    it('flags the same piece in two places on one day', () => {
        const w = calendarWarnings([post({ content_id: 'c1', views: 1 }), post({ content_id: 'c1', views: 1 })], [content({})], [], today);
        expect(w.map(x => x.kind)).toEqual(['cung_ngay']);
    });
    it('flags a group used twice within a week, not 7 days apart', () => {
        const ch = [group({})];
        const near = calendarWarnings([post({ channel_id: 'g1', posted_at: '2026-12-01', views: 1 }), post({ channel_id: 'g1', posted_at: '2026-12-05', views: 1 })], [], ch, today);
        expect(near.map(x => x.kind)).toEqual(['nhom_day']);
        const ok = calendarWarnings([post({ channel_id: 'g1', posted_at: '2026-12-01', views: 1 }), post({ channel_id: 'g1', posted_at: '2026-12-08', views: 1 })], [], ch, today);
        expect(ok).toEqual([]);
    });
    it('does not apply the weekly limit to accounts and channels', () => {
        const w = calendarWarnings([post({ channel_id: 'g1', posted_at: '2026-12-01', views: 1 }), post({ channel_id: 'g1', posted_at: '2026-12-02', views: 1 })], [], [group({ kind: 'tai_khoan' })], today);
        expect(w).toEqual([]);
    });
    it('flags a link going to a group that forbids links', () => {
        const w = calendarWarnings([post({ content_id: 'c1', channel_id: 'g1', status: 'len_lich', posted_at: '2026-12-12' })], [content({ body: 'thử lexica.cortexlearn.app/?src=fb' })], [group({ allows_link: false })], today);
        expect(w.map(x => x.kind)).toEqual(['nhom_cam_link']);
    });
    it('reminds to log numbers a day after posting, and flags missed schedules', () => {
        const w = calendarWarnings([post({ posted_at: '2026-12-09' }), post({ posted_at: '2026-12-10' }), post({ status: 'len_lich', posted_at: '2026-12-09' })], [], [], today);
        expect(w.map(x => x.kind)).toEqual(['chua_ghi_so', 'qua_lich']);
    });
});

describe('statsBy', () => {
    it('groups published posts only, averaging % watched where known', () => {
        const s = statsBy(
            [post({ platform: 'tiktok', views: 100, clicks: 2, watch_pct: 40 }), post({ platform: 'tiktok', views: 50, watch_pct: 60 }), post({ platform: 'facebook', clicks: 1 }), post({ platform: 'facebook', status: 'len_lich', clicks: 9 })],
            p => p.platform,
        );
        expect(s).toEqual([
            { key: 'tiktok', posts: 2, views: 150, comments: 0, clicks: 2, signups: 0, shares: 0, watchPct: 50 },
            { key: 'facebook', posts: 1, views: 0, comments: 0, clicks: 1, signups: 0, shares: 0, watchPct: null },
        ]);
    });
});
