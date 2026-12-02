import type { Cell } from './sheet';

/** Saves sheets as an .xlsx (bold header row, readable widths). Loads the writer only when used. */
export async function saveSheets(file: string, sheets: { sheet: string; data: Cell[][] }[]): Promise<void> {
    const { default: writeExcelFile } = await import('write-excel-file/browser');
    const out = sheets.map(({ sheet, data }) => ({
        sheet,
        data: data.map((row, i) => row.map((c) => (i === 0 ? { value: c === null || c === undefined ? '' : String(c), fontWeight: 'bold' as const } : c === undefined || c === '' ? null : c))),
        columns: (data[0] ?? []).map((_, col) => ({ width: Math.min(40, Math.max(10, ...data.slice(0, 50).map((r) => String(r[col] ?? '').length + 2))) })),
    }));
    await writeExcelFile(out as never).toFile(file);
}
