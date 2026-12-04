import { describe, expect, it } from 'vitest';
import { contentFunnel, interviewFunnel, teacherFunnel } from './funnel';
import type { Person, Post } from './types';

const person = (over: Partial<Person>): Person => ({
    id: Math.random().toString(),
    product: 'lexica',
    code: null,
    name: 'A',
    contact: null,
    segment: 'b2c',
    source: 'pv',
    consent_msg: false,
    stage: 'danh_sach',
    invited_at: null,
    interview1_at: null,
    interview2_at: null,
    sessions: 0,
    has_account: false,
    last_study: null,
    msg1_at: null,
    msg2_at: null,
    stop_messages: false,
    signal: null,
    willing_trial: null,
    gift_vnd: 0,
    price_reaction: null,
    quit_reason: null,
    notes: null,
    ...over,
});

describe('interviewFunnel', () => {
    it('counts people who reached each step, ignoring teachers', () => {
        const f = interviewFunnel([
            person({}),
            person({ stage: 'da_moi', invited_at: '2026-12-01' }),
            person({ stage: 'dang_dung', interview1_at: '2026-12-02', sessions: 4, interview2_at: '2026-12-20' }),
            person({ segment: 'gv', interview1_at: '2026-12-02' }),
        ]);
        expect(f.map(s => s.count)).toEqual([3, 2, 1, 1, 1, 1]);
    });

    it('counts someone interviewed without an invite date as invited', () => {
        const f = interviewFunnel([person({ stage: 'da_pv', interview1_at: '2026-12-02' })]);
        expect(f[1].count).toBe(1);
    });

    it('never shows a later step larger than an earlier one for normal data', () => {
        const f = interviewFunnel([person({ stage: 'da_bo', invited_at: '2026-12-01', interview1_at: '2026-12-02', sessions: 1 })]);
        for (let i = 1; i < 4; i++) expect(f[i].count).toBeLessThanOrEqual(f[i - 1].count);
    });
});

describe('teacherFunnel', () => {
    it('counts teachers willing to try', () => {
        const f = teacherFunnel([person({ segment: 'gv', stage: 'da_pv', interview1_at: '2026-12-03', willing_trial: true }), person({ segment: 'gv' })]);
        expect(f.map(s => s.count)).toEqual([2, 1, 1, 1]);
    });
});

describe('contentFunnel', () => {
    it('sums comments and clicks, treating blanks as 0', () => {
        const post = (over: Partial<Post>): Post => ({ id: '1', product: 'lexica', platform: 'facebook', posted_at: '2026-12-05', title: 't', url: null, views: null, clicks: null, comments: null, signups: null, notes: null, content_id: null, channel_id: null, status: 'da_dang', shares: null, saves: null, watch_pct: null, ...over });
        const f = contentFunnel([post({ comments: 3, clicks: 2 }), post({})], [person({ source: 'fb' }), person({})]);
        expect(f.map(s => s.count)).toEqual([2, 3, 2, 1]);
        expect(contentFunnel([post({ status: 'len_lich', clicks: 5 })], [])[0].count).toBe(0);
    });
});
