'use client';

import { useState } from 'react';
import { Lightbulb } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useMnemonics } from '../hooks/useMnemonics';
import { MNEMONIC_MAX, cleanMnemonic, mnemonicAdd, mnemonicProblem, mnemonicReady, mnemonicReport, mnemonicVote, pickMnemonic } from '../lib/mnemonic';
import { capture } from '../lib/productAnalytics';

/**
 * Memory tricks other learners wrote for this word (issue #282), under the
 * answer: the most helpful one, a "Giúp mình" button, and a way to add mine.
 * Signed-out learners and offline sessions see nothing.
 */
export default function MnemonicNote({ cardId }: { cardId: string }) {
    const { user } = useAuth();
    const { list, reload } = useMnemonics(cardId, Boolean(user));
    const [voted, setVoted] = useState<Record<string, boolean>>({});
    const [reported, setReported] = useState<Record<string, boolean>>({});
    const [writing, setWriting] = useState(false);
    const [text, setText] = useState('');
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    if (!user || list === null) return null;

    const top = pickMnemonic(list);
    const hasMine = list.some((m) => m.mine);
    const isVoted = top ? (voted[top.id] ?? top.voted) : false;
    // the count the server gave, adjusted for my own tap that it has not reported back yet
    const count = top ? top.helpful + (isVoted ? 1 : 0) - (top.voted ? 1 : 0) : 0;

    const vote = (id: string, on: boolean) => {
        setVoted((v) => ({ ...v, [id]: on }));
        capture('mnemonic_helpful', { on });
        void mnemonicVote(id, on).catch(() => setVoted((v) => ({ ...v, [id]: !on })));
    };
    const save = async () => {
        setBusy(true);
        setError('');
        try {
            await mnemonicAdd(cardId, cleanMnemonic(text));
            capture('mnemonic_added', { length: cleanMnemonic(text).length });
            setWriting(false);
            setText('');
            reload();
        } catch (e) {
            setError(e instanceof Error ? e.message : String(e));
        } finally {
            setBusy(false);
        }
    };

    const problem = mnemonicProblem(text);
    return (
        <div data-testid="mnemonic-note" className="mb-2 text-xs">
            {top && !reported[top.id] && (
                <div className="rounded-lg bg-surface-2 p-2.5">
                    <p className="flex items-start gap-1.5 text-ink-2">
                        <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0 text-warning" />
                        <span>
                            <b className="text-ink">{top.mine ? 'Mẹo của bạn' : 'Mẹo từ người học'}:</b> {top.body}
                        </span>
                    </p>
                    {!top.mine && (
                        <span className="mt-1.5 flex items-center gap-2">
                            <button onClick={() => vote(top.id, !isVoted)} aria-pressed={isVoted} className={`h-7 rounded-md border px-2.5 ${isVoted ? 'border-accent text-accent' : 'border-line text-ink-2'}`}>
                                Giúp mình{count > 0 ? ` · ${count}` : ''}
                            </button>
                            <button
                                onClick={() => {
                                    setReported((r) => ({ ...r, [top.id]: true }));
                                    capture('mnemonic_reported');
                                    void mnemonicReport(top.id).catch(() => undefined);
                                }}
                                className="h-7 px-1.5 text-subtle hover:text-danger"
                            >
                                Báo cáo
                            </button>
                        </span>
                    )}
                </div>
            )}
            {!writing && !hasMine && (
                <button onClick={() => setWriting(true)} className="mt-1 h-7 text-accent">
                    Thêm mẹo của bạn
                </button>
            )}
            {writing && (
                <div className="mt-1.5 rounded-lg bg-surface-2 p-2.5">
                    <label className="block">
                        <span className="sr-only">Mẹo nhớ của bạn</span>
                        <input
                            value={text}
                            onChange={(e) => setText(e.target.value.slice(0, MNEMONIC_MAX))}
                            maxLength={MNEMONIC_MAX}
                            placeholder="Ví dụ: abundant ~ “a bun dance”: nhiều bánh nhảy múa"
                            className="lx-soft h-9 w-full rounded-lg bg-surface px-3 text-sm text-ink"
                        />
                    </label>
                    <div className="mt-1.5 flex gap-2">
                        <button onClick={() => void save()} disabled={!mnemonicReady(text) || busy} className="h-8 flex-1 rounded-lg bg-accent text-sm font-bold text-on-accent disabled:opacity-40">
                            Lưu mẹo
                        </button>
                        <button onClick={() => setWriting(false)} className="h-8 rounded-lg border border-line px-3 text-ink-2">
                            Thôi
                        </button>
                    </div>
                    {(problem || error) && <p className="mt-1 text-danger">{problem || error}</p>}
                </div>
            )}
        </div>
    );
}
