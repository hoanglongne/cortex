'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { QueryPage, useQueryParam } from '../../lib/useQueryParam';
import { useAuth } from '../../context/AuthContext';
import AuthGate from '../../components/AuthGate';
import BackLink from '../../components/BackLink';
import { QuizChoice, QuizExit, QuizPrompt, QuizResult, QuizReview, QuizWait } from '../../components/QuizParts';
import { TOPIC_BLOCK } from '../../lib/brand';
import { useLexicaStore } from '../../store/lexicaStore';
import { capture } from '../../lib/productAnalytics';
import { duelKindLabel } from '../../lib/duels';
import { RACE_SECONDS, msGap, raceAnswered, raceFinish, raceResult, raceReview, raceTake, raceVerdict, seconds, type RaceResult, type RaceTake } from '../../lib/race';

/**
 * One race (issue #279): a buddy's review session, played again. The same
 * questions, one at a time with a 20-second clock, and a pace bar for each
 * side: how many questions each has answered by now. Right answers and the
 * scores show after handing in.
 */
export default function RaceRoute() {
    return (
        <QueryPage>
            <RacePage />
        </QueryPage>
    );
}

function RacePage() {
    const id = useQueryParam('id');
    const { user, loading } = useAuth();
    if (loading) return <div className="min-h-screen bg-bg" />;
    return (
        <div className="min-h-dvh bg-bg px-4 py-6">
            <div className="mx-auto flex min-h-[calc(100dvh-3rem)] max-w-xl flex-col">
                <BackLink fallback="/buddy" label="Bạn học" className="-m-2 self-start p-2 text-sm font-bold text-ink" />
                {user ? <Race id={id} /> : <div className="mt-6"><AuthGate reason="Đăng nhập để chơi bản đua." redirectPath={`/buddy/race?id=${encodeURIComponent(id)}`} /></div>}
            </div>
        </div>
    );
}

function Race({ id }: { id: string }) {
    const applyArena = useLexicaStore((s) => s.applyArena);
    const [take, setTake] = useState<RaceTake | null>(null);
    const [result, setResult] = useState<RaceResult | null>(null);
    const [error, setError] = useState('');
    const [i, setI] = useState(0);
    const [picked, setPicked] = useState<number | null>(null);
    const [left, setLeft] = useState(RACE_SECONDS);
    const [busy, setBusy] = useState(false);
    const [elapsed, setElapsed] = useState(0);
    const choices = useRef<[number, number][]>([]);
    const shownAt = useRef(0);
    const startedAt = useRef(0);

    const load = useCallback(async () => {
        try {
            setResult(await raceResult(id));
        } catch (e) {
            const msg = e instanceof Error ? e.message : String(e);
            if (!msg.includes('not finished')) return setError(msg);
            try {
                setTake(await raceTake(id));
            } catch (e2) {
                setError(e2 instanceof Error ? e2.message : String(e2));
            }
        }
    }, [id]);
    useEffect(() => {
        const t = setTimeout(() => void load(), 0);
        return () => clearTimeout(t);
    }, [load]);

    const q = take && !result ? take.questions[i] : undefined;
    // A clock per question, and the pace clock for the whole race
    useEffect(() => {
        if (!q) return;
        shownAt.current = Date.now();
        if (startedAt.current === 0) startedAt.current = Date.now();
        const t = setInterval(() => {
            setLeft(Math.max(0, RACE_SECONDS - Math.floor((Date.now() - shownAt.current) / 1000)));
            setElapsed(Date.now() - startedAt.current);
        }, 250);
        return () => clearInterval(t);
    }, [q]);

    const finish = useCallback(async () => {
        setBusy(true);
        try {
            const r = await raceFinish(id, choices.current);
            setResult(r);
            capture('buddy_race_played', { won: raceVerdict(r).won, total: r.total });
        } catch (e) {
            setError(e instanceof Error ? e.message : String(e));
        } finally {
            setBusy(false);
        }
    }, [id]);

    const record = useCallback(
        (choice: number) => {
            choices.current.push([choice, Date.now() - shownAt.current]);
            if (take && i < take.questions.length - 1) {
                setI(i + 1);
                setPicked(null);
                setLeft(RACE_SECONDS);
            } else void finish();
        },
        [take, i, finish],
    );
    const choose = (choice: number) => {
        if (!q || picked !== null) return;
        setPicked(choice);
        setTimeout(() => record(choice), 350);
    };
    useEffect(() => {
        // Out of time: counts as wrong, on to the next
        if (q && left === 0 && picked === null) {
            const t = setTimeout(() => record(-1), 0);
            return () => clearTimeout(t);
        }
    }, [q, left, picked, record]);

    // A finished race: the words I missed go back into my review, once
    const resultId = result?.id;
    useEffect(() => {
        if (result && resultId && !result.sent_by_me) applyArena([raceReview(result)]);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [resultId]);

    if (result) return <Done result={result} />;
    if (!take) return <QuizWait error={error} />;
    if (!q) return <QuizWait error={error} text="Đang tải câu hỏi…" />;

    const total = take.questions.length;
    const them = raceAnswered(take.timeline, elapsed);
    const who = take.with_name ?? 'Bạn học';
    return (
        <div className="mt-4 flex flex-1 flex-col">
            <h1 className="text-[28px] font-extrabold leading-tight tracking-[-0.04em] text-ink" data-prose>Đua với {who}</h1>
            <div className="lx-soft mt-3 space-y-2.5 rounded-[20px] bg-surface p-3.5" data-testid="race-pace">
                <Pace label="Bạn" done={i} total={total} color="var(--color-accent)" />
                <Pace label={who} done={Math.min(them, total)} total={total} color={TOPIC_BLOCK.love} />
            </div>
            <div className="mt-4">
                <QuizPrompt color={TOPIC_BLOCK.food} meta={`Câu ${i + 1}/${total} · ${duelKindLabel(q.kind)}`} left={left}>
                    {q.prompt}
                </QuizPrompt>
            </div>
            <div className="mt-4 grid gap-2.5">
                {q.options.map((o, k) => (
                    <QuizChoice key={k} k={k} picked={picked === k} disabled={picked !== null || busy} onClick={() => choose(k)}>
                        {o}
                    </QuizChoice>
                ))}
            </div>
            {error && <p className="mt-3 font-medium text-danger">{error}</p>}
        </div>
    );
}

function Pace({ label, done, total, color }: { label: string; done: number; total: number; color: string }) {
    return (
        <div className="flex items-center gap-2.5 text-sm">
            <span className="w-16 shrink-0 truncate font-bold text-ink">{label}</span>
            <span className="h-4 flex-1 overflow-hidden rounded-full border-2 border-[var(--outline)] bg-surface-2" role="progressbar" aria-label={`${label}: ${done}/${total} câu`} aria-valuenow={done} aria-valuemax={total}>
                <span className={`block h-full transition-[width] duration-300 ${done > 0 ? 'border-r-2 border-[var(--outline)]' : ''}`} style={{ width: `${(done / total) * 100}%`, background: color }} />
            </span>
            <span className="w-9 shrink-0 text-right font-bold tabular-nums text-ink">
                {done}/{total}
            </span>
        </div>
    );
}

function Done({ result }: { result: RaceResult }) {
    const v = raceVerdict(result);
    const me = result.sent_by_me ? result.sender : result.receiver;
    const they = result.sent_by_me ? result.receiver : result.sender;
    const who = result.with_name ?? 'Bạn học';
    return (
        <div data-testid="race-result" className="mt-4 space-y-4">
            <QuizResult
                color={v.won === null ? TOPIC_BLOCK.life : v.won ? TOPIC_BLOCK.money : TOPIC_BLOCK.love}
                pose={v.won === null ? 'chao' : v.won ? 'dung' : 'sai'}
                title={v.won === null ? 'Hoà!' : v.won ? 'Bạn thắng!' : `${who} thắng`}
                score={`${v.mine}–${v.theirs}`}
            >
                Trên {result.total} câu. Bạn {seconds(v.myMs)} · {who} {seconds(v.theirMs)}
                {v.mine === v.theirs && v.myMs !== v.theirMs ? ` · ${v.myMs < v.theirMs ? 'bạn' : who} nhanh hơn ${msGap(v.myMs, v.theirMs)}` : ''}
            </QuizResult>
            <QuizReview
                rows={result.questions.map((x, k) => ({
                    key: k,
                    right: me.timeline[k]?.[1] === 1,
                    prompt: x.prompt,
                    answer: x.options[x.answer],
                    note: they.timeline[k]?.[1] === 1 ? 'Bạn ấy đúng' : 'Bạn ấy sai',
                }))}
            />
            {!result.sent_by_me && <p className="px-1 text-sm text-muted">Từ bạn sai đã được thêm vào bài ôn của bạn.</p>}
            <QuizExit href="/buddy">Về Bạn học</QuizExit>
        </div>
    );
}
