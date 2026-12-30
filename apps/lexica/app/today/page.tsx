'use client';

import { Button } from '../components/ui';
import { BlockTile, TileText } from '../components/ui/BlockTile';
import { TOPIC_BLOCK } from '../lib/brand';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Flame, Hammer, LayoutGrid, Sparkles } from 'lucide-react';
import { useLexicaStore } from '../store/lexicaStore';
import { useSoundEffects } from '../hooks/useSoundEffects';
import { HAPTIC, vibrate } from '../lib/engagement/haptics';
import { DUR, EASE } from '../lib/motion';
import { useTodayPlan } from '../hooks/useTodayPlan';
import { STAGE_LABEL, stepDelta, type Stage } from '../lib/journey/today';
import { countSteps } from '../lib/journey/steps';
import { BRANCH_LABEL, currentDay, dueCheckpoint, PATH_DAYS } from '../lib/journey/path';
import { localDate } from '../lib/engagement/ghost';
import { getAlbumCards, getCard, getCurrentDrop, getPassage, useContentVersion } from '../lib/content/repository';
import { canRetryReading, generatedReading, readingFailureText, ReadingError, wordsIn, type ReadingFailure } from '../lib/content/generated';
import type { Passage } from '../lib/content/passages';
import { buildSets } from '../lib/engagement/collection';
import { nearestSet, type LuckyReward } from '../lib/engagement/session';
import { useEconomy } from '../lib/engagement/economy';
import { capture } from '../lib/productAnalytics';
import ReviewSession from '../components/ReviewSession';
import SwipeDeck from '../components/SwipeDeck';
import PassageReader from '../components/PassageReader';
import QuoteMeet from '../components/QuoteMeet';
import { ListenStage } from '../play/scenes/Scene';
import type { SceneKind } from '../lib/games/scenes';
import SpeakDrill from '../components/SpeakDrill';
import StepNumbers from '../components/StepNumbers';
import InstallCard from '../components/InstallCard';
import SaveProgressCard from '../components/SaveProgressCard';
import { ExpiryPlusCard } from '../components/PlusCard';
import PledgeCard from '../components/PledgeCard';
import { useFeatureTier } from '../hooks/useFeatureTier';
import RecapHero from '../components/RecapHero';
import ReviewOffer from '../components/ReviewOffer';
import { classWordsToQueue } from '../lib/classes';

/** What a stage works on, fixed when the stage starts so answers don't reshuffle it. */
type Frozen =
    | { stage: 'review'; ids: string[]; /** Asked first ("Ôn nhanh" or "Để mai"): the learner opened the day with new words. */ offer: boolean; due: number }
    | { stage: 'learn'; size: number }
    | { stage: 'listen'; scene: SceneKind }
    | { stage: 'read'; passageId: string | null; generate: string[] | null; fallbackId: string | null; quoteWord: string | null }
    | { stage: 'speak'; ids: string[] };

/**
 * "Hôm nay" (docs/LEXICA_DIRECTION.md): Ôn → Học → Nghe → Đọc → Nói in one run,
 * each stage moving words one step, then a recap with the four numbers and
 * the rewards. Leaving midway keeps what is done; the Home card resumes it.
 */
export default function TodayPage() {
    useContentVersion();
    const picks = useTodayPlan();
    const { plan } = picks;
    const startToday = useLexicaStore((s) => s.startToday);
    const startExtraRound = useLexicaStore((s) => s.startExtraRound);
    const setTodayFirst = useLexicaStore((s) => s.setTodayFirst);
    const putOffReview = useLexicaStore((s) => s.putOffReview);
    const finishStage = useLexicaStore((s) => s.finishStage);
    const completeToday = useLexicaStore((s) => s.completeToday);
    const path = useLexicaStore((s) => s.path);
    const daysDone = useLexicaStore((s) => s.daysDone);
    const [frozen, setFrozen] = useState<Frozen | null>(null);
    const { levelUp } = useSoundEffects();
    // The first stage paints at once (it is what LCP measures); later ones fade in.
    const [stageShown, setStageShown] = useState(false);
    const soundOn = useLexicaStore((s) => s.soundEnabled);
    const [lucky, setLucky] = useState<LuckyReward[]>([]);
    const [firstDay] = useState(() => useLexicaStore.getState().daysDone.length === 0);
    const started = useRef(false);

    // Open today's log, then enter the next stage with its words fixed.
    useEffect(() => {
        if (!started.current) {
            started.current = true;
            // "Học thêm" (?more=1) after the day's session: another round of the stages.
            const more = new URLSearchParams(window.location.search).get('more') === '1';
            if (more && plan.complete) startExtraRound();
            else startToday();
            // New words first: chosen on Home, or "Học thêm" tapped before today's session.
            const first = new URLSearchParams(window.location.search).get('first');
            if (first === 'learn' || first === 'review') setTodayFirst(first);
            else if (more && !plan.complete) setTodayFirst('learn');
            capture('today_start', { next: plan.next ?? 'done', more });
        }
    }, [startToday, startExtraRound, setTodayFirst, plan.next, plan.complete]);

    useEffect(() => {
        if (frozen || !plan.next) return;
        const stage = plan.next;
        const t = setTimeout(() => {
            if (stage === 'learn') {
                // Words a class assigned come first, then a fresh deck for the session.
                useLexicaStore.getState().queueCards(classWordsToQueue());
                useLexicaStore.getState().loadNewDeck();
            }
            setFrozen(
                stage === 'review'
                    ? { stage, ids: picks.reviewIds, offer: picks.learnFirst, due: picks.dueCount }
                    : stage === 'learn'
                      ? { stage, size: picks.newLeft }
                      : stage === 'listen'
                        ? { stage, scene: picks.scene }
                        : stage === 'read'
                        ? { stage, passageId: picks.passage?.id ?? null, generate: picks.generate, fallbackId: picks.fallback?.id ?? null, quoteWord: picks.quoteWord }
                        : { stage, ids: picks.speakIds.length > 0 ? picks.speakIds : picks.learnedToday.slice(0, 3) },
            );
        }, 0);
        return () => clearTimeout(t);
    }, [frozen, plan.next, picks]);

    // Counted once, when the day is finished here (not when opening a day already done).
    const wasComplete = useRef(plan.complete);
    useEffect(() => {
        if (plan.complete && !frozen) {
            completeToday();
            if (!wasComplete.current) {
                capture('today_complete', { first_day: firstDay, days_done: daysDone.length });
                // The day is done: a short rising tune and a buzz (both follow the sound setting).
                levelUp();
                vibrate(HAPTIC.milestone, soundOn);
            }
            wasComplete.current = true;
        }
    }, [plan.complete, frozen, completeToday, firstDay, daysDone.length, levelUp, soundOn]);

    const done = (stage: Stage, source?: ReadSource) => {
        finishStage(stage);
        setStageShown(true);
        capture('today_stage', source ? { stage, source } : { stage });
        setFrozen(null);
        window.scrollTo({ top: 0 });
    };

    const day = path ? currentDay(path, daysDone, localDate()) : null;

    return (
        <div className="min-h-screen bg-bg px-4 py-6">
            <div className={`mx-auto max-w-2xl ${frozen?.stage === 'speak' ? 'lg:max-w-5xl' : ''}`}>
                <div className="flex items-center justify-between mb-4">
                    <Link href="/" className="text-muted hover:text-accent text-sm">
                        ← {plan.complete ? 'Trang chủ' : 'Tạm dừng'}
                    </Link>
                    <p className="text-ink font-bold">{picks.round > 1 ? 'Học thêm' : 'Hôm nay'}</p>
                    <p className="font-mono text-[11px] text-muted w-16 text-right">{day ? `Ngày ${day}/${PATH_DAYS}` : ''}</p>
                </div>

                <StageBar plan={plan} active={frozen?.stage ?? null} />

                {/* Opacity only: a transform would break the fixed bars inside the stages. */}
                <motion.div key={frozen?.stage ?? 'between'} className="mt-5" initial={stageShown ? { opacity: 0 } : false} animate={{ opacity: 1 }} transition={{ duration: DUR.quick, ease: EASE.out }}>
                    {frozen?.stage === 'review' && frozen.offer && (
                        <ReviewOffer
                            ids={frozen.ids}
                            due={frozen.due}
                            onStart={() => setFrozen({ ...frozen, offer: false })}
                            onLater={() => {
                                putOffReview();
                                setStageShown(true);
                                capture('review_put_off', { due: frozen.due });
                                setFrozen(null);
                            }}
                        />
                    )}
                    {frozen?.stage === 'review' && !frozen.offer && (
                        <ReviewSession dueCardIds={frozen.ids} subtitle={`${frozen.ids.length} từ đến hạn`} onDone={() => done('review')} />
                    )}
                    {frozen?.stage === 'learn' && (
                        <div className="relative w-full max-w-md mx-auto pb-24">
                            <SwipeDeck
                                sessionSize={frozen.size}
                                finishLabel="Tiếp tục"
                                onFinish={(session) => {
                                    setLucky((l) => [...l, ...session.lucky]);
                                    done('learn');
                                }}
                            />
                        </div>
                    )}
                    {frozen?.stage === 'listen' && <ListenStage kind={frozen.scene} onDone={() => done('listen')} />}
                    {frozen?.stage === 'read' && <ReadStage frozen={frozen} onDone={(source) => done('read', source)} />}
                    {frozen?.stage === 'speak' &&
                        (frozen.ids.length > 0 ? (
                            <SpeakDrill words={frozen.ids} steps={[2, 3]} onDone={() => done('speak')} />
                        ) : (
                            <Skip text="Chưa có từ nào để nói." onDone={() => done('speak')} />
                        ))}
                    {plan.complete && !frozen && <Recap lucky={lucky} firstDay={firstDay} />}
                </motion.div>
            </div>
        </div>
    );
}

function StageBar({ plan, active }: { plan: ReturnType<typeof useTodayPlan>['plan']; active: Stage | null }) {
    return (
        <ol data-testid="stage-bar" className="grid grid-cols-5 gap-2" aria-label="Các chặng hôm nay">
            {plan.stages.map((s) => {
                const { stage } = s;
                const on = active === stage;
                return (
                    <li key={stage} aria-current={on ? 'step' : undefined} className="text-center">
                        <div className={`h-1.5 rounded-full ${s.status === 'done' ? 'bg-accent' : on ? 'bg-surface-2' : s.status === 'empty' ? 'bg-surface-3/40' : 'bg-surface-3'}`} />
                        <p className={`mt-1.5 text-xs ${on ? 'text-ink font-semibold' : s.status === 'empty' ? 'text-subtle line-through' : 'text-muted'}`}>
                            {s.status === 'done' && <Check className="inline w-3 h-3 mr-0.5" />}
                            {STAGE_LABEL[stage]}
                        </p>
                    </li>
                );
            })}
        </ol>
    );
}

/** Where the read stage's text came from, for the share of ready passages (docs/LEXICA_READING_PLAN.md). */
type ReadSource = 'ready' | 'ai' | 'quote' | 'none';

function ReadStage({ frozen, onDone }: { frozen: Extract<Frozen, { stage: 'read' }>; onDone: (source: ReadSource) => void }) {
    const passage = frozen.passageId ? (getPassage(frozen.passageId) ?? null) : null;
    if (passage) return <PassageReader passage={passage} onDone={() => onDone('ready')} />;
    if (frozen.generate) return <WrittenForYou ids={frozen.generate} fallbackId={frozen.fallbackId} quoteWord={frozen.quoteWord} onDone={onDone} />;
    if (frozen.quoteWord) return <QuoteMeet cardId={frozen.quoteWord} onDone={() => onDone('quote')} />;
    return <Skip text="Chưa có đoạn văn nào có từ bạn vừa học. Bài đọc riêng cho bạn cần kết nối mạng." onDone={() => onDone('none')} />;
}

/** A passage written for the words learned today (lib/content/generated.ts). */
function WrittenForYou({ ids, fallbackId, quoteWord, onDone }: { ids: string[]; fallbackId: string | null; quoteWord: string | null; onDone: (source: ReadSource) => void }) {
    const level = useLexicaStore((s) => (s.selectedLevel && s.selectedLevel !== 'all' ? s.selectedLevel : 'beginner'));
    const branch = useLexicaStore((s) => s.path?.branch ?? 'cert');
    const [state, setState] = useState<{ passage: Passage } | { failed: true; reason?: ReadingFailure } | null>(null);
    const [attempt, setAttempt] = useState(0);
    const retry = () => {
        setState(null);
        setAttempt((n) => n + 1);
    };
    useEffect(() => {
        let live = true;
        generatedReading(ids, level, branch === 'talk' ? 'dialogue' : 'text')
            .then((passage) => live && setState({ passage }))
            .catch((e) => {
                const reason = e instanceof ReadingError ? e.reason : undefined;
                capture('reading_failed', { reason: reason ?? 'unknown', status: e instanceof ReadingError ? e.status : undefined });
                if (live) setState({ failed: true, reason });
            });
        return () => {
            live = false;
        };
    }, [ids, level, branch, attempt]);
    if (!state) {
        return (
            <div data-testid="reading-writing" className="lx-soft rounded-[18px] bg-surface p-6 text-center">
                <div className="mx-auto w-7 h-7 rounded-full border-2 border-line border-t-accent animate-spin" />
                <p className="mt-3 text-ink">Đang viết một đoạn đọc với các từ bạn vừa học…</p>
                <p className="mt-1 text-sm text-muted lowercase">{ids.map((id) => getCard(id)?.word).filter(Boolean).join(' · ')}</p>
                <div aria-hidden className="mt-4 space-y-2 text-left">
                    <div className="h-3 w-full animate-pulse rounded bg-surface-2" />
                    <div className="h-3 w-11/12 animate-pulse rounded bg-surface-2" />
                    <div className="h-3 w-4/5 animate-pulse rounded bg-surface-2" />
                </div>
            </div>
        );
    }
    if ('passage' in state) return <PassageReader passage={state.passage} onDone={() => onDone('ai')} />;
    const onRetry = canRetryReading(state.reason) ? retry : undefined;
    const asked = ids.map((id) => getCard(id)).filter((c): c is NonNullable<ReturnType<typeof getCard>> => Boolean(c));
    const fallback = fallbackId ? getPassage(fallbackId) : undefined;
    // A ready text is offered only when it really holds some of today's words, and it says what it is
    const held = fallback ? wordsIn(fallback.text, asked) : [];
    if (fallback && held.length > 0) {
        const names = held.map((id) => getCard(id)?.word.toLowerCase()).filter(Boolean).join(', ');
        return (
            <div className="space-y-3">
                <div data-testid="reading-fallback" className="lx-soft rounded-xl bg-surface-2 px-4 py-3 text-sm text-ink-2">
                    <p>Chưa viết được đoạn riêng cho bạn, nên đây là một đoạn có sẵn có {names}.</p>
                    {onRetry && (
                        <button onClick={onRetry} className="mt-2 font-bold text-ink underline underline-offset-4">
                            Thử viết lại
                        </button>
                    )}
                </div>
                <PassageReader passage={fallback} onDone={() => onDone('ready')} />
            </div>
        );
    }
    if (quoteWord) return <QuoteMeet cardId={quoteWord} onDone={() => onDone('quote')} />;
    return <Skip text={readingFailureText(state.reason)} onRetry={onRetry} onDone={() => onDone('none')} />;
}

function Skip({ text, onRetry, onDone }: { text: string; onRetry?: () => void; onDone: () => void }) {
    return (
        <div className="lx-soft rounded-[18px] bg-surface p-5 text-center">
            <p className="text-ink">{text}</p>
            <div className="mt-4 flex flex-wrap justify-center gap-2.5">
                {onRetry && <Button onClick={onRetry}>Thử lại</Button>}
                <Button data-testid="stage-next" tone={onRetry ? 'secondary' : 'primary'} onClick={onDone}>
                    Tiếp tục →
                </Button>
            </div>
        </div>
    );
}

/** The review was put off: one quiet way back to it, naming how many wait. */
function ReviewWaiting() {
    const { dueCount } = useTodayPlan();
    if (dueCount === 0) return null;
    return (
        <Link data-testid="review-waiting" href="/review" className="lx-soft flex min-h-16 items-center justify-between gap-3 rounded-2xl bg-surface p-4 text-ink">
            <span>
                <span className="block font-extrabold">{dueCount} từ đang chờ ôn</span>
                <span className="block text-sm text-muted">Mai ôn cũng được. Nếu còn một phút, ôn luôn nhé.</span>
            </span>
            <span aria-hidden>→</span>
        </Link>
    );
}

/** End of the day: the four numbers and what moved, then the rewards. */
function Recap({ lucky, firstDay }: { lucky: LuckyReward[]; firstDay: boolean }) {
    const journeys = useLexicaStore((s) => s.journeys);
    const log = useLexicaStore((s) => s.todayLog);
    const streak = useLexicaStore((s) => s.currentStreak);
    const path = useLexicaStore((s) => s.path);
    const daysDone = useLexicaStore((s) => s.daysDone);
    const cardProgress = useLexicaStore((s) => s.cardProgress);
    const readyToMint = useEconomy((s) => s.state?.ready.length ?? 0);
    const now = countSteps(journeys);
    const anyStep = now.hieu + now.nho + now.gap + now.dung > 0;
    const [dayStart] = useState(() => new Date().setHours(0, 0, 0, 0));
    const metToday = Object.values(cardProgress).filter((p) => p.lastReviewedAt >= dayStart).length;
    const delta = log ? stepDelta(now, log.start) : undefined;
    const checkpoint = path ? dueCheckpoint(path, daysDone) : null;
    const drop = getCurrentDrop();
    const nearest = nearestSet(buildSets(getAlbumCards(cardProgress), drop ? { [drop.id]: drop.title } : {}), cardProgress);
    const dust = lucky.filter((l) => l.item === 'dust').reduce((n, l) => n + l.amount, 0);
    const boxes = lucky.filter((l) => l.item === 'box').reduce((n, l) => n + l.amount, 0);
    // F0 (lib/tiers.ts): the numbers and one invitation (back up the progress). The pledge,
    // the path, installing and the Album's terms (Bụi, Hộp) come with the later tiers.
    const { tier } = useFeatureTier();

    return (
        <motion.div data-testid="today-recap" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
            <div className="rounded-[32px] border-[2.5px] border-[var(--outline)] p-5 text-[var(--on-block)] shadow-[5px_5px_0_var(--outline)]" style={{ background: TOPIC_BLOCK.people }}>
                <p className="mb-3 text-center text-[34px] font-extrabold leading-none tracking-[-0.045em]">Xong hôm nay</p>
                <RecapHero words={delta ? delta.hieu + delta.nho + delta.gap + delta.dung : 0} headline={headline(delta, metToday)} />
                {anyStep && (
                    <div className="mt-4">
                        <StepNumbers counts={now} delta={delta} />
                    </div>
                )}
                {path && anyStep && <p className="mt-3 text-[13px] font-medium">Nhánh {BRANCH_LABEL[path.branch]} · số trên là từ đã tới mỗi bước, từ đầu tới giờ.</p>}
            </div>

            {tier >= 1 && <PledgeCard offer />}

            {checkpoint && (
                <Link href={`/path/checkpoint?day=${checkpoint}`} className="block rounded-2xl p-4 text-ink hover:border-ink lx-soft bg-surface-2">
                    <p className="font-semibold">{checkpoint === 30 ? 'Ngày 30: bài kiểm tra về đích' : `Mốc ngày ${checkpoint}`} →</p>
                    <p className="text-sm text-muted">{checkpoint === 30 ? '30 từ ngẫu nhiên từ 30 ngày qua.' : 'Xem bạn đã đi được bao xa so với mục tiêu.'}</p>
                </Link>
            )}

            {log?.reviewLater && <ReviewWaiting />}

            <SaveProgressCard />

            <ExpiryPlusCard />

            {/* Asked once the learner has a habit (tier 1), not after the first session; it remembers a dismissal */}
            {tier >= 1 && <InstallCard />}

            {firstDay && (
                <Link href="/test" onClick={() => capture('test_invite_click', {})} className="block rounded-2xl p-4 text-ink hover:border-ink lx-soft bg-surface-2">
                    <p className="font-semibold">Muốn độ khó vừa sức hơn? →</p>
                    <p className="text-sm text-muted">Làm bài test khoảng 6 phút, Lexica chọn level cho bạn. Có thể bỏ qua, mai vẫn học bình thường.</p>
                </Link>
            )}

            <div className="grid grid-cols-2 gap-3 [&>:last-child:nth-child(odd)]:col-span-2">
                <div className="lx-hard relative flex h-[116px] flex-col justify-between overflow-hidden rounded-[24px] p-4 text-[var(--on-block)]" style={{ background: TOPIC_BLOCK.food }}>
                    <Flame className="pointer-events-none absolute -bottom-3 -right-2 h-20 w-20" strokeWidth={1.75} />
                    <span className="font-bold">Chuỗi</span>
                    <span className="text-[34px] font-extrabold leading-none tracking-[-0.05em]">{streak} ngày</span>
                </div>
                {tier >= 2 && (dust > 0 || boxes > 0) && (
                    <div className="lx-hard flex h-[116px] flex-col justify-between rounded-[24px] p-4 text-[var(--on-block)]" style={{ background: TOPIC_BLOCK.money }}>
                        <span className="flex items-center gap-1.5 font-bold"><Sparkles className="h-4 w-4" /> Thẻ may mắn</span>
                        <span className="text-xl font-extrabold leading-tight tracking-[-0.03em]">{[dust > 0 && `+${dust} Bụi`, boxes > 0 && `+${boxes} Hộp`].filter(Boolean).join(' · ')}</span>
                    </div>
                )}
                {tier >= 2 && readyToMint > 0 && (
                    <BlockTile href="/learned?view=album" color={TOPIC_BLOCK.study} className="h-[116px] flex-col justify-between p-4">
                        <Hammer className="h-6 w-6" />
                        <TileText small title={`${readyToMint} thẻ sẵn sàng đúc`} />
                    </BlockTile>
                )}
                {tier >= 2 && nearest && (
                    <BlockTile href="/learned?view=album" color={TOPIC_BLOCK.work} className="h-[116px] flex-col justify-between p-4">
                        <LayoutGrid className="h-6 w-6" />
                        <TileText small title={`Còn ${nearest.missing} từ là đủ bộ`} hint={nearest.label} />
                    </BlockTile>
                )}
            </div>

            <div className={`grid gap-2 ${tier >= 1 ? 'grid-cols-2' : 'grid-cols-1'}`}>
                {tier >= 1 && <Link href="/path" className="lx-soft h-12 rounded-xl bg-surface text-ink font-medium flex items-center justify-center hover:border-line-strong">
                    Xem lộ trình
                </Link>}
                <Link href="/" className="lx-hard lx-press h-12 rounded-xl bg-accent text-on-accent font-extrabold flex items-center justify-center hover:bg-accent-strong">
                    Về trang chủ
                </Link>
            </div>
        </motion.div>
    );
}

function headline(delta: ReturnType<typeof stepDelta> | undefined, met: number): string {
    if (!delta) return 'Bạn đã xong phiên hôm nay.';
    const parts = [delta.hieu > 0 && `${delta.hieu} từ mới Hiểu`, delta.nho > 0 && `${delta.nho} từ lên Nhớ`, delta.gap > 0 && `${delta.gap} từ Gặp`, delta.dung > 0 && `${delta.dung} từ Dùng`].filter(Boolean);
    return parts.length > 0 ? `Hôm nay: ${parts.join(', ')}.` : met > 0 ? `Hôm nay bạn đã gặp ${met} từ. Mai gặp lại sẽ thấy quen hơn.` : 'Bạn đã giữ nhịp hôm nay.';
}
