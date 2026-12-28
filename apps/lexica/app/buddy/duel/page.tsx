'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Share2 } from 'lucide-react';
import { QueryPage, useQueryParam } from '../../lib/useQueryParam';
import { useAuth } from '../../context/AuthContext';
import AuthGate from '../../components/AuthGate';
import BackLink from '../../components/BackLink';
import { QuizBars, QuizChoice, QuizExit, QuizPrompt, QuizResult, QuizReview, QuizWait } from '../../components/QuizParts';
import { Button } from '../../components/ui';
import { TOPIC_BLOCK } from '../../lib/brand';
import { useLexicaStore } from '../../store/lexicaStore';
import { duelAnswer, duelFinish, duelKindLabel, duelInviteText, duelResult, duelReview, duelTake, type DuelResult, type DuelTake } from '../../lib/duels';

const SECONDS = 20;

/**
 * One duel (docs: issue #70, B): the same questions for both buddies, in
 * their own time. A question at a time with a 20-second clock; answers go
 * to the server as they are given; the right answers and the other's score
 * show only after handing in (and the other's only once they finished too).
 */
export default function DuelRoute() {
    return <QueryPage><DuelPage /></QueryPage>;
}

function DuelPage() {
    const id = useQueryParam('id');
    const { user, loading } = useAuth();
    if (loading) return <div className="min-h-screen bg-bg" />;
    return (
        <div className="min-h-dvh bg-bg px-4 py-6">
            <div className="mx-auto flex min-h-[calc(100dvh-3rem)] max-w-xl flex-col">
                <BackLink fallback="/buddy" label="Bạn học" className="-m-2 self-start p-2 text-sm font-bold text-ink" />
                {user ? <Duel id={id} /> : <div className="mt-6"><AuthGate reason="Đăng nhập để chơi thách đấu." redirectPath={`/buddy/duel?id=${encodeURIComponent(id)}`} /></div>}
            </div>
        </div>
    );
}

function Duel({ id }: { id: string }) {
    const applyArena = useLexicaStore((s) => s.applyArena);
    const [take, setTake] = useState<DuelTake | null>(null);
    const [result, setResult] = useState<DuelResult | null>(null);
    const [error, setError] = useState('');
    const [i, setI] = useState(0);
    const [picked, setPicked] = useState<number | null>(null);
    const [left, setLeft] = useState(SECONDS);
    const [busy, setBusy] = useState(false);
    const [shared, setShared] = useState('');
    const shownAt = useRef(0);

    const load = useCallback(async () => {
        try {
            const t = await duelTake(id);
            setTake(t);
            if (t.finished) setResult(await duelResult(id));
            else setI(Math.max(0, t.questions.findIndex((q) => q.choice === undefined)));
        } catch (e) {
            setError(e instanceof Error ? e.message : String(e));
        }
    }, [id]);
    useEffect(() => {
        const t = setTimeout(() => void load(), 0);
        return () => clearTimeout(t);
    }, [load]);

    const finish = useCallback(async () => {
        setBusy(true);
        try {
            setResult(await duelFinish(id));
            setTake((t) => (t ? { ...t, finished: true } : t));
        } catch (e) {
            setError(e instanceof Error ? e.message : String(e));
        } finally {
            setBusy(false);
        }
    }, [id]);

    const q = take && !take.finished ? take.questions[i] : undefined;
    // A clock per question; time out counts as no answer
    useEffect(() => {
        if (!q) return;
        shownAt.current = Date.now();
        const t0 = setTimeout(() => {
            setLeft(SECONDS);
            setPicked(null);
        }, 0);
        const t = setInterval(() => setLeft(Math.max(0, SECONDS - Math.floor((Date.now() - shownAt.current) / 1000))), 250);
        return () => {
            clearTimeout(t0);
            clearInterval(t);
        };
    }, [q]);

    const advance = useCallback(() => {
        if (!take) return;
        if (i < take.questions.length - 1) setI(i + 1);
        else void finish();
    }, [take, i, finish]);

    const choose = async (choice: number) => {
        if (!q || picked !== null) return;
        setPicked(choice);
        try {
            // eslint-disable-next-line react-hooks/purity -- the time of the tap, in an event handler
            await duelAnswer(id, q.idx, choice, Date.now() - shownAt.current);
        } catch (e) {
            setError(e instanceof Error ? e.message : String(e));
        }
        setTimeout(advance, 450);
    };
    useEffect(() => {
        // Out of time: move on without an answer
        if (q && left === 0 && picked === null) {
            const t = setTimeout(advance, 0);
            return () => clearTimeout(t);
        }
    }, [q, left, picked, advance]);

    // A finished duel: the words missed go back into my review, once
    const resultId = result?.id;
    useEffect(() => {
        if (result && resultId) applyArena([duelReview(result)]);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [resultId]);

    if (!take) return <QuizWait error={error} />;

    if (result) {
        const them = result.theirs;
        const won = result.winner === 'me';
        return (
            <div className="mt-4 space-y-4">
                <QuizResult
                    color={!them ? TOPIC_BLOCK.people : result.winner === 'tie' ? TOPIC_BLOCK.life : won ? TOPIC_BLOCK.money : TOPIC_BLOCK.love}
                    pose={!them || won ? 'dung' : result.winner === 'tie' ? 'chao' : 'sai'}
                    title={!them ? 'Bạn xong rồi' : result.winner === 'tie' ? 'Hoà!' : won ? 'Bạn thắng!' : `${result.with_name ?? 'Bạn học'} thắng`}
                    score={them ? `${result.mine.correct}–${them.correct}` : `${result.mine.correct}/${result.total}`}
                >
                    {them ? `Bạn và ${result.with_name ?? 'bạn học'}, trên ${result.total} câu.` : `Đang chờ ${result.with_name ?? 'bạn học'}. Điểm của bạn ấy hiện khi bạn ấy xong.`}
                </QuizResult>
                {!them && (
                    <Button
                        tone="secondary"
                        className="w-full"
                        onClick={async () => {
                            const text = duelInviteText(result.with_name ?? 'Bạn', window.location.origin);
                            try {
                                if (navigator.share) await navigator.share({ text });
                                else await navigator.clipboard.writeText(text);
                                setShared('Đã gửi lời nhắc');
                            } catch {
                                setShared('');
                            }
                        }}
                    >
                        <Share2 className="h-5 w-5" /> {shared || 'Nhắn bạn vào chơi'}
                    </Button>
                )}
                <QuizReview
                    rows={result.questions.map((x) => ({
                        key: x.idx,
                        right: x.mine === x.answer,
                        prompt: x.prompt,
                        answer: x.options[x.answer],
                        note: them ? (x.theirs !== undefined && x.theirs === x.answer ? 'Bạn ấy đúng' : 'Bạn ấy sai') : undefined,
                    }))}
                />
                <p className="px-1 text-sm text-muted">Từ bạn sai đã được thêm vào bài ôn của bạn.</p>
                <QuizExit href="/buddy">Về Bạn học</QuizExit>
            </div>
        );
    }

    if (take.state === 'expired') return <QuizWait error="Thách đấu này đã hết hạn." />;
    if (!q) return <QuizWait error={error} text="Đang tải câu hỏi…" />;

    return (
        <div className="mt-4 flex flex-1 flex-col">
            <h1 className="text-[28px] font-extrabold leading-tight tracking-[-0.04em] text-ink" data-prose>{take.mine ? `Bạn thách ${take.with_name ?? 'bạn học'}` : `${take.with_name ?? 'Bạn học'} thách bạn`}</h1>
            <div className="my-4">
                <QuizBars total={take.questions.length} at={i} done={(k) => k < i} label="Tiến độ" />
            </div>
            <QuizPrompt color={TOPIC_BLOCK.food} meta={`Câu ${i + 1}/${take.questions.length} · ${duelKindLabel(q.kind)}`} left={left} small={q.kind === 'clue'}>
                {q.prompt}
            </QuizPrompt>
            <div className="mt-4 grid gap-2.5">
                {q.options.map((o, k) => (
                    <QuizChoice key={k} k={k} picked={picked === k} disabled={picked !== null || busy} onClick={() => void choose(k)}>
                        {o}
                    </QuizChoice>
                ))}
            </div>
            {error && <p className="mt-3 font-medium text-danger">{error}</p>}
        </div>
    );
}
