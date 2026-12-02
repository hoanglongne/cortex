import { describe, expect, it } from 'vitest';
import { activeLabel, classMessage, studentState } from '@cortex/classroom';
import { parseNames } from '../app/components/class/AddStudents';
import { boardForecasts } from '../app/lib/forecasts';
import type { Board, BoardStudent } from '@cortex/classroom';

const student = (over: Partial<BoardStudent>): BoardStudent => ({
    user_id: 'u1', name: 'Na', joined_at: '2026-01-01T00:00:00Z', note: null, streak: 0, last_active: null, inactive_days: null, days: [], apps: {} as BoardStudent['apps'], ...over,
});

describe('students the center made', () => {
    it('are offline, never "nudge", however long they have been in', () => {
        expect(studentState(student({ managed: true }), Date.parse('2026-12-01'))).toBe('offline');
        expect(studentState(student({}), Date.parse('2026-12-01'))).toBe('nudge');
        expect(activeLabel(null, '2026-01-01T00:00:00Z', Date.now(), true)).toBe('Chưa dùng app');
    });
    it('get no forecast', () => {
        const board = { class: { id: 'c', apps: ['lexica'], settings: {} }, students: [student({ managed: true })], assignments: [] } as unknown as Board;
        expect(boardForecasts(board, {}, '2026-12-01')).toEqual([]);
    });
    it('are typed one per line, extra spaces and empty lines dropped', () => {
        expect(parseNames('  Nguyễn  Minh Anh \r\n\nTrần Gia Bảo\n   ')).toEqual(['Nguyễn Minh Anh', 'Trần Gia Bảo']);
        expect(parseNames('')).toEqual([]);
    });
    it('have messages for a wrong code', () => {
        expect(classMessage('no such code')).toMatch(/Mã không đúng/);
    });
});
