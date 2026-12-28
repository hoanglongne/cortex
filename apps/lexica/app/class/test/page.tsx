'use client';

import { useCallback, useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { testScoreLine, type TestTake } from '@cortex/classroom';
import { QueryPage, useQueryParam } from '../../lib/useQueryParam';
import { useAuth } from '../../context/AuthContext';
import AuthGate from '../../components/AuthGate';
import BackLink from '../../components/BackLink';
import { QuizBars, QuizChoice, QuizExit, QuizPrompt, QuizResult, QuizReview, QuizWait } from '../../components/QuizParts';
import { Button } from '../../components/ui';
import { TOPIC_BLOCK } from '../../lib/brand';
import { testAnswer, testSubmit, testTake } from '../../lib/classes';
import { capture } from '../../lib/productAnalytics';
import { EVENTS } from '@cortex/events';
import { useLexicaStore } from '../../store/lexicaStore';

/**
 * A class test (docs/TEACH_PLAN.md, T3) taken in the student's own time: one
 * question at a time, answers saved as they go (a reload keeps them), hand
 * in once. Then the score, each question with the right answer, and the
 * missed words put back into review.
 */
export default function ClassTestRoute() {
    return <QueryPage><ClassTestPage /></QueryPage>;
}

function ClassTestPage() {
    const id = useQueryParam('id');
    const { user, loading } = useAuth();
    if (loading) return <div className="min-h-screen bg-bg" />;
    return (
        <div className="min-h-dvh bg-bg px-4 py-6">
            <div className="mx-auto flex min-h-[calc(100dvh-3rem)] max-w-xl flex-col">
                <BackLink fallback="/class" label="Lớp học" className="-m-2 self-start p-2 text-sm font-bold text-ink" />
                {user ? <Take id={id} /> : <div className="mt-6"><AuthGate reason="Đăng nhập để làm bài kiểm tra của lớp." redirectPath={`/class/test?id=${encodeURIComponent(id)}`} /></div>}
            </div>
        </div>
    );
}

function Take({ id }: { id: string }) {
    const [t, setT] = useState<TestTake | null>(null);
    const [i, setI] = useState(0);
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);
    const [review, setReview] = useState<{ again: number; queued: number; recalled: number } | null>(null);
    const applyArena = useLexicaStore((s) => s.applyArena);

    const load = useCallback(async () => {
        try {
            const v = await testTake(id);
            capture(EVENTS.testStarted, { questions: v.questions.length }, { track: 'class' });
            setT(v);
            // Pick up where they left off
            setI(Math.max(0, v.questions.findIndex((q) => q.choice === undefined)));
        } catch (e) {
            setError(e instanceof Error ? e.message : String(e));
        }
    }, [id]);
    useEffect(() => {
        const x = setTimeout(() => void load(), 0);
        return () => clearTimeout(x);
    }, [load]);

    // Handed in: the words they missed go back into review, once (as a quiz "room")
    const handedIn = Boolean(t?.submitted);
    useEffect(() => {
        if (!handedIn || !t) return;
        const r = applyArena([
            {
                room_id: `test:${t.id}`,
                seconds: 1e6,
                finished_at: new Date().toISOString(),
                answers: t.questions.filter((q) => q.card_id && q.choice !== undefined).map((q) => ({ card_id: q.card_id!, correct: q.choice === q.answer, ms: 0 })),
            },
        ]);
        const x = setTimeout(() => setReview(r), 0);
        return () => clearTimeout(x);
    }, [handedIn, t, applyArena]);

    if (!t) return <QuizWait error={error} text="Đang mở bài…" />;
    const total = t.questions.length;
    const answered = t.questions.filter((q) => q.choice !== undefined).length;

    if (t.submitted || t.closed) {
        const correct = t.correct ?? t.questions.filter((q) => q.choice !== undefined && q.choice === q.answer).length;
        return (
            <div className="mt-4 space-y-4">
                <QuizResult
                    color={!t.submitted ? TOPIC_BLOCK.life : correct * 2 >= total ? TOPIC_BLOCK.people : TOPIC_BLOCK.love}
                    pose={!t.submitted ? 'nghi' : correct * 2 >= total ? 'dung' : 'sai'}
                    title={t.title}
                    score={t.submitted ? testScoreLine(correct, total) : undefined}
                >
                    {t.class}
                    {!t.submitted && '. Bài đã đóng, bạn chưa nộp. Đây là đáp án để bạn xem lại.'}
                    {review && review.again + review.queued > 0 && `. Đã thêm ${review.again + review.queued} từ bạn sai vào bài ôn.`}
                </QuizResult>
                <QuizReview
                    rows={t.questions.map((q) => ({
                        key: q.idx,
                        right: q.choice !== undefined && q.choice === q.answer,
                        prompt: q.prompt,
                        answer: q.answer !== undefined ? q.options[q.answer] : '–',
                        note: q.choice === undefined ? 'Bạn bỏ trống' : q.choice !== q.answer ? `Bạn chọn ${q.options[q.choice]}` : undefined,
                    }))}
                />
                <QuizExit href="/class">Về Lớp học</QuizExit>
            </div>
        );
    }

    const q = t.questions[i];
    const choose = async (choice: number) => {
        setError('');
        const prev = t;
        setT({ ...t, questions: t.questions.map((x) => (x.idx === q.idx ? { ...x, choice } : x)) });
        try {
            await testAnswer(t.id, q.idx, choice);
            if (i < total - 1) setTimeout(() => setI((n) => Math.min(n + 1, total - 1)), 250);
        } catch (e) {
            setT(prev);
            setError(e instanceof Error ? e.message : String(e));
        }
    };

    return (
        <div className="mt-4 flex flex-1 flex-col">
            <h1 className="text-[28px] font-extrabold leading-tight tracking-[-0.04em] text-ink" data-prose>{t.title}</h1>
            <p className="mt-1 text-sm text-muted">{t.class}</p>
            <div className="my-2">
                <QuizBars total={total} at={i} done={(k) => t.questions[k].choice !== undefined} onPick={setI} label={`Đã trả lời ${answered}/${total} câu`} />
            </div>
            <QuizPrompt color={TOPIC_BLOCK.study} meta={`Câu ${i + 1}/${total} · ${q.kind === 'word' ? 'Từ nào có nghĩa này?' : 'Từ này nghĩa là gì?'}`} lang={q.kind === 'word' ? 'vi' : 'en'}>
                {q.prompt}
            </QuizPrompt>
            <div className="mt-4 grid gap-2.5">
                {q.options.map((o, k) => (
                    <QuizChoice key={k} k={k} picked={q.choice === k} aria-pressed={q.choice === k} lang={q.kind === 'word' ? 'en' : 'vi'} onClick={() => void choose(k)}>
                        {o}
                    </QuizChoice>
                ))}
            </div>
            {error && <p className="mt-3 font-medium text-danger">{error}</p>}
            <div className="mt-auto flex items-center justify-between gap-3 pt-8">
                <Button tone="secondary" onClick={() => setI((n) => Math.max(0, n - 1))} disabled={i === 0}>
                    <ChevronLeft className="h-5 w-5" /> Trước
                </Button>
                {i < total - 1 ? (
                    <Button tone="secondary" onClick={() => setI((n) => n + 1)}>
                        Tiếp <ChevronRight className="h-5 w-5" />
                    </Button>
                ) : (
                    <Button
                        disabled={busy}
                        onClick={async () => {
                            if (answered < total && !window.confirm(`Còn ${total - answered} câu bỏ trống. Nộp luôn?`)) return;
                            setBusy(true);
                            setError('');
                            try {
                                setT(await testSubmit(t.id));
                                capture(EVENTS.testSubmitted, { questions: total, answered }, { track: 'class' });
                            } catch (e) {
                                setError(e instanceof Error ? e.message : String(e));
                            } finally {
                                setBusy(false);
                            }
                        }}
                    >
                        {busy ? 'Đang nộp…' : `Nộp bài (${answered}/${total})`}
                    </Button>
                )}
            </div>
        </div>
    );
}
