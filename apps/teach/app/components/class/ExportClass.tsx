'use client';

import { useState } from 'react';
import { Download } from 'lucide-react';
import { addDays, type AttendanceByClass, type Board } from '@cortex/classroom';
import { Button, ErrorNote, errorText } from '../ui';
import { api } from '../../lib/supabase';
import { localDay } from '../../lib/forecasts';
import { attendanceRows, fileName, studentsRows } from '../../lib/sheet';
import { saveSheets } from '../../lib/download';

/** The class as a spreadsheet: students (status, phone) and attendance of the last 6 months. */
export default function ExportClass({ board }: { board: Board }) {
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const go = async () => {
        setBusy(true);
        setError('');
        try {
            const today = localDay(Date.now());
            const att = await api.attendance([board.class.id], addDays(today, -183), today).catch((): AttendanceByClass => ({}));
            await saveSheets(fileName(board.class.name, 'hoc-vien', today), [
                { sheet: 'Học viên', data: studentsRows(board) },
                { sheet: 'Điểm danh', data: attendanceRows(board, att[board.class.id]) },
            ]);
        } catch (e) {
            setError(errorText(e));
        } finally {
            setBusy(false);
        }
    };
    return (
        <>
            <Button kind="secondary" size="sm" disabled={busy} onClick={() => void go()}>
                <Download className="h-4 w-4" /> {busy ? 'Đang tạo file…' : 'Xuất Excel'}
            </Button>
            {error && <span className="text-sm text-danger">{error}</span>}
        </>
    );
}
