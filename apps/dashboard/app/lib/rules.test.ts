import { describe, expect, it } from 'vitest';
import { contentRule, fillName, interviewRule, nextMessage, teacherRule } from './rules';
import { PRODUCTS } from './products';
import type { Person, Post } from './types';

const lexica = PRODUCTS[0];

const person = (over: Partial<Person> = {}): Person => ({
    id: 'x',
    product: 'lexica',
    code: null,
    name: 'Nguyễn Văn An',
    contact: null,
    segment: 'b2c',
    source: 'pv',
    consent_msg: true,
    stage: 'dang_dung',
    invited_at: null,
    interview1_at: null,
    interview2_at: null,
    sessions: 3,
    has_account: true,
    last_study: '2026-12-01',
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

const post = (clicks: number): Post => ({
    id: 'p',
    product: 'lexica',
    platform: 'facebook',
    posted_at: '2026-12-01',
    title: 't',
    url: null,
    views: 100,
    clicks,
    comments: 0,
    signups: 0,
    notes: null,
    content_id: null,
    channel_id: null,
    status: 'da_dang',
    shares: null,
    saves: null,
    watch_pct: null,
});

describe('interviewRule', () => {
    it('waits for enough interviews', () => {
        const people = [person({ interview1_at: '2026-12-01', signal: 'tieu_cuc' })];
        expect(interviewRule(people, lexica).state).toBe('chua_du');
    });
    it('stops at the negative threshold, even before 6 interviews', () => {
        const people = Array.from({ length: 4 }, () => person({ interview1_at: '2026-12-01', signal: 'tieu_cuc' }));
        expect(interviewRule(people, lexica).state).toBe('dung');
    });
    it('is on with 6 interviews and few negatives', () => {
        const people = Array.from({ length: 6 }, (_, i) => person({ interview1_at: '2026-12-01', signal: i < 3 ? 'tieu_cuc' : 'tich_cuc' }));
        expect(interviewRule(people, lexica).state).toBe('on');
    });
    it('ignores teachers', () => {
        const people = Array.from({ length: 6 }, () => person({ segment: 'gv', interview1_at: '2026-12-01', signal: 'tieu_cuc' }));
        expect(interviewRule(people, lexica).state).toBe('chua_du');
    });
});

describe('contentRule', () => {
    it('waits for 15 posts', () => expect(contentRule([post(0)], lexica).state).toBe('chua_du'));
    it('stops when 15 posts bring almost no clicks', () => expect(contentRule(Array(15).fill(post(0)), lexica).state).toBe('dung'));
    it('is on when posts bring clicks', () => expect(contentRule(Array(15).fill(post(1)), lexica).state).toBe('on'));
});

describe('teacherRule', () => {
    it('is on as soon as one teacher is willing', () => {
        expect(teacherRule([person({ segment: 'gv', interview1_at: '2026-12-01', willing_trial: true })], lexica).state).toBe('on');
    });
    it('stops after 5 talks with nobody willing', () => {
        const people = Array.from({ length: 5 }, () => person({ segment: 'gv', interview1_at: '2026-12-01', willing_trial: false }));
        expect(teacherRule(people, lexica).state).toBe('dung');
    });
});

describe('nextMessage', () => {
    it('stays quiet before 3 idle days', () => {
        expect(nextMessage(person({ last_study: '2026-12-01' }), '2026-12-03')).toBeNull();
    });
    it('suggests the first message after 3 idle days', () => {
        expect(nextMessage(person({ last_study: '2026-12-01' }), '2026-12-04')).toEqual({ kind: 'moi_nghi', idle: 3, slot: 1 });
    });
    it('needs consent and respects "stop"', () => {
        expect(nextMessage(person({ consent_msg: false }), '2026-12-10')).toBeNull();
        expect(nextMessage(person({ stop_messages: true }), '2026-12-10')).toBeNull();
    });
    it('only messages people trying the app', () => {
        expect(nextMessage(person({ stage: 'da_bo' }), '2026-12-10')).toBeNull();
    });
    it('waits for 7 idle days before the second message', () => {
        expect(nextMessage(person({ msg1_at: '2026-12-04' }), '2026-12-07')).toBeNull();
        expect(nextMessage(person({ msg1_at: '2026-12-04' }), '2026-12-08')).toEqual({ kind: 'nguy_co', idle: 7, slot: 2 });
    });
    it('never sends two messages within 3 days', () => {
        expect(nextMessage(person({ last_study: '2026-11-20', msg1_at: '2026-12-01' }), '2026-12-02')).toBeNull();
    });
    it('never sends a third message', () => {
        expect(nextMessage(person({ msg1_at: '2026-12-04', msg2_at: '2026-12-08' }), '2026-12-30')).toBeNull();
    });
    it('asks why after 14 idle days when a slot is left', () => {
        expect(nextMessage(person({ last_study: '2026-11-15' }), '2026-12-01')?.kind).toBe('da_bo');
    });
});

describe('fillName', () => {
    it('uses the given name (last word in Vietnamese)', () => {
        expect(fillName('Chào [tên], hi', 'Nguyễn Văn An')).toBe('Chào An, hi');
    });
});
