'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ChevronRight, Settings, Sparkles } from 'lucide-react';
import { useLexicaStore } from '../store/lexicaStore';
import { hardWords } from '../lib/engagement/hard';
import { localDate } from '../lib/engagement/ghost';
import { pathCells, PATH_DAYS } from '../lib/journey/path';
import { countLived, countSteps, STEP_HINT, STEP_LABEL, STEPS } from '../lib/journey/steps';
import { levelDef } from '../lib/levels';
import { CORTEX_HUB_URL } from '../lib/cortexConfig';
import { TOPIC_BLOCK as C } from '../lib/brand';
import AccountCard from '../components/AccountCard';
import { Emblem } from '../components/brand/Emblem';
import { BlockTile, ScreenTitle, TileText } from '../components/ui/BlockTile';
import { useFeatureTier } from '../hooks/useFeatureTier';
import { nextTierHint } from '../lib/tiers';
import { readCachedClasses } from '../lib/classes';
import { cachedPlus, formatDate, myPlus, usePlusOpen, type PlusStatus } from '../lib/plus';
import { useAuth } from '../context/AuthContext';

/**
 * "Tôi": the learner's card (level, words, the four numbers), then the places
 * about them as tiles (path, album, score, buddy, class), then quiet rows.
 * Settings live on /settings (issue #146).
 */
export default function MePage() {
    const cardProgress = useLexicaStore((s) => s.cardProgress);
    const hardCount = hardWords(cardProgress).length;
    const { user } = useAuth();
    // Tiles appear by feature tier (lib/tiers.ts); a class joined by code shows at once
    const { tier, days, words } = useFeatureTier();
    const [inClass] = useState(() => typeof window !== 'undefined' && readCachedClasses().length > 0);
    const hint = nextTierHint(tier, days, words);
    const showClass = tier >= 2 || inClass;

    return (
        <div className="min-h-screen bg-bg px-4 py-5">
            <div className="mx-auto max-w-xl space-y-4">
                <div className="flex items-center justify-between">
                    <ScreenTitle>Tôi</ScreenTitle>
                    <Link href="/settings" aria-label="Cài đặt" title="Cài đặt" className="lx-soft grid h-11 w-11 place-items-center rounded-[14px] bg-surface text-ink">
                        <Settings className="h-5 w-5" />
                    </Link>
                </div>

                <LearnerCard />

                {/* Signed out, progress can be lost: say so near the top. Signed in, it is only a status. */}
                {!user && <AccountCard />}

                <div className="grid grid-cols-2 gap-3 empty:hidden">
                    {tier >= 1 && <PathTile />}
                    {tier >= 2 && (
                        <BlockTile href="/learned?view=album" color={C.work} className="min-h-[106px] items-end px-4 py-3.5">
                            <TileText small title="Album" />
                            <span aria-hidden className="absolute right-4 top-3.5 flex">
                                {([[C.money, -10], [C.food, 2], [C.people, 13]] as const).map(([color, r], i) => (
                                    <span key={color} className={`h-11 w-8 rounded-lg border-2 border-[var(--on-block)] ${i ? '-ml-4' : ''}`} style={{ background: color, transform: `rotate(${r}deg)` }} />
                                ))}
                            </span>
                        </BlockTile>
                    )}
                    {tier >= 1 && <ScoreTile tall={tier < 2} />}
                    {tier >= 1 && (
                        <BlockTile href="/buddy" color={C.people} className="col-span-2 min-h-[96px] items-center justify-between gap-3 px-4 py-3.5">
                            <TileText title="Bạn học" hint="Giữ chuỗi đôi, thách đấu, gửi quà từ vựng" />
                            <span aria-hidden className="flex shrink-0">
                                {[C.love, C.money, C.work].map((color, i) => (
                                    <span key={color} className={`grid h-11 w-11 place-items-center rounded-full border-2 border-[var(--on-block)] ${i ? '-ml-3' : ''}`} style={{ background: color }}>
                                        <svg viewBox="0 0 24 24" className="h-7 w-7"><path d="M8 10v1M16 10v1M8 15q4 4 8 0" fill="none" stroke="var(--on-block)" strokeWidth="2.6" strokeLinecap="round" /></svg>
                                    </span>
                                ))}
                            </span>
                        </BlockTile>
                    )}
                    {showClass && (
                        <BlockTile href="/class" color={C.social} className="col-span-2 h-[58px] items-center px-4">
                            <TileText small title="Lớp học" />
                        </BlockTile>
                    )}
                </div>

                <section className="divide-y divide-line border-b border-line">
                    <PlusRow />
                    {tier >= 1 && hardCount > 0 && <Row href="/review?hard=1" title="Từ khó của bạn" hint={`${hardCount} từ`} />}
                    {tier >= 1 && <Row href="/stats" title="Thống kê" />}
                    <Row href="/guide" title="Lexica có gì" />
                    {CORTEX_HUB_URL && <Row href={CORTEX_HUB_URL} title="Về Cortex" hint="Giáo viên, trung tâm và các app khác" />}
                    <Row href="/feedback?from=/me" title="Góp ý và báo lỗi" />
                </section>

                {user && <AccountCard />}

                {hint && (
                    <section data-testid="tier-more" className="lx-soft rounded-[18px] bg-surface p-4 space-y-3">
                        <p className="flex items-center gap-2 text-sm font-semibold text-ink">
                            <Sparkles className="w-4 h-4 text-accent" /> Còn nhiều thứ khác
                        </p>
                        <p className="text-sm text-muted">{hint} Lexica mở dần để mấy ngày đầu bạn chỉ cần lo một việc: học.</p>
                        <button
                            data-testid="tier-unlock"
                            onClick={() => useLexicaStore.getState().unlockAllFeatures()}
                            className="lx-soft h-10 px-4 rounded-xl bg-surface-2 text-sm font-medium text-ink hover:border-line-strong"
                        >
                            Hiện mọi tính năng
                        </button>
                    </section>
                )}

                <p className="flex justify-center gap-4 text-xs text-subtle">
                    <Link href="/privacy" className="hover:text-ink">Chính sách riêng tư</Link>
                    <Link href="/terms" className="hover:text-ink">Điều khoản</Link>
                </p>
            </div>
        </div>
    );
}

/** The learner's card: level, how many words are understood, and the four numbers. */
function LearnerCard() {
    const journeys = useLexicaStore((s) => s.journeys);
    const level = useLexicaStore((s) => s.selectedLevel);
    const c = countSteps(journeys);
    const lived = countLived(journeys);
    return (
        <section className="lx-hard relative overflow-hidden rounded-[28px] text-[var(--on-block)]" style={{ background: C.love }}>
            <div className="flex min-h-[142px] flex-col items-start justify-between gap-3 py-4 pl-5 pr-[150px]">
                <Link href="/level-select" className="-my-2 inline-flex items-center gap-1 whitespace-nowrap py-2 text-sm font-bold underline underline-offset-4" aria-label="Trình độ, đổi">
                    {level && level !== 'all' ? `${levelDef(level).label} · ${levelDef(level).cefr}` : 'Mọi trình độ'}
                </Link>
                <h2 className="text-[34px] font-extrabold leading-[1.08] tracking-[-0.04em]">
                    {c.hieu > 0 ? <><span className="block whitespace-nowrap">{c.hieu} từ</span><span className="block whitespace-nowrap">đã hiểu</span></> : <><span className="block">Chào</span><span className="block whitespace-nowrap">bạn mới</span></>}
                </h2>
            </div>
            <Emblem pose={c.hieu > 0 ? 'dung' : 'chao'} className="pointer-events-none absolute right-2 top-1 h-[140px] w-[140px]" />
            <dl data-testid="step-numbers" className="relative grid grid-cols-4 divide-x-2 divide-[var(--on-block)] border-t-2 border-[var(--on-block)] bg-white">
                {STEPS.map((step) => (
                    <div key={step} title={STEP_HINT[step]} className={`flex flex-col-reverse items-center py-2.5 ${step === 'dung' ? 'bg-accent' : ''}`}>
                        <dt className="mt-0.5 text-[13px] font-bold">{STEP_LABEL[step]}</dt>
                        <dd className="text-[26px] font-extrabold leading-none">{c[step]}</dd>
                    </div>
                ))}
            </dl>
            {lived > 0 && <p data-testid="lived-count" className="relative border-t-2 border-[var(--on-block)] bg-white px-5 py-2 text-sm font-medium"><b>{lived}</b> từ đã dùng thật ngoài đời</p>}
        </section>
    );
}

/** The 30-day path as 30 dots: done, today, ahead. */
function PathTile() {
    const path = useLexicaStore((s) => s.path);
    const daysDone = useLexicaStore((s) => s.daysDone);
    const [today] = useState(() => localDate());
    const cells = path ? pathCells(path, daysDone, today) : Array.from({ length: PATH_DAYS }, () => 'ahead' as const);
    const done = cells.filter((x) => x === 'done').length;
    return (
        <BlockTile href="/path" color={C.study} className="row-span-2 min-h-[224px] flex-col justify-between gap-3 px-3.5 py-3.5">
            <TileText small title="Lộ trình 30 ngày" hint={`Xong ${done} ngày`} />
            <span aria-hidden className="grid w-full max-w-[200px] grid-cols-6 gap-[5px]">
                {cells.map((x, i) => (
                    <span key={i} className={`aspect-square rounded-full border-2 border-[var(--on-block)] ${x === 'done' ? 'bg-[var(--on-block)]' : x === 'today' ? 'bg-accent' : ''}`} />
                ))}
            </span>
        </BlockTile>
    );
}

function ScoreTile({ tall }: { tall: boolean }) {
    const lastScore = useLexicaStore((s) => s.placements[s.placements.length - 1]?.score ?? null);
    return (
        <BlockTile href="/score" color={C.money} className={`items-end px-4 py-3.5 ${tall ? 'row-span-2' : 'min-h-[106px]'}`}>
            <svg viewBox="0 0 60 34" className="absolute right-3.5 top-3.5 h-8 w-14" aria-hidden>
                <path d="M5 30a25 25 0 0 1 50 0M30 30 42 16" fill="none" stroke="var(--on-block)" strokeWidth="6" strokeLinecap="round" />
            </svg>
            <TileText small title="Điểm từ vựng" hint={lastScore ? String(lastScore) : 'Chưa thi'} />
        </BlockTile>
    );
}

/** "Gói của bạn": shown once Plus is on sale, or to someone who has it. Never a prompt to buy. */
function PlusRow() {
    const open = usePlusOpen();
    const { user } = useAuth();
    const [status, setStatus] = useState<PlusStatus | null>(() => (typeof window === 'undefined' ? null : cachedPlus()));
    useEffect(() => {
        if (!user) return;
        let live = true;
        void myPlus().then((s) => live && s && setStatus(s));
        return () => {
            live = false;
        };
    }, [user]);
    const has = Boolean(user && status?.plus && (status.until || status.via_class));
    if (!open && !has) return null;
    return (
        <Row
            href="/plus?from=me"
            title="Gói của bạn"
            hint={has ? (status!.until ? `Plus đến ${formatDate(status!.until)}` : 'Plus nhờ lớp của bạn') : 'Miễn phí'}
        />
    );
}

function Row({ href, title, hint }: { href: string; title: string; hint?: string }) {
    return (
        <Link href={href} className="flex min-h-12 items-center gap-3 px-0.5 text-[15px] font-bold text-ink">
            <span className="shrink-0 whitespace-nowrap">{title}</span>
            <span className="min-w-0 flex-1 truncate text-right text-[13px] font-medium text-muted">{hint}</span>
            <ChevronRight className="h-4 w-4 shrink-0 text-subtle" />
        </Link>
    );
}
