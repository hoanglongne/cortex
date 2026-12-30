'use client';

import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, BadgeCheck, Check, Loader2, Volume2, X } from 'lucide-react';
import { getDeckCards, useContentVersion } from '../lib/content/repository';
import { VOICE_CACHE_URL } from '../lib/audio/AudioService';
import { playRecording, sayModel, stopSpeaking } from '../lib/pronunciation/speech';
import { isDone, MAX_ITEMS, nextItem, result, type BankCard, type Item, type ItemKind, type PlacementResult, type Response } from '../lib/placement/engine';
import { buttonClass, Option } from './ui';
import { Emblem } from './brand/Emblem';
import { KIND_COLOR } from '../lib/placement/look';
import { answerVerified, startVerified, VerifiedError } from '../lib/placement/verified';

/** Seconds per question; running out counts as "không biết". */
const SECONDS = 20;

const KIND_LABEL: Record<ItemKind, string> = {
    meaning: 'Chọn nghĩa đúng',
    phrase: 'Điền từ vào cụm',
    real: 'Đây có phải từ tiếng Anh?',
    listen: 'Nghe và chọn nghĩa đúng',
};

/** What a question shows; `answer` is known at once in a practice test, after answering in a verified one. */
interface Shown {
    kind: ItemKind;
    prompt: string | null;
    /** A practice test speaks this word; a verified one plays `audio`. */
    say: string | null;
    audio: string | null;
    options: string[];
    answer: number | null;
}

const fromLocal = (i: Item): Shown => ({ kind: i.kind, prompt: i.kind === 'listen' ? null : i.prompt, say: i.kind === 'listen' ? i.prompt : null, audio: null, options: i.options, answer: i.answer });
const EMPTY_KINDS = { meaning: { right: 0, total: 0 }, phrase: { right: 0, total: 0 }, real: { right: 0, total: 0 }, listen: { right: 0, total: 0 } };

export type TestOutcome = PlacementResult & { code?: string };

/**
 * The adaptive vocabulary test, one question at a time with a clock and
 * "Không biết". Verified (signed in, docs/LEXICA_LEVEL_TEST_DESIGN.md PR C):
 * the database picks and scores every question. Practice: the same test
 * run by lib/placement/engine.ts on this device, when the learner is signed
 * out or the server cannot be reached.
 */
export default function PlacementTest({ start, verify, onDone, onBack }: { start: number; verify: boolean; onDone: (r: TestOutcome) => void; onBack: () => void }) {
    const version = useContentVersion();
    const bank = useMemo<BankCard[]>(() => {
        void version;
        return getDeckCards().filter((c) => (c.branch ?? 'cert') === 'cert');
    }, [version]);
    // null until the learner says whether they can play sound.
    const [sound, setSound] = useState<boolean | null>(null);
    const [mode, setMode] = useState<'verified' | 'practice'>(verify ? 'verified' : 'practice');
    const [note, setNote] = useState<string | null>(null);
    const [session, setSession] = useState<string | null>(null);
    const [busy, setBusy] = useState(false);
    // Practice: the engine's current item and the answers so far.
    const [local, setLocal] = useState<{ item: Item; responses: Response[] } | null>(null);
    const [shown, setShown] = useState<Shown | null>(null);
    const [count, setCount] = useState(0);
    const [picked, setPicked] = useState<number | 'skip' | null>(null);
    const [left, setLeft] = useState(SECONDS);

    const begin = async (withSound: boolean) => {
        if (mode === 'verified') {
            setBusy(true);
            try {
                const r = await startVerified(withSound);
                setSession(r.session);
                setShown({ kind: r.item.kind, prompt: r.item.prompt, say: null, audio: r.item.audio, options: r.item.options, answer: null });
                setSound(withSound);
                setBusy(false);
                return;
            } catch (e) {
                setBusy(false);
                const err = e instanceof VerifiedError ? e : new VerifiedError(String(e), true);
                setMode('practice');
                if (!err.unavailable) {
                    // e.g. too soon: say why, and offer a practice test instead.
                    setNote(`${err.message} Bạn vẫn làm được bài luyện tập.`);
                    return;
                }
                setNote('Chưa kết nối được máy chủ chấm điểm, nên đây là bài luyện tập (chấm trên máy).');
            }
        }
        const item = nextItem(bank, [], Math.random, start, withSound);
        if (!item) return;
        setLocal({ item, responses: [] });
        setShown(fromLocal(item));
        setSound(withSound);
    };

    const next = (s: Shown) => {
        setShown(s);
        setPicked(null);
        setLeft(SECONDS);
        setCount((n) => n + 1);
    };

    const answer = async (choice: number | 'skip') => {
        if (!shown || picked !== null || busy) return;
        setPicked(choice);
        if (session) {
            setBusy(true);
            try {
                const r = await answerVerified(session, choice === 'skip' ? null : choice);
                setShown({ ...shown, answer: r.answer });
                setBusy(false);
                setTimeout(
                    () => {
                        if (r.done) onDone({ ...r.result, byKind: { ...EMPTY_KINDS, ...r.result.byKind } });
                        else next({ kind: r.item.kind, prompt: r.item.prompt, say: null, audio: r.item.audio, options: r.item.options, answer: null });
                    },
                    choice === 'skip' ? 300 : 700,
                );
            } catch (e) {
                setBusy(false);
                setNote(e instanceof Error ? e.message : 'Mất kết nối. Thử lại nhé.');
                setPicked(null);
            }
            return;
        }
        if (!local) return;
        const a = choice === 'skip' ? 'skip' : choice === local.item.answer ? 'right' : 'wrong';
        const responses = [...local.responses, { item: local.item, answer: a } as Response];
        setTimeout(
            () => {
                const item = isDone(responses, start) ? null : nextItem(bank, responses, Math.random, start, sound === true);
                if (!item) return onDone(result(responses, start));
                setLocal({ item, responses });
                next(fromLocal(item));
            },
            choice === 'skip' ? 300 : 700,
        );
    };

    const play = () => {
        if (!shown) return;
        if (shown.say) void sayModel(shown.say);
        else if (shown.audio && VOICE_CACHE_URL) playRecording(`${VOICE_CACHE_URL}/${shown.audio}`);
    };
    // A listening question plays its word as it opens; leaving stops the voice.
    useEffect(() => {
        if (shown?.kind === 'listen' && picked === null) play();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [count, shown?.kind]);
    useEffect(() => () => stopSpeaking(), []);

    // The clock: a second at a time while a question is open; at zero it is "không biết".
    useEffect(() => {
        if (!shown || picked !== null || busy) return;
        const t = setTimeout(() => (left <= 1 ? void answer('skip') : setLeft(left - 1)), 1000);
        return () => clearTimeout(t);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [left, shown, picked, busy]);

    if (sound === null || !shown) {
        return (
            <div className="min-h-screen bg-bg px-4 py-6">
                <div className="mx-auto max-w-xl space-y-4">
                    <section className="lx-hard rounded-[28px] p-5 text-[var(--on-block)]" style={{ background: KIND_COLOR.listen }}>
                        <div className="flex items-end justify-between gap-3">
                            <h1 className="text-[32px] font-extrabold leading-[1.02] tracking-[-0.04em]">Bạn nghe được tiếng không?</h1>
                            <Emblem pose="nghe" className="h-24 w-24 shrink-0" />
                        </div>
                        <p className="mt-3 text-[15px] font-medium leading-snug">Có thì bài thêm câu nghe: app đọc một từ, bạn chọn nghĩa. Đang ở chỗ đông người thì bỏ qua.</p>
                        {note && <p className="mt-3 rounded-xl border-2 border-[var(--outline)] bg-white px-3 py-2 text-sm font-medium">{note}</p>}
                        <div className="mt-4 grid gap-2.5">
                            <button disabled={busy} onClick={() => void begin(true)} className={buttonClass('primary', 'lg')}>
                                {busy && <Loader2 className="h-4 w-4 animate-spin" />} Có, thêm câu nghe
                            </button>
                            <button disabled={busy} onClick={() => void begin(false)} className="lx-hard lx-press h-12 rounded-[18px] bg-white font-bold disabled:opacity-60">
                                Không, chỉ câu đọc
                            </button>
                        </div>
                    </section>
                    <p className="flex items-start gap-2 px-1 text-sm text-muted">
                        <BadgeCheck className={`mt-0.5 h-4 w-4 shrink-0 ${mode === 'verified' ? 'text-accent' : 'text-subtle'}`} />
                        {mode === 'verified' ? 'Điểm đã xác minh: máy chủ chọn câu và chấm, có link để người khác kiểm tra.' : 'Điểm luyện tập: chấm trên máy bạn. Đăng nhập để có điểm đã xác minh.'}
                    </p>
                    <button onClick={onBack} className="block w-full py-2 text-center text-sm font-bold text-muted hover:text-ink">
                        Để sau
                    </button>
                </div>
            </div>
        );
    }

    // Right and wrong show once the answer is known: at once in practice, when the server replies if verified.
    const reveal = picked !== null && shown.answer !== null && !busy;

    return (
        <div className="min-h-screen bg-bg px-4 py-6">
            <div className="mx-auto max-w-xl space-y-4">
                <div className="flex items-center gap-3">
                    <button onClick={onBack} aria-label="Thoát" className="lx-hard lx-press flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-surface text-ink">
                        <ArrowLeft className="h-5 w-5" />
                    </button>
                    <div className="h-4 flex-1 overflow-hidden rounded-full border-2 border-[var(--outline)] bg-surface">
                        <div className="h-full bg-accent transition-all duration-300" style={{ width: `${Math.min(100, (count / MAX_ITEMS) * 100)}%` }} />
                    </div>
                    <span className="shrink-0 whitespace-nowrap text-sm font-extrabold text-ink">Câu {count + 1}</span>
                </div>

                <section className="lx-hard overflow-hidden rounded-[28px] text-[var(--on-block)]" style={{ background: KIND_COLOR[shown.kind] }}>
                    <div className="flex items-center justify-between gap-2 px-5 pt-4">
                        <p className="text-sm font-bold">{KIND_LABEL[shown.kind]}</p>
                        <span className={`min-w-11 rounded-lg border-2 border-[var(--outline)] px-1.5 text-center text-sm font-extrabold tabular-nums ${left <= 5 ? 'bg-[#16150F] text-white' : 'bg-white'}`}>{left}s</span>
                    </div>
                    <div className="mx-5 mt-3 h-1.5 overflow-hidden rounded-full bg-[#16150F]/20">
                        <div className="h-full rounded-full bg-[#16150F] transition-all duration-1000 ease-linear" style={{ width: `${(left / SECONDS) * 100}%` }} />
                    </div>
                    <div className="flex min-h-44 items-center justify-center px-5 py-6">
                        {shown.kind === 'listen' ? (
                            <button onClick={play} aria-label="Nghe lại" className="lx-hard lx-press flex h-24 w-24 items-center justify-center rounded-full bg-white">
                                <Volume2 className="h-10 w-10" />
                            </button>
                        ) : (
                            <p className={`text-center font-extrabold leading-[1.1] tracking-[-0.03em] [overflow-wrap:anywhere] ${shown.kind === 'phrase' ? 'text-[28px]' : `lowercase ${(shown.prompt?.length ?? 0) > 12 ? 'text-[34px]' : 'text-[46px]'}`}`}>{shown.prompt}</p>
                        )}
                    </div>
                </section>

                <div className={`grid gap-2.5 ${shown.kind === 'real' ? 'grid-cols-2' : 'grid-cols-1'}`}>
                    {shown.options.map((o, i) => {
                        const right = i === shown.answer;
                        const mine = picked === i;
                        const state = picked === null ? 'idle' : reveal && right ? 'right' : reveal && mine ? 'wrong' : mine ? 'picked' : 'faded';
                        return (
                            <Option key={o} state={state} disabled={picked !== null || busy} onClick={() => void answer(i)} className="flex min-h-14 items-center gap-2">
                                <span className="flex-1">{o}</span>
                                {state === 'right' && <Check className="h-5 w-5 shrink-0" />}
                                {state === 'wrong' && <X className="h-5 w-5 shrink-0 text-danger" />}
                                {mine && busy && <Loader2 className="h-4 w-4 shrink-0 animate-spin" />}
                            </Option>
                        );
                    })}
                </div>
                <button disabled={picked !== null || busy} onClick={() => void answer('skip')} className="h-11 w-full rounded-2xl text-[15px] font-bold text-muted underline underline-offset-4 hover:text-ink disabled:opacity-40">
                    Không biết
                </button>
                {note && session && <p className="text-center text-sm text-danger">{note}</p>}

                <p className="flex items-center justify-center gap-1.5 text-center text-xs text-muted">
                    {session ? (
                        <>
                            <BadgeCheck className="h-3.5 w-3.5 text-accent" /> Điểm đã xác minh · máy chủ chấm
                        </>
                    ) : (
                        'Không biết thì đừng đoán, điểm sẽ sát hơn.'
                    )}
                </p>
            </div>
        </div>
    );
}
