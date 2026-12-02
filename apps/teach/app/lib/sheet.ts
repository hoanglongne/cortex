/**
 * Spreadsheets for Teach (issue #177): reading a student list a center already has (an .xlsx or
 * .csv file, or cells pasted from Excel) with every row checked, and the rows of what a center
 * takes out (students, attendance). Pure: the file reading and saving are in the components.
 */
import { MARK_LABEL, type ClassAttendance, type Board, type Mark } from '@cortex/classroom';

export type Cell = string | number | boolean | Date | null | undefined;

export interface ImportRow {
    /** 1-based, as in the sheet (the header counts). */
    line: number;
    name: string;
    phone: string | null;
    /** What is wrong; a row with errors is not imported. */
    errors: string[];
}

const NAME_HEAD = /^(h[oọ] ?(v[aà] )?t[eê]n|t[eê]n( h[oọ]c (vi[eê]n|sinh))?|h[oọ]c (vi[eê]n|sinh)|name|student)$/i;
const PHONE_HEAD = /^(s[oố] ?(đi[eệ]n tho[aạ]i|đt|dt)|sđt|sdt|đi[eệ]n tho[aạ]i|phone|ph[uụ] huynh|zalo)/i;

const strip = (s: string) => s.normalize('NFC').trim().toLowerCase();

/** Splits pasted text or a .csv into rows: tab, semicolon or comma between cells, "quoted, cells" kept whole. */
export function parseDelimited(text: string): string[][] {
    const rows: string[][] = [];
    const lines = text.replace(/^﻿/, '').split(/\r?\n/);
    const delim = lines.some((l) => l.includes('\t')) ? '\t' : lines.some((l) => l.includes(';')) ? ';' : ',';
    for (const line of lines) {
        if (line.trim() === '') {
            rows.push([]);
            continue;
        }
        const cells: string[] = [];
        let cur = '';
        let quoted = false;
        for (let i = 0; i < line.length; i++) {
            const ch = line[i];
            if (quoted) {
                if (ch === '"' && line[i + 1] === '"') {
                    cur += '"';
                    i++;
                } else if (ch === '"') quoted = false;
                else cur += ch;
            } else if (ch === '"') quoted = true;
            else if (ch === delim) {
                cells.push(cur);
                cur = '';
            } else cur += ch;
        }
        cells.push(cur);
        rows.push(cells);
    }
    return rows;
}

/** A phone as typed or as Excel stored it: digits only; a number lost its leading 0 (9 digits: put it back). */
export function cleanPhone(cell: Cell): { phone: string | null; error?: string } {
    if (cell === null || cell === undefined || cell === '') return { phone: null };
    let digits = String(cell).replace(/[\s.\-()]/g, '');
    if (digits.startsWith('+84')) digits = '0' + digits.slice(3);
    else if (digits.startsWith('84') && digits.length === 11) digits = '0' + digits.slice(2);
    if (!/^\d+$/.test(digits)) return { phone: null, error: 'Số điện thoại chỉ gồm chữ số' };
    if (typeof cell === 'number' && digits.length === 9) digits = '0' + digits;
    if (digits.length < 8 || digits.length > 15) return { phone: null, error: 'Số điện thoại phải có 8 đến 15 chữ số' };
    return { phone: digits };
}

/**
 * Student rows from a sheet. With a header row (a column called "Họ tên" or "Tên", and optionally
 * "Số điện thoại") the columns are found by name; without one, the first column is the name and
 * the second the phone. Empty rows are skipped; every other row is checked.
 */
export function parseStudentRows(sheet: readonly (readonly Cell[])[]): { rows: ImportRow[]; hasHeader: boolean } {
    const first = (sheet[0] ?? []).map((c) => strip(String(c ?? '')));
    const nameAt = first.findIndex((c) => NAME_HEAD.test(c));
    const hasHeader = nameAt >= 0;
    const phoneAt = hasHeader ? first.findIndex((c) => PHONE_HEAD.test(c)) : 1;
    const nameCol = hasHeader ? nameAt : 0;
    const out: ImportRow[] = [];
    const seen = new Map<string, number>();
    sheet.forEach((r, i) => {
        if (hasHeader && i === 0) return;
        const name = String(r[nameCol] ?? '').replace(/\s+/g, ' ').trim();
        const phoneCell = phoneAt >= 0 ? r[phoneAt] : null;
        if (name === '' && (phoneCell === null || phoneCell === undefined || String(phoneCell).trim() === '') && r.every((c) => c === null || c === undefined || String(c).trim() === '')) return;
        const errors: string[] = [];
        if (name === '') errors.push('Thiếu tên');
        else if (name.length > 40) errors.push('Tên dài quá 40 ký tự');
        const { phone, error } = cleanPhone(phoneCell as Cell);
        if (error) errors.push(error);
        const key = name.toLowerCase();
        if (name !== '' && seen.has(key)) errors.push(`Trùng tên với dòng ${seen.get(key)}`);
        else if (name !== '') seen.set(key, i + 1);
        out.push({ line: i + 1, name, phone, errors });
    });
    return { rows: out, hasHeader };
}

/** The sheet people fill in: header and two examples. */
export const STUDENT_TEMPLATE: Cell[][] = [
    ['Họ tên', 'Số điện thoại phụ huynh'],
    ['Nguyễn Minh Anh', '0912345678'],
    ['Trần Gia Bảo', ''],
];

// ─── What a center takes out ───────────────────────────────────────────────

const day = (iso: string | null) => (iso ? iso.slice(0, 10) : '');

/** One row per student: who, how they are doing, how to reach the family. */
export function studentsRows(board: Board, now = Date.now()): Cell[][] {
    const head: Cell[] = ['Họ tên', 'Trạng thái', 'Số điện thoại phụ huynh', 'Mã nhận hồ sơ', 'Vào lớp', 'Học lần cuối', 'Số ngày học (30 ngày)', 'Chuỗi ngày', 'Ghi chú'];
    const rows = board.students.map((s): Cell[] => {
        const status = s.managed ? 'Chưa dùng app' : s.inactive_days === null ? 'Chưa học' : s.inactive_days > 3 ? 'Cần nhắc' : 'Đang học';
        return [s.name, status, s.phone ?? '', s.managed ? (s.claim_code ?? '') : '', day(s.joined_at), day(s.last_active), s.days.length, s.streak, s.note ?? ''];
    });
    void now;
    return [head, ...rows];
}

/** Students down, lessons across (oldest first): a mark per cell, and the count at the end. */
export function attendanceRows(board: Board, att: ClassAttendance | undefined): Cell[][] {
    const sessions = (att?.sessions ?? []).filter((s) => !s.cancelled).slice().sort((a, b) => a.date.localeCompare(b.date));
    const head: Cell[] = ['Họ tên', ...sessions.map((s) => s.date), 'Có mặt', 'Muộn', 'Vắng', 'Có phép'];
    const rows = board.students.map((st): Cell[] => {
        const marks: (Mark | undefined)[] = sessions.map((s) => s.marks[st.user_id]);
        const count = (m: Mark) => marks.filter((x) => x === m).length;
        return [st.name, ...marks.map((m) => (m ? MARK_LABEL[m] : '')), count('present'), count('late'), count('absent'), count('excused')];
    });
    return [head, ...rows];
}

/** A file name that is safe on every system: "Lop-1-diem-danh-2026-12-01.xlsx". */
export function fileName(className: string, what: string, today: string): string {
    const slug = className
        .normalize('NFD')
        .replace(/[̀-ͯ]/g, '')
        .replace(/đ/g, 'd')
        .replace(/Đ/g, 'D')
        .replace(/[^a-zA-Z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
    return `${slug || 'lop'}-${what}-${today}.xlsx`;
}
