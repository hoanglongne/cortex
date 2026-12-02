'use client';

import { useMemo, useState } from 'react';
import { Download, Upload } from 'lucide-react';
import type { Board, NewStudent } from '@cortex/classroom';
import { Badge, Button, Drawer, ErrorNote, errorText, inputClass } from '../ui';
import { api } from '../../lib/supabase';
import { analytics } from '../../lib/analytics';
import { EVENTS } from '@cortex/events';
import { parseDelimited, parseStudentRows, STUDENT_TEMPLATE, type Cell, type ImportRow } from '../../lib/sheet';
import { saveSheets } from '../../lib/download';

const CHUNK = 100;

/** The sheet in a file: an .xlsx is read as cells; anything else as delimited text (csv, tsv, pasted). */
async function readFile(file: File): Promise<Cell[][]> {
    if (/\.xlsx$/i.test(file.name)) {
        const { readSheet } = await import('read-excel-file/browser');
        return (await readSheet(file)) as Cell[][];
    }
    return parseDelimited(await file.text());
}

/**
 * Bring in a student list a center already has: an Excel or csv file, or cells pasted from Excel.
 * Every row is checked on screen first and nothing is written until "Nhập"; rows with a problem are
 * left out and listed. Students get no account (they take their place later with a code).
 */
export default function ImportStudents({ board, onChanged }: { board: Board; onChanged: () => void }) {
    const [open, setOpen] = useState(false);
    const [sheet, setSheet] = useState<Cell[][] | null>(null);
    const [source, setSource] = useState('');
    const [pasted, setPasted] = useState('');
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const [done, setDone] = useState<NewStudent[] | null>(null);

    const parsed = useMemo(() => {
        const cells = sheet ?? (pasted.trim() ? parseDelimited(pasted) : null);
        return cells ? parseStudentRows(cells) : null;
    }, [sheet, pasted]);
    const good = parsed?.rows.filter((r) => r.errors.length === 0) ?? [];
    const bad = parsed?.rows.filter((r) => r.errors.length > 0) ?? [];

    const reset = () => {
        setSheet(null);
        setSource('');
        setPasted('');
        setError('');
        setDone(null);
    };

    const pick = async (file: File | undefined) => {
        if (!file) return;
        setError('');
        setPasted('');
        try {
            setSheet(await readFile(file));
            setSource(file.name);
        } catch {
            setSheet(null);
            setError('Không đọc được file này. Dùng file .xlsx hoặc .csv, hoặc dán các ô từ Excel vào khung bên dưới.');
        }
    };

    const run = async (rows: ImportRow[]) => {
        setBusy(true);
        setError('');
        const added: NewStudent[] = [];
        try {
            for (let i = 0; i < rows.length; i += CHUNK) {
                const part = rows.slice(i, i + CHUNK);
                const res = await api.addStudents(board.class.id, part.map((r) => r.name));
                added.push(...res.added);
                // The phones: the answer is in the order of the names
                for (let k = 0; k < part.length; k++) {
                    const phone = part[k].phone;
                    if (phone) await api.updateStudent(res.added[k].id, { phone });
                }
            }
            analytics.capture(EVENTS.studentsAdded, { count: added.length, via: 'import' }, { track: 'teaching', classId: board.class.id });
            setDone(added);
        } catch (e) {
            setError(`${errorText(e)}${added.length ? ` Đã nhập ${added.length} em trước đó; chúng vẫn nằm trong lớp.` : ''}`);
            if (added.length) setDone(added);
        } finally {
            setBusy(false);
            onChanged();
        }
    };

    return (
        <>
            <Button kind="secondary" size="sm" onClick={() => setOpen(true)}>
                <Upload className="h-4 w-4" /> Nhập từ Excel
            </Button>
            <Drawer
                open={open}
                title="Nhập danh sách học viên"
                onClose={() => {
                    setOpen(false);
                    reset();
                }}
            >
                {done ? (
                    <div data-testid="import-done" className="space-y-4">
                        <p className="text-ink">Đã nhập {done.length} em vào {board.class.name}.</p>
                        <p className="text-sm text-muted">Mỗi em có một mã nhận hồ sơ: em dùng mã khi vào Lexica. Tải danh sách mã để gửi cho em hoặc phụ huynh (xem lại được trên trang của từng em).</p>
                        <ErrorNote error={error} />
                        <div className="flex flex-wrap gap-2">
                            <Button size="sm" onClick={() => void saveSheets('danh-sach-ma.xlsx', [{ sheet: 'Mã nhận hồ sơ', data: [['Họ tên', 'Mã nhận hồ sơ'], ...done.map((s): Cell[] => [s.name, s.claim_code])] }])}>
                                <Download className="h-4 w-4" /> Tải danh sách mã
                            </Button>
                            <Button kind="secondary" size="sm" onClick={reset}>
                                Nhập thêm
                            </Button>
                        </div>
                    </div>
                ) : (
                    <div className="space-y-5">
                        <p className="text-sm text-ink-2">
                            Cột đầu là họ tên, cột thứ hai là số điện thoại phụ huynh (không bắt buộc). Hàng đầu có thể là tiêu đề. Bảng được kiểm từng dòng trước khi nhập, chưa ghi gì cho tới khi bạn bấm Nhập.
                        </p>
                        <div className="flex flex-wrap items-center gap-2">
                            <label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-[10px] border border-line-strong bg-surface px-4 text-[15px] font-medium text-ink hover:bg-surface-2">
                                <Upload className="h-4 w-4" /> Chọn file .xlsx hoặc .csv
                                <input type="file" accept=".xlsx,.csv,.tsv,.txt" className="sr-only" aria-label="Chọn file danh sách" onChange={(e) => void pick(e.target.files?.[0])} />
                            </label>
                            <Button kind="ghost" size="sm" onClick={() => void saveSheets('mau-danh-sach-hoc-vien.xlsx', [{ sheet: 'Học viên', data: STUDENT_TEMPLATE }])}>
                                <Download className="h-4 w-4" /> Tải file mẫu
                            </Button>
                        </div>
                        {source && <p className="text-sm text-muted">Đang xem: {source}</p>}
                        <label className="block text-sm font-medium text-ink-2">
                            hoặc dán các ô từ Excel vào đây
                            <textarea
                                value={pasted}
                                onChange={(e) => {
                                    setSheet(null);
                                    setSource('');
                                    setPasted(e.target.value);
                                }}
                                rows={4}
                                className={`${inputClass} mt-1 h-auto py-3 font-normal`}
                                placeholder={'Nguyễn Minh Anh\t0912345678\nTrần Gia Bảo'}
                            />
                        </label>
                        <ErrorNote error={error} />
                        {parsed && parsed.rows.length === 0 && <p className="text-sm text-muted">Không thấy dòng nào có tên.</p>}
                        {parsed && parsed.rows.length > 0 && (
                            <div data-testid="import-preview" className="space-y-3">
                                <p className="flex flex-wrap items-center gap-2 text-sm">
                                    <Badge tone="accent">{good.length} em hợp lệ</Badge>
                                    {bad.length > 0 && <Badge tone="warm">{bad.length} dòng có lỗi, sẽ bỏ qua</Badge>}
                                </p>
                                <ul className="max-h-72 divide-y divide-line overflow-y-auto rounded-xl border border-line text-sm">
                                    {parsed.rows.map((r) => (
                                        <li key={r.line} className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5 px-3 py-2">
                                            <span className="w-14 shrink-0 whitespace-nowrap text-xs text-muted">Dòng {r.line}</span>
                                            <span className="min-w-0 flex-1 truncate text-ink">{r.name || '(không có tên)'}</span>
                                            <span className="font-mono text-xs text-muted">{r.phone ?? ''}</span>
                                            {r.errors.length > 0 && <span className="w-full text-xs text-danger sm:w-auto">{r.errors.join('; ')}</span>}
                                        </li>
                                    ))}
                                </ul>
                                <Button disabled={busy || good.length === 0} onClick={() => void run(good)}>
                                    {busy ? 'Đang nhập…' : `Nhập ${good.length} em`}
                                </Button>
                            </div>
                        )}
                    </div>
                )}
            </Drawer>
        </>
    );
}
