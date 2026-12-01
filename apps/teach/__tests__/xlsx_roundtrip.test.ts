import { describe, expect, it } from 'vitest';
import writeExcelFile from 'write-excel-file/node';
import { readSheet } from 'read-excel-file/node';
import { parseStudentRows, STUDENT_TEMPLATE } from '../app/lib/sheet';

// The libraries behave as app/lib/download.ts and ImportStudents.tsx assume (Node versions of the same code)
describe('xlsx round trip', () => {
    it('writes the template and reads it back as student rows', async () => {
        const data = STUDENT_TEMPLATE.map((row, i) => row.map((c) => (i === 0 ? { value: String(c), fontWeight: 'bold' as const } : c === '' ? null : c)));
        const buffer = await writeExcelFile([{ sheet: 'Học viên', data, columns: [{ width: 24 }, { width: 24 }] }] as never).toBuffer();
        const sheet = (await readSheet(buffer)) as (string | number | null)[][];
        const { rows, hasHeader } = parseStudentRows(sheet);
        expect(hasHeader).toBe(true);
        expect(rows.map((r) => [r.name, r.phone, r.errors.length])).toEqual([['Nguyễn Minh Anh', '0912345678', 0], ['Trần Gia Bảo', null, 0]]);
    });
    it('a phone Excel stored as a number still comes out with its 0', async () => {
        const buffer = await writeExcelFile([{ sheet: 'S', data: [['Họ tên', 'SĐT'], ['An', 912345678]] }] as never).toBuffer();
        const { rows } = parseStudentRows((await readSheet(buffer)) as never);
        expect(rows[0].phone).toBe('0912345678');
    });
});
