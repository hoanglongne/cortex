import { describe, expect, it } from 'vitest';
import { asPartner, eloToLevel, pairActivity } from '../../app/lib/anon';

describe('eloToLevel', () => {
    it('maps the ELO scale onto 1 to 6', () => {
        expect(eloToLevel(800)).toBe(1);
        expect(eloToLevel(1000)).toBe(2);
        expect(eloToLevel(1150)).toBe(4);
        expect(eloToLevel(1500)).toBe(6);
    });
    it('stays in range outside the scale', () => {
        expect(eloToLevel(100)).toBe(1);
        expect(eloToLevel(5000)).toBe(6);
    });
});

const DAY = 24 * 60 * 60 * 1000;
const now = Date.UTC(2026, 11, 10, 12);

describe('pairActivity', () => {
    it('says when they last did something together', () => {
        expect(pairActivity({ since: new Date(now - 9 * DAY).toISOString(), last_action_at: new Date(now - 1 * DAY).toISOString() }, now)).toEqual({ text: 'Hoạt động gần nhất: 1 ngày trước.', warn: false });
        expect(pairActivity({ since: new Date(now - 3 * DAY).toISOString(), last_action_at: new Date(now - 100).toISOString() }, now).text).toBe('Hoạt động gần nhất: hôm nay.');
    });
    it('warns when the pair is about to dissolve', () => {
        const r = pairActivity({ since: new Date(now - 6 * DAY).toISOString(), last_action_at: null }, now);
        expect(r.warn).toBe(true);
        expect(r.text).toContain('Còn 1 ngày');
    });
});

describe('asPartner', () => {
    it('names the buddy by alias and addresses them by handle', () => {
        expect(asPartner({ partner: 'h1', alias: 'Rùa Chăm 42' })).toEqual({ id: 'h1', name: 'Rùa Chăm 42' });
    });
});
