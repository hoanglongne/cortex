import { describe, expect, it } from 'vitest';
import type { Board } from '@cortex/classroom';
import { attendanceRows, cleanPhone, fileName, parseDelimited, parseStudentRows, studentsRows } from '../app/lib/sheet';

describe('parseDelimited', () => {
    it('reads cells pasted from Excel (tabs)', () => {
        expect(parseDelimited('Họ tên\tSĐT\nAn\t0912345678\n')).toEqual([['Họ tên', 'SĐT'], ['An', '0912345678'], []]);
    });
    it('reads a csv with a BOM, semicolons and quoted commas', () => {
        expect(parseDelimited('﻿Tên;SĐT\n"Lê, Bình";090 123 4567')).toEqual([['Tên', 'SĐT'], ['Lê, Bình', '090 123 4567']]);
        expect(parseDelimited('a,b\n"x ""y""",z')).toEqual([['a', 'b'], ['x "y"', 'z']]);
    });
});

describe('cleanPhone', () => {
    it('keeps digits, fixes +84 and the 0 Excel dropped', () => {
        expect(cleanPhone('0912 345 678').phone).toBe('0912345678');
        expect(cleanPhone('+84 912 345 678').phone).toBe('0912345678');
        expect(cleanPhone(912345678).phone).toBe('0912345678');
        expect(cleanPhone('').phone).toBeNull();
    });
    it('says what is wrong', () => {
        expect(cleanPhone('abc').error).toMatch(/chữ số/);
        expect(cleanPhone('123').error).toMatch(/8 đến 15/);
    });
});

describe('parseStudentRows', () => {
    it('finds columns by header', () => {
        const { rows, hasHeader } = parseStudentRows([['STT', 'Số điện thoại phụ huynh', 'Họ và tên'], [1, '0912345678', 'Nguyễn An'], [2, '', 'Trần Bình']]);
        expect(hasHeader).toBe(true);
        expect(rows.map((r) => [r.line, r.name, r.phone, r.errors.length])).toEqual([[2, 'Nguyễn An', '0912345678', 0], [3, 'Trần Bình', null, 0]]);
    });
    it('without a header: name, then phone', () => {
        const { rows, hasHeader } = parseStudentRows([['An', '0912345678'], ['Bình']]);
        expect(hasHeader).toBe(false);
        expect(rows.map((r) => r.name)).toEqual(['An', 'Bình']);
        expect(rows[0].phone).toBe('0912345678');
    });
    it('checks every row and skips empty ones', () => {
        const { rows } = parseStudentRows([['Họ tên', 'SĐT'], ['', ''], ['An', 'xx'], ['an', ''], ['x'.repeat(41), ''], ['', '0912345678']]);
        expect(rows.map((r) => [r.line, r.errors])).toEqual([
            [3, ['Số điện thoại chỉ gồm chữ số']],
            [4, ['Trùng tên với dòng 3']],
            [5, ['Tên dài quá 40 ký tự']],
            [6, ['Thiếu tên']],
        ]);
    });
});

const board = {
    class: { id: 'c', name: 'Lớp 1' },
    students: [
        { user_id: 'a', name: 'An', joined_at: '2026-11-01T00:00:00Z', note: null, streak: 3, last_active: '2026-11-30', inactive_days: 1, days: ['2026-11-29', '2026-11-30'], apps: {} },
        { user_id: 'b', name: 'Bình', joined_at: '2026-11-02T00:00:00Z', note: 'hay quên', streak: 0, last_active: null, inactive_days: null, days: [], apps: {}, managed: true, claim_code: 'abcd2345', phone: '0912345678' },
    ],
} as unknown as Board;

describe('what a center takes out', () => {
    it('students: status, phone and the claim code of the ones without an app', () => {
        const rows = studentsRows(board);
        expect(rows[0][0]).toBe('Họ tên');
        expect(rows[1]).toEqual(['An', 'Đang học', '', '', '2026-11-01', '2026-11-30', 2, 3, '']);
        expect(rows[2]).toEqual(['Bình', 'Chưa dùng app', '0912345678', 'abcd2345', '2026-11-02', '', 0, 0, 'hay quên']);
    });
    it('attendance: lessons oldest first, cancelled ones left out, counts at the end', () => {
        const att = {
            schedule: [],
            sessions: [
                { date: '2026-11-30', topic: null, cancelled: false, marks: { a: 'late', b: 'absent' } },
                { date: '2026-11-25', topic: null, cancelled: true, marks: {} },
                { date: '2026-11-23', topic: null, cancelled: false, marks: { a: 'present' } },
            ],
        } as never;
        const rows = attendanceRows(board, att);
        expect(rows[0]).toEqual(['Họ tên', '2026-11-23', '2026-11-30', 'Có mặt', 'Muộn', 'Vắng', 'Có phép']);
        expect(rows[1]).toEqual(['An', 'Có mặt', 'Muộn', 1, 1, 0, 0]);
        expect(rows[2]).toEqual(['Bình', '', 'Vắng', 0, 0, 1, 0]);
    });
    it('file names are plain ASCII', () => {
        expect(fileName('Lớp Đại học 1 (tối)', 'diem-danh', '2026-12-01')).toBe('Lop-Dai-hoc-1-toi-diem-danh-2026-12-01.xlsx');
        expect(fileName('???', 'hoc-vien', '2026-12-01')).toBe('lop-hoc-vien-2026-12-01.xlsx');
    });
});
