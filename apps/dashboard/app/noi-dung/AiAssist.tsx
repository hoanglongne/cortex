'use client';

import { useState } from 'react';
import { Check, ClipboardCopy, Plus, Trash2, Wand2 } from 'lucide-react';
import { Button, ErrorLine, inputCls } from '../components/ui';
import { buildBrief, extractScript, newRevisionId, type Revision } from '../lib/ai-brief';
import { parseScript, scriptLength, recordPieces } from '../lib/script';
import { lintScript, type Issue } from '../lib/script-lint';

const textarea = 'w-full rounded-xl border-2 border-ink bg-surface px-3 py-2 text-sm';

/**
 * Hand the script to an AI: your request, the change requests, one button that copies everything
 * the AI needs, and a box to paste its answer. Nothing is sent anywhere by this page.
 */
export function AiAssist({
    title,
    hook,
    script,
    brief,
    revisions,
    issues,
    onBrief,
    onRevisions,
    onUseScript,
}: {
    title: string;
    hook: string;
    script: string;
    brief: string;
    revisions: Revision[];
    issues: Issue[];
    onBrief: (v: string) => void;
    onRevisions: (v: Revision[]) => void;
    onUseScript: (script: string) => void;
}) {
    const [note, setNote] = useState('');
    const [error, setError] = useState('');
    const [draft, setDraft] = useState('');
    const [answer, setAnswer] = useState('');
    const [checked, setChecked] = useState<{ script: string; issues: Issue[]; scenes: number; seconds: number; pieces: number } | null>(null);
    const [markDone, setMarkDone] = useState(true);
    const open = revisions.filter(r => !r.done).length;

    const copy = async () => {
        setError('');
        setNote('');
        try {
            const res = await fetch('/video-authoring.md');
            if (!res.ok) throw new Error('Không tải được hướng dẫn cho AI.');
            const text = buildBrief({ guide: await res.text(), title, hook, brief, script, issues, revisions });
            await navigator.clipboard.writeText(text);
            setNote(`Đã chép ${text.length.toLocaleString('vi-VN')} ký tự. Dán vào AI bạn dùng (Claude, ChatGPT…).`);
        } catch (e) {
            setError(e instanceof Error ? e.message : String(e));
        }
    };

    const addRevision = () => {
        const text = draft.trim();
        if (!text) return;
        onRevisions([...revisions, { id: newRevisionId(), text: text.slice(0, 500), done: false }]);
        setDraft('');
    };

    const check = () => {
        const s = extractScript(answer);
        const scenes = parseScript(s);
        setChecked({ script: s, issues: lintScript(scenes, title), scenes: scenes.length, seconds: scriptLength(scenes), pieces: recordPieces(scenes).length });
    };

    const use = () => {
        if (!checked) return;
        if (script.trim() && script.trim() !== checked.script && !confirm('Thay kịch bản hiện tại bằng bản này? Bản cũ sẽ mất nếu bạn chưa lưu ở đâu khác.')) return;
        onUseScript(checked.script);
        if (markDone) onRevisions(revisions.map(r => ({ ...r, done: true })));
        setChecked(null);
        setAnswer('');
        setNote('Đã đưa kịch bản vào ô Kịch bản. Xem trước, rồi bấm Lưu.');
    };

    const errors = checked?.issues.filter(i => i.level === 'loi').length ?? 0;

    return (
        <div className="space-y-3 text-sm">
            <p className="text-xs text-ink-2">
                Bạn đưa yêu cầu, AI viết kịch bản, bạn xem trước và nêu chỗ cần sửa. Trang này <b>không gửi gì ra ngoài</b>: bạn chép brief sang AI rồi dán câu trả lời về.
            </p>

            <label className="block text-xs font-bold">
                1. Yêu cầu gốc (chủ đề, người xem, ý chính, độ dài…)
                <textarea
                    value={brief}
                    onChange={e => onBrief(e.target.value)}
                    rows={3}
                    maxLength={4000}
                    className={`${textarea} mt-1 font-normal`}
                    placeholder="Ví dụ: Video 40 giây cho người đi làm: cách nhắn sếp khi kẹt xe, ngắn gọn mà lịch sự."
                />
            </label>

            <div className="space-y-1.5">
                <div className="text-xs font-bold">2. Chép brief sang AI</div>
                <Button size="sm" variant="primary" onClick={() => void copy()}>
                    <ClipboardCopy className="w-4 h-4" /> Chép brief cho AI
                </Button>
                <p className="text-xs text-ink-2">
                    Brief gồm hướng dẫn viết kịch bản, yêu cầu gốc, kịch bản hiện tại, lỗi kiểm tra và {open ? `${open} yêu cầu chỉnh sửa chưa xong` : 'các yêu cầu chỉnh sửa (hiện chưa có)'}.
                </p>
            </div>

            <div className="space-y-1.5">
                <div className="text-xs font-bold">3. Dán câu trả lời của AI</div>
                <textarea
                    value={answer}
                    onChange={e => {
                        setAnswer(e.target.value);
                        setChecked(null);
                    }}
                    rows={5}
                    className={`${textarea} font-mono text-[12px]`}
                    placeholder="Dán nguyên câu trả lời của AI (không cần cắt riêng phần kịch bản)."
                />
                <Button size="sm" onClick={check} disabled={!answer.trim()}>
                    <Wand2 className="w-4 h-4" /> Kiểm tra
                </Button>
                {checked && (
                    <div className="rounded-xl border-2 border-ink bg-bg p-2.5 text-xs space-y-1.5">
                        <div className="font-bold">
                            {checked.scenes} cảnh · ~{checked.seconds} giây · {checked.pieces} đoạn tiếng Việt cần thu
                        </div>
                        {checked.scenes === 0 && <div className="text-danger font-bold">Không thấy cảnh nào (cần các khối bắt đầu bằng [0-3s]).</div>}
                        {checked.issues.map((x, i) => (
                            <div key={i}>
                                <b>{x.level === 'loi' ? 'Lỗi' : 'Lưu ý'}</b> · cảnh {x.scene} ({x.at}s): {x.text}
                            </div>
                        ))}
                        {checked.scenes > 0 && checked.issues.length === 0 && (
                            <div className="inline-flex items-center gap-1 font-bold">
                                <Check className="w-3.5 h-3.5" /> Không thấy vấn đề.
                            </div>
                        )}
                        <div className="flex flex-wrap items-center gap-3 pt-1">
                            <Button size="sm" variant="primary" onClick={use} disabled={checked.scenes === 0 || errors > 0}>
                                Dùng kịch bản này
                            </Button>
                            {open > 0 && (
                                <label className="inline-flex items-center gap-1.5 font-bold">
                                    <input type="checkbox" checked={markDone} onChange={e => setMarkDone(e.target.checked)} className="accent-ink w-4 h-4" /> Đánh dấu {open} yêu cầu chỉnh sửa là đã
                                    xong
                                </label>
                            )}
                            {errors > 0 && <span className="text-danger font-bold">Sửa lỗi trước (nhờ AI sửa, rồi dán lại).</span>}
                        </div>
                    </div>
                )}
            </div>

            <div className="space-y-1.5">
                <div className="text-xs font-bold">4. Yêu cầu chỉnh sửa sau khi xem trước</div>
                <ul className="space-y-1">
                    {revisions.map(r => (
                        <li key={r.id} className="flex items-start gap-2 text-xs">
                            <input
                                type="checkbox"
                                checked={r.done}
                                onChange={e => onRevisions(revisions.map(x => (x.id === r.id ? { ...x, done: e.target.checked } : x)))}
                                className="accent-ink w-4 h-4 mt-0.5"
                                aria-label="Đã xong"
                            />
                            <span className={`flex-1 ${r.done ? 'line-through text-muted' : ''}`}>{r.text}</span>
                            <button type="button" onClick={() => onRevisions(revisions.filter(x => x.id !== r.id))} className="text-muted hover:text-danger" aria-label="Xoá">
                                <Trash2 className="w-3.5 h-3.5" />
                            </button>
                        </li>
                    ))}
                </ul>
                <form
                    className="flex gap-2"
                    onSubmit={e => {
                        e.preventDefault();
                        addRevision();
                    }}
                >
                    <input value={draft} onChange={e => setDraft(e.target.value)} maxLength={500} placeholder="Ví dụ: cảnh 3 nhàm quá, đổi sang ví dụ khác" className={`${inputCls} h-9 text-sm`} />
                    <Button size="sm" type="submit">
                        <Plus className="w-4 h-4" /> Thêm
                    </Button>
                </form>
                <p className="text-xs text-ink-2">Chép brief lại để AI sửa theo các yêu cầu chưa xong. Nhịp, màu, phụ đề, giọng thì chỉnh ở bảng “Tuỳ chỉnh dựng”, không cần nhờ AI.</p>
            </div>

            {note && <p className="text-xs font-bold">{note}</p>}
            <ErrorLine text={error} />
        </div>
    );
}
