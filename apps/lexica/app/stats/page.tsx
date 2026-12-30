'use client';

import { LockedBadge, StreakBadge, WordBadge } from '../components/brand/Art';
import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import { capture } from '../lib/productAnalytics';
import { ArrowDown, ArrowUp } from 'lucide-react';
import { useLexicaStore } from '../store/lexicaStore';
import { getCard, useContentVersion } from '../lib/content/repository';
import { countSteps, STEP_HINT, STEP_LABEL, STEPS, type StepCounts } from '../lib/journey/steps';
import { localDate } from '../lib/engagement/ghost';
import { hardWords } from '../lib/engagement/hard';
import { hardToSay } from '../lib/pronunciation/drill';
import { buttonClass } from '../components/ui';
import StepList from '../components/StepList';
import { SectionHero } from '../components/ui/SectionHero';
import { Emblem } from '../components/brand/Emblem';
import { Flame } from '../components/brand/Decor';
import { STEP_COLOR, TOPIC_BLOCK as C } from '../lib/brand';
import StatsStory from '../components/StatsStory';
import { statsStory } from '../lib/statsStory';
import { actionsByDay, calendar, DAY_LABELS, dueForecast, intensity, stepSeries, weeks } from '../lib/stats';

/** Five shades of one colour, so a busier day really is darker. */
const CELL = ['var(--color-surface-2)', ...[30, 55, 80].map((p) => `color-mix(in srgb, ${C.food} ${p}%, var(--color-surface-2))`), C.food];
const H2 = 'text-xl font-extrabold tracking-[-0.02em] text-ink';
const CARD = 'lx-hard rounded-[24px] bg-surface p-4';
const dm = (date: string) => `${Number(date.slice(8))}/${Number(date.slice(5, 7))}`;

/**
 * "Thống kê" from what the learner really did (lib/stats.ts): this week
 * against the last, the four steps over 30 days, the days they studied,
 * the reviews coming up and the words that need attention. Settings live
 * at /settings.
 */
export default function StatsPage() {
    useContentVersion();
    const journeys = useLexicaStore((s) => s.journeys);
    const stepHistory = useLexicaStore((s) => s.stepHistory);
    const studyHistory = useLexicaStore((s) => s.studyHistory);
    const daysDone = useLexicaStore((s) => s.daysDone);
    const sightings = useLexicaStore((s) => s.sightings);
    const spokenAt = useLexicaStore((s) => s.spokenAt);
    const mySentences = useLexicaStore((s) => s.mySentences);
    const cardProgress = useLexicaStore((s) => s.cardProgress);
    const speakMisses = useLexicaStore((s) => s.speakMisses);
    const currentStreak = useLexicaStore((s) => s.currentStreak);
    const longestStreak = useLexicaStore((s) => s.longestStreak);
    const [now] = useState(() => Date.now());
    const today = localDate(now);

    const actions = useMemo(
        () => actionsByDay({ journeys, studyHistory, daysDone, sightings, spokenAt, mySentences }),
        [journeys, studyHistory, daysDone, sightings, spokenAt, mySentences],
    );
    const week = weeks(journeys, actions, today);
    const counts = countSteps(journeys);
    const series = stepSeries(stepHistory, counts, today);
    const cols = calendar(actions, today);
    const all = [...actions.values()];
    const due = dueForecast(cardProgress, now);
    const hard = hardWords(cardProgress).slice(0, 6);
    const hardSay = hardToSay(speakMisses).filter((h) => getCard(h.cardId)).slice(0, 6);
    const empty = Object.keys(journeys).length === 0;
    const learned = useLexicaStore((s) => s.learnedWords.size);
    const sum = (r: Record<string, number>) => Object.values(r).reduce((n, x) => n + x, 0);
    const story = statsStory({
        reachedNow: sum(week.now.reached),
        reachedBefore: sum(week.before.reached),
        activeNow: week.now.activeDays,
        activeBefore: week.before.activeDays,
        streak: currentStreak,
        longest: longestStreak,
        learned,
    });

    // Issue #215: does anyone open Thống kê, and do they scroll down to the badges?
    const sent = useRef(false);
    useEffect(() => {
        if (sent.current) return;
        sent.current = true;
        capture('stats_view', {
            empty,
            tone: story.tone,
            reached: story.reached ? `${story.reached.kind}_${story.reached.n}` : null,
            badges: shelfCount(longestStreak, learned),
            streak: currentStreak,
            learned,
        });
    });

    return (
        <div className="min-h-screen bg-bg px-4 py-6">
            <div className="mx-auto max-w-xl space-y-5">
                <SectionHero
                    color={C.life}
                    title="Thống kê"
                    hint={empty ? 'Chưa có gì để đếm. Hai huy hiệu đầu tiên đang chờ bạn.' : undefined}
                    back="Tôi"
                    fallback="/me"
                    art={<Emblem pose={empty ? 'chao' : story.tone === 'up' || story.reached ? 'dung' : 'nghi'} className="h-24 w-24" />}
                >
                    {empty ? <FirstBadges /> : <StatsStory story={story} />}
                </SectionHero>

                {empty ? (
                    <>
                        <Link href="/" className={buttonClass('primary', 'lg', 'w-full')}>
                            Học vài từ
                        </Link>
                        <section>
                            <h2 className={`${H2} mb-3`}>Mỗi từ đi qua bốn bước</h2>
                            <StepList counts={counts} />
                        </section>
                    </>
                ) : (
                    <>
                        <Shelf longest={longestStreak} learned={learned} />
                        <Week now={week.now} before={week.before} />
                        <Steps counts={counts} series={series} />
                        <section className={CARD}>
                            <div className="flex items-center justify-between gap-3">
                                <div>
                                    <h2 className={H2}>Chuỗi {currentStreak} ngày</h2>
                                    <p className="text-sm text-muted">Dài nhất {longestStreak} ngày</p>
                                </div>
                                <Flame className={`h-11 w-11 ${currentStreak > 0 ? '' : 'opacity-30 grayscale'}`} />
                            </div>
                            <div className="mt-3 flex gap-1.5">
                                <div className="grid grid-rows-7 gap-1 pr-1 text-[11px] font-bold text-muted">
                                    {DAY_LABELS.map((d, i) => (
                                        <span key={d} className="h-5 leading-5">
                                            {i % 2 === 0 ? d : ''}
                                        </span>
                                    ))}
                                </div>
                                <div className="grid grid-flow-col grid-rows-7 gap-1 flex-1" role="img" aria-label="Lịch ngày học 12 tuần qua">
                                    {cols.flat().map((c, i) =>
                                        c ? (
                                            <span key={c.date} title={`${dm(c.date)}: ${c.n > 0 ? `${c.n} hoạt động` : 'không học'}`} className={`h-5 rounded-md ${c.date === today ? 'ring-2 ring-ink' : ''}`} style={{ background: CELL[intensity(c.n, all)] }} />
                                        ) : (
                                            <span key={`x${i}`} className="h-5" />
                                        ),
                                    )}
                                </div>
                            </div>
                            <p className="mt-2.5 flex items-center justify-end gap-1 text-[11px] font-bold text-muted">
                                <span className="mr-auto">12 tuần qua</span>
                                Ít {CELL.map((c) => <span key={c} className="h-3.5 w-3.5 rounded" style={{ background: c }} />)} Nhiều
                            </p>
                        </section>
                        <Due due={due} />
                        {(hard.length > 0 || hardSay.length > 0) && (
                            <section className={`${CARD} space-y-5`}>
                                <h2 className={H2}>Từ cần chú ý</h2>
                                {hard.length > 0 && (
                                    <WordList title="Hay quên" href="/review?hard=1" action="Ôn riêng" items={hard.map((p) => ({ id: p.cardId, note: `sai ${p.wrongCount ?? 0} lần` }))} />
                                )}
                                {hardSay.length > 0 && (
                                    <WordList title="Khó nói" href="/speak" action="Luyện nói" items={hardSay.map((h) => ({ id: h.cardId, note: `chưa rõ ${h.misses} lần` }))} />
                                )}
                            </section>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}

/** Before the first word: the two badges nearest to a new learner, in colour, so the page shows what it will hold. */
function FirstBadges() {
    return (
        <ul data-testid="first-badges" className="mt-4 grid grid-cols-2 gap-2.5">
            <li className="flex flex-col items-center rounded-2xl border-2 border-[var(--on-block)] bg-white px-2 py-3 text-center font-extrabold leading-tight">
                <StreakBadge days={SHELF_DAYS[0]} className="mb-2 h-28 w-24" />
                Học {SHELF_DAYS[0]} ngày liền
            </li>
            <li className="flex flex-col items-center rounded-2xl border-2 border-[var(--on-block)] bg-white px-2 py-3 text-center font-extrabold leading-tight">
                <WordBadge words={SHELF_WORDS[0]} className="mb-2 h-28 w-24" />
                Học {SHELF_WORDS[0]} từ
            </li>
        </ul>
    );
}

function Week({ now, before }: { now: ReturnType<typeof weeks>['now']; before: ReturnType<typeof weeks>['before'] }) {
    return (
        <section className="lx-hard overflow-hidden rounded-[24px] text-[var(--on-block)]" style={{ background: C.people }}>
            <div className="p-4">
                <p className="text-sm font-bold">7 ngày qua</p>
                <p className="mt-1 text-[32px] font-extrabold leading-none tracking-[-0.04em]">Học {now.activeDays}/7 ngày</p>
                <Change now={now.activeDays} before={before.activeDays} unit="ngày" />
            </div>
            <dl className="grid grid-cols-4 divide-x-2 divide-[var(--on-block)] border-t-2 border-[var(--on-block)] bg-white text-center">
                {STEPS.map((s) => (
                    <div key={s} className="px-1 py-2.5" title={STEP_HINT[s]}>
                        <dt className="text-[13px] font-bold">{STEP_LABEL[s]}</dt>
                        <dd className="text-[24px] font-extrabold leading-tight tracking-[-0.03em]">+{now.reached[s]}</dd>
                        <dd className="whitespace-nowrap text-[11px] font-medium">trước +{before.reached[s]}</dd>
                    </div>
                ))}
            </dl>
        </section>
    );
}

function Change({ now, before, unit }: { now: number; before: number; unit: string }) {
    if (now === before) return null;
    const up = now > before;
    return (
        <p className="mt-2 flex items-center gap-1 text-sm font-bold">
            {up ? <ArrowUp className="h-4 w-4" /> : <ArrowDown className="h-4 w-4" />}
            {up ? 'Hơn' : 'Ít hơn'} tuần trước {Math.abs(now - before)} {unit}
        </p>
    );
}

/** Each step: the count now and a 30-day line, one small chart per step so each reads on its own scale. */
function Steps({ counts, series }: { counts: StepCounts; series: { date: string; counts: StepCounts }[] }) {
    const [hover, setHover] = useState<number | null>(null);
    return (
        <section className={CARD}>
            <h2 className={H2}>30 ngày qua</h2>
            <p className="mt-0.5 text-sm text-muted">Số từ đã tới mỗi bước. Chạm vào hình để xem từng ngày.</p>
            <div className="mt-4 space-y-4">
                {STEPS.map((s) => {
                    const ys = series.map((x) => x.counts[s]);
                    const max = Math.max(1, ...ys);
                    const pts = ys.map((y, i) => `${(i / (ys.length - 1)) * 100},${28 - (y / max) * 26}`).join(' ');
                    const gain = ys[ys.length - 1] - ys[0];
                    const at = hover ?? ys.length - 1;
                    return (
                        <div key={s} className="grid grid-cols-[4.5rem_1fr_3rem] items-center gap-3">
                            <div>
                                <p className="text-sm font-bold text-ink">{STEP_LABEL[s]}</p>
                                <p className="text-2xl font-extrabold leading-tight tracking-[-0.03em] text-ink tabular-nums">{hover === null ? counts[s] : ys[at]}</p>
                            </div>
                            <svg
                                viewBox="0 0 100 30"
                                preserveAspectRatio="none"
                                className="h-14 w-full overflow-visible"
                                onMouseLeave={() => setHover(null)}
                                onPointerMove={(e) => {
                                    const r = e.currentTarget.getBoundingClientRect();
                                    setHover(Math.max(0, Math.min(ys.length - 1, Math.round(((e.clientX - r.left) / r.width) * (ys.length - 1)))));
                                }}
                                role="img"
                                aria-label={`${STEP_LABEL[s]}: từ ${ys[0]} lên ${ys[ys.length - 1]} trong 30 ngày`}
                            >
                                <polygon points={`0,28 ${pts} 100,28`} fill={STEP_COLOR[s]} />
                                <line x1="0" y1="28" x2="100" y2="28" className="stroke-ink" strokeWidth="2" vectorEffect="non-scaling-stroke" />
                                <polyline points={pts} fill="none" className="stroke-ink" strokeWidth="2.5" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
                                {hover !== null && <line x1={(at / (ys.length - 1)) * 100} y1="0" x2={(at / (ys.length - 1)) * 100} y2="28" className="stroke-ink" strokeWidth="2" strokeDasharray="3 3" vectorEffect="non-scaling-stroke" />}
                            </svg>
                            <p className="text-right text-sm font-extrabold text-ink tabular-nums">{hover === null ? (gain > 0 ? `+${gain}` : '0') : dm(series[at].date)}</p>
                        </div>
                    );
                })}
            </div>
        </section>
    );
}

function Due({ due }: { due: { date: string; n: number }[] }) {
    const max = Math.max(1, ...due.map((d) => d.n));
    const total = due.reduce((n, d) => n + d.n, 0);
    return (
        <section className={CARD}>
            <div className="flex items-baseline justify-between gap-2">
                <h2 className={H2}>Cần ôn 7 ngày tới</h2>
                <span className="whitespace-nowrap text-sm font-bold text-muted">{total} lượt</span>
            </div>
            <div className="mt-4 grid h-36 grid-cols-7 items-end gap-2" role="img" aria-label={due.map((d) => `${dm(d.date)}: ${d.n}`).join(', ')}>
                {due.map((d, i) => (
                    <div key={d.date} className="flex h-full flex-col items-center justify-end gap-1" title={`${dm(d.date)}: ${d.n} từ`}>
                        <span className="text-sm font-extrabold text-ink tabular-nums">{d.n > 0 ? d.n : ''}</span>
                        <div className="w-full max-w-10 rounded-t-lg border-2 border-b-0 border-[var(--outline)]" style={{ height: `${d.n > 0 ? Math.max(10, (d.n / max) * 92) : 2}px`, background: i === 0 ? C.love : C.study }} />
                        <span className="whitespace-nowrap text-[11px] font-bold text-muted">{i === 0 ? 'Nay' : dm(d.date)}</span>
                    </div>
                ))}
            </div>
            {due[0].n > 0 && (
                <Link href="/review" className={buttonClass('primary', 'lg', 'mt-4 w-full')}>
                    Ôn {due[0].n} từ hôm nay
                </Link>
            )}
        </section>
    );
}

function WordList({ title, href, action, items }: { title: string; href: string; action: string; items: { id: string; note: string }[] }) {
    return (
        <div>
            <div className="flex items-center justify-between">
                <h3 className="font-extrabold text-ink">{title}</h3>
                <Link href={href} className={buttonClass('secondary', 'sm')}>
                    {action}
                </Link>
            </div>
            <ul className="mt-2 flex flex-wrap gap-1.5">
                {items.map((w) => (
                    <li key={w.id} className="rounded-lg border-2 border-[var(--outline)] bg-surface px-2 py-0.5 text-sm font-bold text-ink" title={getCard(w.id)?.translationHint}>
                        {getCard(w.id)?.word.toLowerCase()} <span className="text-xs font-medium text-muted">{w.note}</span>
                    </li>
                ))}
            </ul>
        </div>
    );
}

const SHELF_DAYS = [3, 7, 14, 30, 100];
const SHELF_WORDS = [10, 50, 100, 500, 1000];

/** Kệ huy hiệu: every streak and word milestone, earned ones in colour, the rest locked with how far they are. */
/** How many shelf badges are earned (also sent with `stats_view`). */
function shelfCount(longest: number, learned: number): number {
    return SHELF_DAYS.filter((n) => longest >= n).length + SHELF_WORDS.filter((n) => learned >= n).length;
}

function Shelf({ longest, learned }: { longest: number; learned: number }) {
    const ref = useRef<HTMLElement>(null);
    useEffect(() => {
        const el = ref.current;
        if (!el || typeof IntersectionObserver === 'undefined') return;
        const io = new IntersectionObserver((entries) => {
            if (!entries.some((e) => e.isIntersecting)) return;
            capture('stats_shelf_seen', { badges: shelfCount(longest, learned) });
            io.disconnect();
        }, { threshold: 0.5 });
        io.observe(el);
        return () => io.disconnect();
        // Once per visit: later store changes should not send it again.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    const items = [
        ...SHELF_DAYS.map((n) => ({ key: `d${n}`, got: longest >= n, art: <StreakBadge days={n} className="h-full w-full" />, hint: `còn ${n - longest} ngày`, label: `Chuỗi ${n} ngày` })),
        ...SHELF_WORDS.map((n) => ({ key: `w${n}`, got: learned >= n, art: <WordBadge words={n} className="h-full w-full" />, hint: `còn ${n - learned} từ`, label: `${n} từ` })),
    ];
    const got = shelfCount(longest, learned);
    return (
        <section ref={ref} data-testid="badge-shelf" className={CARD}>
            <div className="flex items-baseline justify-between gap-2">
                <h2 className={H2}>Kệ huy hiệu</h2>
                <span className="text-sm font-bold text-muted">
                    {got}/{items.length}
                </span>
            </div>
            <ul className="mt-3 grid grid-cols-5 gap-2">
                {items.map((i) => (
                    <li key={i.key} className="aspect-[6/7]" title={i.got ? i.label : `${i.label}: ${i.hint}`}>
                        {i.got ? i.art : <LockedBadge className="h-full w-full" label={`${i.label}, chưa có`} />}
                    </li>
                ))}
            </ul>
        </section>
    );
}
