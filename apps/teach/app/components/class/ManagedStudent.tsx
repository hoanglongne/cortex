'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import type { Board, BoardStudent } from '@cortex/classroom';
import { Button, Card, CardTitle, CopyChip, ErrorNote, errorText, inputClass } from '../ui';
import { api } from '../../lib/supabase';
import { confirmAction } from '../Confirm';

/**
 * The page of a student the center made (no account yet): the code they enter in Lexica to
 * take over their place, their name and phone, and deleting them (with attendance and reports).
 */
export default function ManagedStudent({ board, student, onChanged }: { board: Board; student: BoardStudent; onChanged: () => void }) {
    const router = useRouter();
    const [name, setName] = useState(student.name);
    const [phone, setPhone] = useState(student.phone ?? '');
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const [saved, setSaved] = useState(false);

    const run = async (f: () => Promise<unknown>) => {
        setBusy(true);
        setError('');
        setSaved(false);
        try {
            await f();
            return true;
        } catch (e) {
            setError(errorText(e));
            return false;
        } finally {
            setBusy(false);
        }
    };

    return (
        <Card>
            <CardTitle>Em chưa có tài khoản</CardTitle>
            <p className="text-[15px] text-ink-2">Bạn điểm danh và gửi báo cáo cho phụ huynh bình thường. Số liệu học xuất hiện khi em dùng Lexica.</p>
            <div className="mt-4 space-y-2">
                <p className="text-sm font-medium text-ink-2">Mã nhận hồ sơ</p>
                <div className="flex flex-wrap items-center gap-3">
                    <code className="rounded-lg bg-surface-2 px-3 py-2 font-mono text-lg tracking-[0.2em] text-ink">{student.claim_code}</code>
                    {student.claim_code && <CopyChip text={student.claim_code} label="Chép mã" />}
                    <Button
                        kind="ghost"
                        size="sm"
                        disabled={busy}
                        onClick={async () => {
                            if (!(await confirmAction({ title: 'Tạo mã mới?', body: 'Mã cũ sẽ không dùng được nữa.', action: 'Tạo mã mới' }))) return;
                            if (await run(() => api.newStudentCode(student.user_id))) onChanged();
                        }}
                    >
                        Mã mới
                    </Button>
                </div>
                <p className="text-sm text-muted">Em đăng nhập Lexica, vào Lớp học, chọn “Tôi có mã nhận hồ sơ” và nhập mã. Điểm danh và báo cáo đã ghi vẫn được giữ.</p>
            </div>
            <form
                className="mt-6 space-y-3 border-t border-line pt-5"
                onSubmit={(e) => {
                    e.preventDefault();
                    void run(() => api.updateStudent(student.user_id, { name: name.trim(), phone: phone.trim() === '' ? null : phone.trim() })).then((ok) => {
                        if (ok) {
                            setSaved(true);
                            onChanged();
                        }
                    });
                }}
            >
                <label className="block text-sm font-medium text-ink-2">
                    Tên
                    <input className={`${inputClass} mt-1`} value={name} onChange={(e) => setName(e.target.value)} maxLength={40} />
                </label>
                <label className="block text-sm font-medium text-ink-2">
                    Số điện thoại phụ huynh (không bắt buộc)
                    <input className={`${inputClass} mt-1`} value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" maxLength={15} />
                </label>
                <ErrorNote error={error} />
                <div className="flex items-center gap-3">
                    <Button type="submit" size="sm" disabled={busy || name.trim() === ''}>
                        Lưu
                    </Button>
                    {saved && <span className="text-sm text-muted">Đã lưu.</span>}
                </div>
            </form>
            <div className="mt-6 border-t border-line pt-5">
                <Button
                    kind="danger"
                    size="sm"
                    disabled={busy}
                    onClick={async () => {
                        if (
                            !(await confirmAction({
                                title: `Xoá ${student.name}?`,
                                body: 'Điểm danh, link phụ huynh và báo cáo tuần của em cũng bị xoá. Không khôi phục được.',
                                action: 'Xoá học viên',
                                danger: true,
                            }))
                        )
                            return;
                        if (await run(() => api.deleteStudent(student.user_id))) router.push(`/classes/${board.class.id}?tab=students`);
                    }}
                >
                    Xoá học viên này
                </Button>
            </div>
        </Card>
    );
}
