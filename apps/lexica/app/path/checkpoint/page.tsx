'use client';

import Link from 'next/link';
import { Suspense, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { Share2 } from 'lucide-react';
import { useLexicaStore } from '../../store/lexicaStore';
import BackLink from '../../components/BackLink';
import StepList from '../../components/StepList';
import { Emblem } from '../../components/brand/Emblem';
import { buttonClass, Option } from '../../components/ui';
import { SectionHero } from '../../components/ui/SectionHero';
import { TOPIC_BLOCK as C } from '../../lib/brand';
import { BRANCH_LABEL, CHECKPOINTS, expectedBy, finalTestWords, finishLine, mostMissed, pathDays, PATH_DAYS } from '../../lib/journey/path';
import { branchSize } from '../../lib/journey/talkLeft';
import { countSteps } from '../../lib/journey/steps';
import { getAllCards, getCard } from '../../lib/content/repository';
import { sharePathImage } from '../../lib/engagement/shareCard';
import { Day14PlusCard } from '../../components/PlusCard';

/**
 * Path checkpoints (docs/LEXICA_DIRECTION.md): days 7, 14, 21 show how far
 * the learner got against the pace, and the five words forgotten most. Day
 * 30 is a 30-word test, then a result to share.
 */
function CheckpointContent() {
    const asked = Number(useSearchParams().get('day'));
    const day = CHECKPOINTS.find((c) => c === asked) ?? CHECKPOINTS[0];
    const path = useLexicaStore((s) => s.path);
    const daysDone = useLexicaStore((s) => s.daysDone);
    const seeCheckpoint = useLexicaStore((s) => s.seeCheckpoint);
    const reached = path ? pathDays(path, daysDone).length >= day : false;

    useEffect(() => {
        if (reached && day !== 30) seeCheckpoint(day);
    }, [reached, day, seeCheckpoint]);

    if (!path || !reached) return <Shell><NotYet day={day} done={path ? pathDays(path, daysDone).length : null} /></Shell>;
    return <Shell>{day === 30 ? <FinalTest /> : <Weekly day={day} />}</Shell>;
}

function Shell({ children }: { children: React.ReactNode }) {
    return (
        <div className="min-h-screen bg-bg px-4 py-6">
            <div className="mx-auto max-w-xl space-y-5">{children}</div>
        </div>
    );
}

const INSIDE: Record<'week' | 'final', { color: string; title: string; hint: string }[]> = {
    week: [
        { color: C.people, title: 'Số từ đã Nhớ', hint: 'So với mục tiêu tới ngày đó' },
        { color: C.food, title: 'Từ hay sai nhất', hint: 'Ôn riêng được ngay' },
        { color: C.study, title: 'Bốn bước của từ', hint: 'Bao nhiêu từ ở mỗi bước' },
    ],
    final: [
        { color: C.love, title: 'Bài kiểm tra', hint: '30 từ lấy từ lộ trình này' },
        { color: C.people, title: 'Kết quả của 30 ngày', hint: 'Bao nhiêu từ ở mỗi bước' },
        { color: C.life, title: 'Ảnh để khoe', hint: 'Chia sẻ với bạn bè' },
    ],
};

/** A checkpoint opened early: the days left, one box each, and what waits there. `done` is null without a path. */
function NotYet({ day, done }: { day: number; done: number | null }) {
    const n = done ?? 0;
    return (
        <div data-testid="checkpoint-ahead" className="space-y-5">
            <SectionHero
                wide
                color={C.money}
                title={done === null ? `Mốc ngày ${day}` : `Còn ${day - n} ngày`}
                hint={done === null ? 'Bắt đầu lộ trình 30 ngày để tới mốc này.' : day === PATH_DAYS ? 'nữa là về đích.' : `nữa là tới mốc ngày ${day}.`}
                back="Lộ trình"
                fallback="/path"
                art={<Emblem pose={n > 0 ? 'chao' : 'nghi'} className="-mt-10 h-[84px] w-[84px]" />}
            >
                <div role="img" aria-label={`Đã học ${n}/${day} ngày`} className={`mt-5 grid gap-1.5 ${day === PATH_DAYS ? 'grid-cols-10' : 'grid-cols-7'}`}>
                    {Array.from({ length: day }, (_, i) => (
                        <span key={i} className={`flex aspect-square items-center justify-center border-2 border-[var(--on-block)] font-extrabold tabular-nums ${day === PATH_DAYS ? 'text-xs' : 'text-sm'} ${i === day - 1 ? 'rounded-md' : 'rounded-full'} ${i < n ? 'bg-[var(--on-block)] text-white' : i === day - 1 ? 'bg-accent' : 'bg-white'}`}>
                            {i + 1}
                        </span>
                    ))}
                </div>
            </SectionHero>
            <Link href={done === null ? '/path/setup' : '/'} className={buttonClass('primary', 'lg', 'w-full')}>
                {done === null ? 'Bắt đầu 30 ngày' : 'Học tiếp'}
            </Link>
            <section>
                <h2 className="mb-3 text-xl font-extrabold tracking-[-0.02em] text-ink">Tới đó bạn sẽ thấy</h2>
                <ul className="lx-hard divide-y-2 divide-[var(--outline)] overflow-hidden rounded-[24px] bg-surface">
                    {INSIDE[day === PATH_DAYS ? 'final' : 'week'].map((x) => (
                        <li key={x.title} className="flex items-stretch">
                            <span className="w-4 shrink-0 border-r-2 border-[var(--outline)]" style={{ background: x.color }} />
                            <span className="px-3.5 py-3">
                                <b className="block font-extrabold leading-tight text-ink">{x.title}</b>
                                <span className="text-sm text-muted">{x.hint}</span>
                            </span>
                        </li>
                    ))}
                </ul>
            </section>
        </div>
    );
}

function Weekly({ day }: { day: number }) {
    const path = useLexicaStore((s) => s.path)!;
    const journeys = useLexicaStore((s) => s.journeys);
    const cardProgress = useLexicaStore((s) => s.cardProgress);
    const startMs = Date.parse(`${path.startDate}T00:00:00`);
    const inPath = useMemo(() => new Set(Object.keys(journeys).filter((id) => journeys[id].understoodAt >= startMs)), [journeys, startMs]);
    const counts = countSteps(journeys, inPath);
    const expected = expectedBy(path.pace, day, branchSize(path.branch));
    const pct = expected.nho > 0 ? Math.round((counts.nho / expected.nho) * 100) : 100;
    const missed = mostMissed(cardProgress).filter((id) => getCard(id));

    return (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} data-testid="checkpoint" className="space-y-5">
            <SectionHero
                color={C.money}
                title={`${counts.nho} từ`}
                hint={`đã Nhớ sau ${day} ngày`}
                back="Lộ trình"
                fallback="/path"
                art={<Emblem pose={pct >= 90 ? 'dung' : 'nghi'} className="h-28 w-28" />}
            >
                {expected.nho > 0 && (
                    <>
                        <div className="mt-4 h-5 overflow-hidden rounded-full border-2 border-[var(--on-block)] bg-white" role="progressbar" aria-valuenow={Math.min(100, pct)} aria-valuemin={0} aria-valuemax={100} aria-label="So với mục tiêu tới mốc này">
                            <div className="h-full bg-[var(--on-block)]" style={{ width: `${Math.min(100, pct)}%` }} />
                        </div>
                        <p className="mt-2 text-sm font-medium">
                            Mục tiêu tới mốc này là <b>{expected.nho} từ</b>. {pct >= 90 ? 'Bạn đang đi đúng nhịp.' : 'Một từ cần hai lần ôn cách nhau vài ngày mới tính là Nhớ, nên cứ giữ nhịp là đuổi kịp.'}
                        </p>
                    </>
                )}
            </SectionHero>
            {missed.length > 0 && (
                <section className="lx-hard rounded-[24px] p-4 text-[var(--on-block)]" style={{ background: C.food }}>
                    <h2 className="text-xl font-extrabold tracking-[-0.02em]">{missed.length} từ hay sai nhất</h2>
                    <ul className="mt-3 flex flex-wrap gap-1.5">
                        {missed.map((id) => (
                            <li key={id} className="rounded-lg border-2 border-[var(--on-block)] bg-white px-2 py-0.5 text-sm font-bold lowercase">{getCard(id)?.word}</li>
                        ))}
                    </ul>
                    <Link href={`/review?ids=${missed.join(',')}`} className={buttonClass('primary', 'lg', 'mt-4 w-full')}>
                        Ôn {missed.length} từ này
                    </Link>
                </section>
            )}
            <div>
                <StepList counts={counts} />
                <p className="mt-2 px-1 text-xs text-muted">Chỉ tính từ học trong lộ trình này ({BRANCH_LABEL[path.branch]}).</p>
            </div>
            {day === 14 && <Day14PlusCard remembered={counts.nho} />}
            <Link href="/" className={buttonClass(missed.length > 0 ? 'secondary' : 'primary', 'lg', 'w-full')}>
                Học tiếp
            </Link>
        </motion.div>
    );
}

function FinalTest() {
    const path = useLexicaStore((s) => s.path)!;
    const journeys = useLexicaStore((s) => s.journeys);
    const finishPath = useLexicaStore((s) => s.finishPath);
    const startMs = Date.parse(`${path.startDate}T00:00:00`);
    const [words] = useState(() => finalTestWords(journeys, startMs, PATH_DAYS, startMs % 9973));
    const questions = useMemo(() => {
        const pool = getAllCards().map((c) => c.translationHint);
        return words
            .map((id, i) => {
                const card = getCard(id);
                if (!card) return null;
                const others = pool.filter((m) => m !== card.translationHint);
                const picks = [0, 1, 2].map((k) => others[(i * 31 + k * 97 + id.length) % others.length]);
                const options = [...new Set([card.translationHint, ...picks])];
                const rot = i % options.length;
                return { id, word: card.word, answer: card.translationHint, options: [...options.slice(rot), ...options.slice(0, rot)] };
            })
            .filter((q): q is NonNullable<typeof q> => q !== null);
    }, [words]);
    const [index, setIndex] = useState(0);
    const [picked, setPicked] = useState<string | null>(null);
    const [right, setRight] = useState(0);

    if (path.finished) return <FinalResult />;
    if (questions.length < 5) {
        return (
            <>
                <SectionHero color={C.love} title="Chưa đủ từ" hint="Học thêm vài từ trong lộ trình này rồi quay lại làm bài kiểm tra nhé." back="Lộ trình" fallback="/path" art={<Emblem pose="nghi" className="h-24 w-24" />} />
                <Link href="/" className={buttonClass('primary', 'lg', 'w-full')}>
                    Học tiếp
                </Link>
            </>
        );
    }
    const q = questions[index];
    const answer = (o: string) => {
        if (picked) return;
        setPicked(o);
        const ok = o === q.answer;
        if (ok) setRight((r) => r + 1);
        setTimeout(() => {
            if (index + 1 >= questions.length) {
                finishPath({ date: new Date().toISOString().slice(0, 10), score: right + (ok ? 1 : 0), total: questions.length, counts: countSteps(useLexicaStore.getState().journeys) });
            } else {
                setIndex(index + 1);
                setPicked(null);
            }
        }, 700);
    };

    return (
        <div data-testid="final-test" className="space-y-4">
            <BackLink label="Lộ trình" fallback="/path" className="-mx-2 -mt-2 block p-2 text-sm font-bold text-ink" />
            <div className="flex items-center gap-3 text-sm font-extrabold text-ink">
                <div className="h-4 flex-1 overflow-hidden rounded-full border-2 border-[var(--outline)] bg-surface">
                    <div className="h-full bg-ink transition-[width]" style={{ width: `${(index / questions.length) * 100}%` }} />
                </div>
                <span className="tabular-nums">
                    {index + 1}/{questions.length}
                </span>
            </div>
            <section className="lx-hard flex min-h-44 flex-col justify-between gap-4 rounded-[28px] p-5 text-[var(--on-block)]" style={{ background: C.love }}>
                <p className="text-sm font-bold">Kiểm tra về đích: từ này nghĩa là gì?</p>
                <h1 className="font-extrabold lowercase leading-none tracking-[-0.04em] [overflow-wrap:anywhere]" style={{ fontSize: q.word.length > 12 ? 34 : 46 }}>{q.word}</h1>
            </section>
            <div className="space-y-2.5">
                {q.options.map((o) => (
                    <Option key={o} disabled={!!picked} onClick={() => answer(o)} state={!picked ? 'idle' : o === q.answer ? 'right' : o === picked ? 'wrong' : 'faded'}>
                        {o}
                    </Option>
                ))}
            </div>
        </div>
    );
}

function FinalResult() {
    const path = useLexicaStore((s) => s.path)!;
    const f = path.finished!;
    return (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} data-testid="final-result" className="space-y-5">
            <SectionHero color={C.love} title={`${f.score}/${f.total}`} hint={finishLine(f.counts)} back="Lộ trình" fallback="/path" art={<Emblem pose="dung" className="h-32 w-32" />} />
            <StepList counts={f.counts} />
            <Link href="/path/setup?next=1" className={buttonClass('primary', 'lg', 'w-full')}>
                Lộ trình mới
            </Link>
            <div className="grid grid-cols-2 gap-2.5">
                <button onClick={() => void sharePathImage({ counts: f.counts, branch: BRANCH_LABEL[path.branch], score: f.score, total: f.total })} className={buttonClass('secondary')}>
                    <Share2 className="h-4 w-4" /> Chia sẻ
                </button>
                <Link href="/path" className={buttonClass('secondary')}>
                    Xem lộ trình
                </Link>
            </div>
        </motion.div>
    );
}

export default function CheckpointPage() {
    return (
        <Suspense fallback={<div className="min-h-screen bg-bg" />}>
            <CheckpointContent />
        </Suspense>
    );
}
