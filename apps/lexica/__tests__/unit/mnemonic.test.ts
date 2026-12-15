import { describe, expect, it } from 'vitest';
import { cleanMnemonic, mnemonicMessage, mnemonicProblem, mnemonicReady, pickMnemonic, type Mnemonic } from '../../app/lib/mnemonic';

const m = (id: string, mine: boolean, helpful = 0): Mnemonic => ({ id, body: id, created_at: 't', helpful, voted: false, mine });

describe('mnemonic text (issue #282)', () => {
    it('collapses spaces', () => expect(cleanMnemonic('  a   bun  dance ')).toBe('a bun dance'));
    it('needs 6 to 120 characters', () => {
        expect(mnemonicReady('short')).toBe(false);
        expect(mnemonicReady('a bun dance')).toBe(true);
        expect(mnemonicReady('x'.repeat(121))).toBe(false);
    });
    it('refuses links and phone numbers', () => {
        expect(mnemonicProblem('see www.x.com')).toMatch(/đường dẫn/);
        expect(mnemonicProblem('call 090 123 4567')).toMatch(/đường dẫn/);
        expect(mnemonicProblem('a bun dance')).toBeNull();
    });
    it('turns server errors into plain Vietnamese', () => {
        expect(mnemonicMessage('error: mnemonic paused')).toMatch(/Tạm dừng/);
        expect(mnemonicMessage('weird')).toBe('weird');
    });
});

describe('pickMnemonic', () => {
    it('prefers the best one from someone else', () => expect(pickMnemonic([m('mine', true, 9), m('a', false, 2), m('b', false, 1)])?.id).toBe('a'));
    it('falls back to mine, then nothing', () => {
        expect(pickMnemonic([m('mine', true)])?.id).toBe('mine');
        expect(pickMnemonic([])).toBeNull();
    });
});
