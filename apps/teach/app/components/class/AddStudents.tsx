'use client';

import { useState } from 'react';
import type { Board, NewStudent } from '@cortex/classroom';
import { Button, Card, CardTitle, CopyChip, ErrorNote, errorText, inputClass } from '../ui';
import { api } from '../../lib/supabase';
import { analytics } from '../../lib/analytics';
import { EVENTS } from '@cortex/events';

/** The names typed or pasted, one per line (a spreadsheet column pastes the same way). */
export function parseNames(text: string): string[] {
    return text
        .split(/\r?\n/)
        .map((l) => l.replace(/\s+/g, ' ').trim())
        .filter(Boolean);
}

/**
 * Students without an account: the center adds them by name, so attendance and parent
 * reports work from the first lesson. Each gets a code; entering it in Lexica later turns
 * the place into their account (nothing recorded is lost).
 */
export default function AddStudents({ board, onChanged }: { board: Board; onChanged: () => void }) {
    const [text, setText] = useState('');
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const [added, setAdded] = useState<NewStudent[]>([]);
    const names = parseNames(text);

    const add = async () => {
        setBusy(true);
        setError('');
        try {
            const res = await api.addStudents(board.class.id, names);
            setAdded(res.added);
            setText('');
            analytics.capture(EVENTS.studentsAdded, { count: res.added.length }, { track: 'teaching', classId: board.class.id });
            onChanged();
        } catch (e) {
            setError(errorText(e));
        } finally {
            setBusy(false);
        }
    };

    return (
        <Card>
            <CardTitle>Thêm học viên chưa có tài khoản</CardTitle>
            <p className="text-sm text-ink-2">Gõ hoặc dán tên, mỗi em một dòng. Em vào lớp ngay để bạn điểm danh và gửi báo cáo cho phụ huynh; chưa có số liệu học cho tới khi em dùng Lexica.</p>
            <form
                className="mt-4 space-y-3"
                onSubmit={(e) => {
                    e.preventDefault();
                    if (names.length > 0) void add();
                }}
            >
                <textarea
                    aria-label="Tên học viên, mỗi em một dòng"
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    rows={4}
                    placeholder={'Nguyễn Minh Anh\nTrần Gia Bảo'}
                    className={`${inputClass} h-auto py-3`}
                />
                <ErrorNote error={error} />
                <div className="flex flex-wrap items-center gap-3">
                    <Button type="submit" size="sm" disabled={busy || names.length === 0 || names.length > 100}>
                        {busy ? 'Đang thêm…' : names.length > 1 ? `Thêm ${names.length} em` : 'Thêm học viên'}
                    </Button>
                    {names.length > 100 && <span className="text-sm text-danger">Tối đa 100 em mỗi lần.</span>}
                </div>
            </form>
            {added.length > 0 && (
                <div data-testid="added-students" className="mt-5 border-t border-line pt-4">
                    <p className="text-sm font-medium text-ink">Đã thêm {added.length} em. Mã nhận hồ sơ của từng em:</p>
                    <ul className="mt-2 space-y-1.5">
                        {added.map((s) => (
                            <li key={s.id} className="flex flex-wrap items-center gap-3 text-sm">
                                <span className="min-w-0 flex-1 truncate text-ink">{s.name}</span>
                                <code className="font-mono tracking-widest text-ink">{s.claim_code}</code>
                            </li>
                        ))}
                    </ul>
                    <div className="mt-3 flex flex-wrap gap-2">
                        <CopyChip label="Chép cả danh sách mã" text={added.map((s) => `${s.name}: ${s.claim_code}`).join('\n')} />
                    </div>
                    <p className="mt-2 text-xs text-muted">Khi em dùng Lexica, em nhập mã ở mục Lớp học → “Tôi có mã nhận hồ sơ”. Mã xem lại được trên trang của từng em.</p>
                </div>
            )}
        </Card>
    );
}
