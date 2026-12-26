'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Check, Flag, Trophy, X } from 'lucide-react';
import { ARENA_SHAPES } from '@cortex/classroom';
import { QueryPage, useQueryParam } from '../../lib/useQueryParam';
import { useAuth } from '../../context/AuthContext';
import AuthGate from '../../components/AuthGate';
import { useLexicaStore } from '../../store/lexicaStore';
import { capture } from '../../lib/productAnalytics';
import { duelKindLabel } from '../../lib/duels';
import { RACE_SECONDS, msGap, raceAnswered, raceFinish, raceResult, raceReview, raceTake, raceVerdict, seconds, type RaceResult, type RaceTake } from '../../lib/race';

const TILE = ['bg-arena-1', 'bg-arena-2', 'bg-arena-3', 'bg-arena-4'];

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
                <div className="flex items-center justify-between">
                    <Link href="/buddy" className="text-sm text-muted hover:text-accent">
                        ← Bạn học
                    </Link>
                    <p className="flex items-center gap-1.5 font-bold text-ink">
                        <Flag className="h-4 w-4 text-accent" /> Đua bản ghi
                    </p>
                    <span className="w-12" />
                </div>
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
    if (!take) return <p className="mt-10 text-center text-muted">{error || 'Đang mở…'}</p>;
    if (!q) return <p className="mt-10 text-center text-muted">{error || 'Đang tải câu hỏi…'}</p>;

    const total = take.questions.length;
    const them = raceAnswered(take.timeline, elapsed);
    const who = take.with_name ?? 'Bạn học';
    return (
        <div className="mt-4 flex flex-1 flex-col">
            <p className="text-sm text-muted">
                {who} gửi bản đua · {total} câu
            </p>
            <div className="mt-3 space-y-1.5" data-testid="race-pace">
                <Pace label="Bạn" done={i} total={total} tone="bg-accent" />
                <Pace label={who} done={Math.min(them, total)} total={total} tone="bg-ink" />
            </div>
            <div className="mt-5 flex items-center justify-between font-mono text-sm text-muted">
                <span>
                    Câu {i + 1}/{total} · {duelKindLabel(q.kind)}
                </span>
                <span className={left <= 5 ? 'text-warning' : 'text-ink'}>{left}s</span>
            </div>
            <p lang="en" className="mt-3 whitespace-pre-line text-3xl font-bold text-ink">
                {q.prompt}
            </p>
            <div className="mt-6 grid gap-3">
                {q.options.map((o, k) => (
                    <button
                        key={k}
                        disabled={picked !== null || busy}
                        onClick={() => choose(k)}
                        className={`flex min-h-16 items-center gap-3 rounded-2xl px-4 py-3 text-left text-lg font-bold ${picked === k ? `${TILE[k % 4]} text-on-arena` : 'border border-line bg-surface text-ink'} disabled:opacity-80`}
                    >
                        <span aria-hidden className={picked === k ? '' : 'text-subtle'}>
                            {ARENA_SHAPES[k % 4]}
                        </span>
                        {o}
                    </button>
                ))}
            </div>
            {error && <p className="mt-3 text-sm text-danger">{error}</p>}
        </div>
    );
}

function Pace({ label, done, total, tone }: { label: string; done: number; total: number; tone: string }) {
    return (
        <div className="flex items-center gap-2 text-xs text-muted">
            <span className="w-16 shrink-0 truncate text-ink-2">{label}</span>
            <span className="h-2 flex-1 overflow-hidden rounded-full bg-surface-3" role="progressbar" aria-label={`${label}: ${done}/${total} câu`} aria-valuenow={done} aria-valuemax={total}>
                <span className={`block h-full rounded-full transition-[width] duration-300 ${tone}`} style={{ width: `${(done / total) * 100}%` }} />
            </span>
            <span className="w-9 shrink-0 text-right font-mono">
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
        <div data-testid="race-result" className="mt-8 flex flex-1 flex-col items-center text-center">
            <Trophy className={`h-12 w-12 ${v.won ? 'text-warning' : 'text-subtle'}`} />
            <p className="mt-4 text-2xl font-bold text-ink">{v.won === null ? 'Hoà!' : v.won ? 'Bạn thắng!' : `${who} thắng`}</p>
            <p className="mt-2 font-mono text-3xl text-ink">
                {v.mine}
                <span className="text-muted">/{result.total}</span>
                <span className="mx-3 text-muted">–</span>
                {v.theirs}
                <span className="text-muted">/{result.total}</span>
            </p>
            <p className="mt-2 text-sm text-muted">
                Bạn {seconds(v.myMs)} · {who} {seconds(v.theirMs)}
                {v.mine === v.theirs && v.myMs !== v.theirMs ? ` · ${v.myMs < v.theirMs ? 'bạn' : who} nhanh hơn ${msGap(v.myMs, v.theirMs)}` : ''}
            </p>
            <ol className="mt-8 w-full space-y-2 text-left">
                {result.questions.map((x, k) => {
                    const right = me.timeline[k]?.[1] === 1;
                    const theirRight = they.timeline[k]?.[1] === 1;
                    return (
                        <li key={k} className="lx-soft flex items-start gap-3 rounded-xl bg-surface p-3 text-sm">
                            {right ? <Check className="mt-0.5 h-5 w-5 shrink-0 text-accent" /> : <X className="mt-0.5 h-5 w-5 shrink-0 text-danger" />}
                            <div className="min-w-0 flex-1">
                                <p className="font-semibold text-ink">{x.prompt}</p>
                                <p className="text-ink-2">
                                    Đáp án: <b className="text-ink">{x.options[x.answer]}</b>
                                </p>
                            </div>
                            <span className={`shrink-0 text-xs ${theirRight ? 'text-accent' : 'text-muted'}`}>{theirRight ? 'bạn ấy đúng' : 'bạn ấy sai'}</span>
                        </li>
                    );
                })}
            </ol>
            {!result.sent_by_me && <p className="mt-4 text-xs text-muted">Từ bạn sai đã được thêm vào bài ôn của bạn.</p>}
            <Link href="/buddy" className="lx-hard lx-press mt-6 h-11 rounded-xl bg-accent px-6 font-extrabold leading-[2.75rem] text-on-accent">
                Về Bạn học
            </Link>
        </div>
    );
}
