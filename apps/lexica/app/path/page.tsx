'use client';

import Link from 'next/link';
import { useMemo } from 'react';
import { Share2 } from 'lucide-react';
import { useLexicaStore } from '../store/lexicaStore';
import { Emblem } from '../components/brand/Emblem';
import PaceNudge from '../components/PaceNudge';
import StepList from '../components/StepList';
import { buttonClass } from '../components/ui';
import { BlockTile, TileText } from '../components/ui/BlockTile';
import { SectionHero } from '../components/ui/SectionHero';
import { TOPIC_BLOCK as C } from '../lib/brand';
import { BRANCH_LABEL, CHECKPOINTS, currentDay, expectedBy, pathCells, pathDays, PATH_DAYS, shareOfExpected } from '../lib/journey/path';
import { branchSize } from '../lib/journey/talkLeft';
import { countLived, countSteps, type StepCounts } from '../lib/journey/steps';
import { localDate } from '../lib/engagement/ghost';
import { levelDef } from '../lib/levels';
import { sharePathImage } from '../lib/engagement/shareCard';

/**
 * "Lộ trình" (docs/LEXICA_DIRECTION.md): 30 days, the checkpoints, and the
 * four numbers over time against what the pace promises.
 */
export default function PathPage() {
    const path = useLexicaStore((s) => s.path);
    const daysDone = useLexicaStore((s) => s.daysDone);
    const history = useLexicaStore((s) => s.stepHistory);
    const journeys = useLexicaStore((s) => s.journeys);

    if (!path) {
        return (
            <div className="min-h-screen bg-bg px-4 py-6">
                <div className="mx-auto max-w-xl space-y-5">
                    <SectionHero color={C.study} title="Lộ trình" hint="Bạn chưa bắt đầu. 30 ngày, mỗi ngày một phiên ngắn." fallback="/me" art={<Emblem pose="co" className="h-28 w-28" />} />
                    <Link href="/path/setup" className={buttonClass('primary', 'lg', 'w-full')}>
                        Bắt đầu 30 ngày
                    </Link>
                </div>
            </div>
        );
    }

    const today = localDate();
    const day = currentDay(path, daysDone, today);
    const done = pathDays(path, daysDone);
    const cells = pathCells(path, daysDone, today);
    const expected = expectedBy(path.pace, done.length, branchSize(path.branch));
    const counts = countSteps(journeys);
    const lived = countLived(journeys);
    const share = shareOfExpected(counts.nho, expected.nho);

    return (
        <div className="min-h-screen bg-bg px-4 py-6">
            <div className="mx-auto max-w-xl space-y-5">
                <SectionHero
                    color={C.study}
                    title={path.finished ? 'Về đích' : `Ngày ${day}`}
                    hint={`${BRANCH_LABEL[path.branch]} · ${levelDef(path.level).label} · ${path.pace ? `${path.pace} từ mỗi ngày` : 'đang duy trì'}`}
                    fallback="/me"
                    art={<Emblem pose={path.finished ? 'dung' : 'co'} className="h-24 w-24" />}
                >
                    <ol data-testid="path-days" className="mt-5 grid grid-cols-10 gap-1.5" aria-label={`${PATH_DAYS} ngày`}>
                        {cells.map((c, i) => {
                            const n = i + 1;
                            const mark = (CHECKPOINTS as readonly number[]).includes(n);
                            return (
                                <li
                                    key={n}
                                    aria-label={`Ngày ${n}${mark ? ', mốc' : ''}${c === 'done' ? ', đã học' : c === 'today' ? ', hôm nay' : ''}`}
                                    className={`flex aspect-square items-center justify-center border-2 border-[var(--on-block)] text-xs font-extrabold tabular-nums ${mark ? 'rounded-md' : 'rounded-full'} ${c === 'done' ? 'bg-[var(--on-block)] text-white' : c === 'today' ? 'bg-accent' : mark ? 'bg-white' : ''}`}
                                >
                                    {n}
                                </li>
                            );
                        })}
                    </ol>
                    <p className="mt-3 text-sm font-medium">Ô vuông là mốc. Bỏ một ngày thì lộ trình dời theo, không mất gì.</p>
                </SectionHero>

                <PaceNudge />

                {path.finished && (
                    <section className="lx-hard relative overflow-hidden rounded-[24px] p-5 text-[var(--on-block)]" style={{ background: C.love }}>
                        <p className="text-sm font-bold">Kiểm tra về đích</p>
                        <p className="mt-1 text-[52px] font-extrabold leading-none tracking-[-0.05em] tabular-nums">
                            {path.finished.score}/{path.finished.total}
                        </p>
                        <div className="mt-4 grid gap-2.5">
                            <Link href="/path/setup?next=1" className={buttonClass('primary', 'lg')}>
                                Lộ trình mới
                            </Link>
                            <div className="grid grid-cols-2 gap-2.5">
                                <button onClick={() => void sharePathImage({ counts: path.finished!.counts, branch: BRANCH_LABEL[path.branch], score: path.finished!.score, total: path.finished!.total })} className={buttonClass('secondary')}>
                                    <Share2 className="h-4 w-4" /> Chia sẻ
                                </button>
                                <MaintainButton />
                            </div>
                        </div>
                    </section>
                )}

                {path.pace > 0 && (
                    <section className="lx-hard rounded-[24px] p-4 text-[var(--on-block)]" style={{ background: C.people }}>
                        <div className="flex items-end justify-between gap-3">
                            <p>
                                <span className="block text-sm font-bold">Từ đã Nhớ</span>
                                <span className="text-[40px] font-extrabold leading-none tracking-[-0.045em] tabular-nums">{counts.nho}</span>
                            </p>
                            <p className="text-right text-sm font-medium">
                                {expected.nho > 0 && (
                                    <>
                                        Tới hôm nay nên có <b>{expected.nho}</b>
                                        <br />
                                    </>
                                )}
                                Về đích: <b>{expected.goal}</b>
                            </p>
                        </div>
                        <div className="mt-3 h-5 overflow-hidden rounded-full border-2 border-[var(--on-block)] bg-white" role="progressbar" aria-valuenow={share} aria-valuemin={0} aria-valuemax={100} aria-label="So với mục tiêu tới hôm nay">
                            <div className="h-full bg-[var(--on-block)]" style={{ width: `${share}%` }} />
                        </div>
                    </section>
                )}

                <StepList counts={counts} />
                {lived > 0 && (
                    <p data-testid="lived-count" className="px-1 text-sm text-muted">
                        <b className="text-ink">{lived}</b> từ đã dùng thật ngoài đời
                    </p>
                )}

                <Chart history={history} start={path.startDate} pace={path.pace} />

                <section>
                    <h2 className="mb-3 text-xl font-extrabold tracking-[-0.02em] text-ink">Các mốc</h2>
                    <div className="grid grid-cols-2 gap-3">
                        {CHECKPOINTS.map((c) => {
                            const title = c === PATH_DAYS ? 'Về đích' : `Ngày ${c}`;
                            if (done.length >= c) {
                                return (
                                    <BlockTile key={c} href={`/path/checkpoint?day=${c}`} color={c === PATH_DAYS ? C.love : C.money} className="min-h-[88px] items-end px-4 py-3">
                                        <TileText small title={title} hint={c === PATH_DAYS && !path.finished ? 'Làm bài kiểm tra' : 'Xem lại'} />
                                    </BlockTile>
                                );
                            }
                            return (
                                <div key={c} className="flex min-h-[88px] items-end rounded-[24px] border-2 border-dashed border-line-strong px-4 py-3 text-muted">
                                    <TileText small title={title} hint={`còn ${c - done.length} ngày`} />
                                </div>
                            );
                        })}
                    </div>
                </section>
            </div>
        </div>
    );
}

function MaintainButton() {
    const path = useLexicaStore((s) => s.path);
    const setPath = useLexicaStore((s) => s.setPath);
    if (!path) return null;
    const on = path.pace === 0;
    return (
        <button
            onClick={() => setPath({ ...path, pace: on ? 10 : 0 })}
            className={buttonClass('secondary')}
            title="Chỉ ôn và đọc, không thêm từ mới"
        >
            {on ? 'Học từ mới lại' : 'Chỉ ôn'}
        </button>
    );
}

/** Nhớ and Dùng since the start of the path, with the pace's Nhớ line dashed. */
function Chart({ history, start, pace }: { history: Record<string, StepCounts>; start: string; pace: number }) {
    const points = useMemo(
        () =>
            Object.keys(history)
                .filter((d) => d >= start)
                .sort()
                .map((d) => ({ d, ...history[d] })),
        [history, start],
    );
    if (points.length < 2) return <p className="px-1 text-sm text-muted">Biểu đồ hiện từ ngày học thứ hai.</p>;
    const w = 600;
    const h = 180;
    // Scaled to what the pace asks by now, so the first weeks are not a flat line at the bottom.
    const max = Math.max(pace * points.length, ...points.map((p) => p.nho), 1) * 1.15;
    const x = (i: number) => (i / (points.length - 1)) * w;
    const y = (v: number) => h - (v / max) * h;
    const line = (key: 'nho' | 'dung' | 'hieu') => points.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(p[key]).toFixed(1)}`).join(' ');
    return (
        <section aria-label="Tiến độ theo ngày" className="lx-hard rounded-[24px] p-4 text-[var(--on-block)]" style={{ background: C.life }}>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm font-bold">
                <span className="flex items-center gap-1.5"><span className="h-1 w-4 rounded-full bg-[var(--on-block)]" />Nhớ</span>
                <span className="flex items-center gap-1.5"><span className="h-2 w-4 rounded-full border-[1.5px] border-[var(--on-block)] bg-white" />Dùng</span>
                <span className="flex items-center gap-1.5"><span className="w-4 border-t-2 border-dashed border-[var(--on-block)]" />Mục tiêu Nhớ</span>
            </div>
            <svg viewBox={`0 -6 ${w} ${h + 12}`} className="mt-3 h-40 w-full overflow-visible" preserveAspectRatio="none" role="img" aria-label="Số từ Nhớ và Dùng theo ngày" fill="none" stroke="var(--on-block)" strokeLinecap="round" strokeLinejoin="round">
                <line x1="0" y1={h} x2={w} y2={h} strokeWidth="2" vectorEffect="non-scaling-stroke" />
                {pace > 0 && <line x1="0" y1={h} x2={w} y2={y(pace * points.length)} strokeDasharray="5 6" strokeWidth="2" vectorEffect="non-scaling-stroke" />}
                <path d={line('dung')} strokeWidth="7" vectorEffect="non-scaling-stroke" />
                <path d={line('dung')} strokeWidth="3.5" stroke="#FFFFFF" vectorEffect="non-scaling-stroke" />
                <path d={line('nho')} strokeWidth="4" vectorEffect="non-scaling-stroke" />
            </svg>
        </section>
    );
}
