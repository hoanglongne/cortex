'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Check, Lightbulb, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLexicaStore } from '../store/lexicaStore';
import { usePartners } from '../hooks/usePartners';
import { resetExplainBox } from '../hooks/useExplainBox';
import { getCard } from '../lib/content/repository';
import { hardWords } from '../lib/engagement/hard';
import { localDate } from '../lib/engagement/ghost';
import { capture } from '../lib/productAnalytics';
import { EXPLAIN_MAX, PROMPT_MAX, buddyHardGet, cleanExplain, explainCandidates, explainInbox, explainProblem, explainRate, explainReady, explainReport, explainSend, readSkipped, skipToday, type ExplainBox } from '../lib/explain';
import { useKnownWords } from './DuelsSection';

const wordOf = (id: string) => getCard(id)?.word ?? id;

interface Prompt {
    partnerId: string;
    name: string;
    card: string;
}

/**
 * "Giải thích cho bạn" (issue #281): words my buddies keep missing that I know
 * well, with a box to write one sentence; and the explanations I received, to
 * mark as helpful or report. Hidden when there is nothing to show.
 */
export default function ExplainSection({ reloadKey }: { reloadKey: number }) {
    const { user } = useAuth();
    const partners = usePartners(user?.id);
    const known = useKnownWords();
    const cardProgress = useLexicaStore((s) => s.cardProgress);
    const [prompts, setPrompts] = useState<Prompt[]>([]);
    const [box, setBox] = useState<ExplainBox | null>(null);
    const [today] = useState(() => localDate());
    const myHard = useMemo(() => new Set(hardWords(cardProgress).map((p) => p.cardId)), [cardProgress]);

    // Who to invite: for each partner, a word they keep missing that I know
    useEffect(() => {
        if (!partners || partners.length === 0) return;
        let live = true;
        const skipped = readSkipped();
        Promise.allSettled(partners.map((p) => buddyHardGet(p.id))).then((rs) => {
            if (!live) return;
            const list: Prompt[] = [];
            rs.forEach((r, i) => {
                if (r.status !== 'fulfilled') return;
                for (const card of explainCandidates(r.value, known, myHard, skipped, today, 1)) list.push({ partnerId: partners[i].id, name: partners[i].name, card });
            });
            setPrompts(list.slice(0, PROMPT_MAX));
            if (list.length > 0) capture('buddy_explain_prompted', { n: Math.min(list.length, PROMPT_MAX) });
        });
        return () => {
            live = false;
        };
        // Once per visit: later changes in what I know should not shuffle the prompt under my cursor.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [partners, reloadKey]);

    const loadBox = useCallback(() => explainInbox().then(setBox, () => setBox({ received: [], sent: [] })), []);
    useEffect(() => {
        const t = setTimeout(() => void loadBox(), 0);
        return () => clearTimeout(t);
    }, [loadBox, reloadKey]);

    const rows = box?.received ?? [];
    if (prompts.length === 0 && rows.length === 0) return null;
    return (
        <section data-testid="explain-section" className="lx-soft rounded-[18px] bg-surface p-4">
            <h2 className="flex items-center gap-2 font-semibold text-ink">
                <Lightbulb className="h-4 w-4 text-accent" /> Giải thích từ
            </h2>
            {prompts.map((p) => (
                <PromptBox
                    key={p.partnerId + p.card}
                    prompt={p}
                    onDone={() => {
                        setPrompts((l) => l.filter((x) => x !== p));
                        void loadBox();
                    }}
                    today={today}
                />
            ))}
            {rows.length > 0 && (
                <ul className="mt-3 divide-y divide-line">
                    {rows.map((r) => (
                        <li key={r.id} className="py-2.5 text-sm">
                            <p className="text-xs text-muted">
                                {r.from_name ?? 'Bạn học'} giải thích từ <b lang="en" className="text-ink">{wordOf(r.card_id)}</b>
                            </p>
                            <p className="mt-0.5 text-ink">{r.body}</p>
                            <div className="mt-1.5 flex gap-2 text-xs">
                                {r.helpful === null ? (
                                    <>
                                        <button
                                            onClick={() => void explainRate(r.id, true).then(() => { capture('buddy_explain_helpful', { helpful: true }); resetExplainBox(); return loadBox(); })}
                                            className="h-8 rounded-lg border border-line px-3 text-ink-2"
                                        >
                                            Dễ hiểu
                                        </button>
                                        <button
                                            onClick={() => void explainRate(r.id, false).then(() => { capture('buddy_explain_helpful', { helpful: false }); resetExplainBox(); return loadBox(); })}
                                            className="h-8 rounded-lg border border-line px-3 text-ink-2"
                                        >
                                            Chưa rõ
                                        </button>
                                    </>
                                ) : (
                                    <span className="flex h-8 items-center gap-1 text-muted">
                                        <Check className="h-3.5 w-3.5" /> {r.helpful ? 'Bạn thấy dễ hiểu' : 'Bạn thấy chưa rõ'}
                                    </span>
                                )}
                                <button onClick={() => void explainReport(r.id).then(() => { resetExplainBox(); return loadBox(); })} className="h-8 rounded-lg px-2 text-subtle hover:text-danger">
                                    Báo cáo
                                </button>
                            </div>
                        </li>
                    ))}
                </ul>
            )}
        </section>
    );
}

function PromptBox({ prompt, onDone, today }: { prompt: Prompt; onDone: () => void; today: string }) {
    const [text, setText] = useState('');
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const problem = explainProblem(text);
    const send = async () => {
        setBusy(true);
        setError('');
        try {
            await explainSend(prompt.partnerId, prompt.card, cleanExplain(text));
            capture('buddy_explain_sent', { length: cleanExplain(text).length });
            onDone();
        } catch (e) {
            setError(e instanceof Error ? e.message : String(e));
        } finally {
            setBusy(false);
        }
    };
    return (
        <div data-testid="explain-prompt" className="mt-3 rounded-xl bg-surface-2 p-3">
            <p className="text-sm text-ink">
                {prompt.name} hay sai từ <b lang="en">{wordOf(prompt.card)}</b>. Bạn đã thuộc từ này: viết một câu giải thích cho bạn ấy?
            </p>
            <label className="mt-2 block">
                <span className="sr-only">Lời giải thích</span>
                <textarea
                    value={text}
                    onChange={(e) => setText(e.target.value.slice(0, EXPLAIN_MAX))}
                    rows={2}
                    maxLength={EXPLAIN_MAX}
                    placeholder="Ví dụ: nghĩa là rất nhiều, như “abundant rain”."
                    className="lx-soft w-full resize-none rounded-lg bg-surface px-3 py-2 text-sm text-ink"
                />
            </label>
            <div className="mt-1 flex items-center justify-between text-[11px] text-subtle">
                <span>{cleanExplain(text).length}/{EXPLAIN_MAX}. Không gửi đường dẫn hay số điện thoại.</span>
            </div>
            <div className="mt-2 flex gap-2">
                <button onClick={() => void send()} disabled={!explainReady(text) || busy} className="lx-hard lx-press flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg bg-accent text-sm font-extrabold text-on-accent disabled:opacity-40">
                    {busy && <Loader2 className="h-4 w-4 animate-spin" />} Gửi
                </button>
                <button
                    onClick={() => {
                        skipToday(prompt.card, today);
                        onDone();
                    }}
                    className="h-9 rounded-lg border border-line px-3 text-sm text-ink-2"
                >
                    Để sau
                </button>
            </div>
            {(problem || error) && <p className="mt-1.5 text-xs text-danger">{problem || error}</p>}
        </div>
    );
}
