'use client';

import Link from 'next/link';
import { ArrowRight, Check, Plus } from 'lucide-react';
import { useTodayPlan } from '../hooks/useTodayPlan';
import { useLexicaStore } from '../store/lexicaStore';
import { getCard } from '../lib/content/repository';
import { TOPICS, topicOf } from '../lib/engagement/collection';
import { planLine, STAGE_LABEL } from '../lib/journey/today';
import { TOPIC_BLOCK } from '../lib/brand';
import { Emblem } from './brand/Emblem';
import { buttonClass } from './ui';

/** What is waiting today, one short line each. */
function headline(review: number, learn: number): string[] {
    if (learn > 0 && review > 0) return [`${learn} từ mới,`, `${review} từ cần ôn.`];
    if (learn > 0) return [`${learn} từ mới`, 'đang chờ mở.'];
    if (review > 0) return [`${review} từ`, 'cần ôn.'];
    return ['Phiên hôm nay', 'đã sẵn sàng.'];
}

interface Held { id: string; word: string; scenario?: string }

const PLACE = {
    left: 'left-0 top-9 h-[138px] w-[106px] -rotate-[9deg]',
    right: 'right-0 top-9 h-[138px] w-[106px] rotate-[9deg] text-right',
    middle: 'left-1/2 top-3 z-10 h-[176px] w-[136px] -translate-x-1/2 shadow-[4px_4px_0_var(--on-block)]',
};

/** One of today's words, on a card in its topic's colour. */
function HeldCard({ card, side }: { card: Held; side: keyof typeof PLACE }) {
    const topic = topicOf(card);
    const middle = side === 'middle';
    const n = card.word.length;
    const size = middle ? (n > 13 ? 'text-[13px]' : n > 9 ? 'text-lg' : 'text-2xl') : n > 9 ? 'text-[13px]' : n > 7 ? 'text-base' : 'text-xl';
    return (
        <div
            data-prose
            className={`absolute flex flex-col justify-between rounded-[18px] border-2 border-[var(--on-block)] p-3 ${PLACE[side]}`}
            style={{ background: middle || topic === 'study' ? '#FFFFFF' : TOPIC_BLOCK[topic] }}
        >
            <span className="whitespace-nowrap text-[11px] font-bold">{TOPICS.find((t) => t.id === topic)?.label}</span>
            <span className={`overflow-hidden text-ellipsis whitespace-nowrap font-extrabold lowercase tracking-[-0.03em] ${size}`}>{card.word}</span>
        </div>
    );
}

/**
 * The one main button of the app (docs/LEXICA_DIRECTION.md) in the one big block of
 * Home: how many words wait, three of them on cards, the lime button. Under it,
 * the session's stages as a route.
 */
export default function TodayCard() {
    const { plan, reviewIds, newLeft, learnFirst } = useTodayPlan();
    const deck = useLexicaStore((s) => s.currentDeck);
    const doneCount = plan.stages.filter((s) => s.status === 'done').length;
    const next = plan.stages.find((s) => s.status === 'todo')?.stage;
    const todo = (stage: string) => plan.stages.find((s) => s.stage === stage)?.status === 'todo';
    // Some days only new words appeal: they may open the session, the review is then offered after them.
    const canSwap = todo('review') && todo('learn') && doneCount === 0;
    const lines = plan.complete ? ['Xong hôm nay'] : headline(todo('review') ? reviewIds.length : 0, todo('learn') ? newLeft : 0);
    // Best to hold up: a short word (a long one would be cut), and not a "Học hành" card, which is the block's own violet.
    const waiting: Held[] = [...deck, ...reviewIds.map((id) => getCard(id)).filter((c) => c !== undefined && c !== null)];
    const awkward = (c: Held) => (c.word.length > 9 ? 2 : 0) + (topicOf(c) === 'study' ? 1 : 0);
    const held = [...waiting].sort((a, b) => awkward(a) - awkward(b)).slice(0, 3);

    return (
        <section data-testid="today-card" className="w-full">
            <div
                className="relative rounded-[32px] border-[2.5px] border-[var(--outline)] p-5 text-[var(--on-block)] shadow-[5px_5px_0_var(--outline)] lg:grid lg:grid-cols-[1fr_320px] lg:items-center lg:gap-x-6 lg:p-8"
                style={{ background: plan.complete ? TOPIC_BLOCK.people : TOPIC_BLOCK.study }}
            >
                <div className="lg:self-end">
                    <h2 className="text-[clamp(38px,11.8vw,46px)] font-extrabold leading-[1.04] tracking-[-0.045em] lg:text-[56px]">
                        {lines.map((l) => <span key={l} className="block whitespace-nowrap">{l}</span>)}
                    </h2>
                    {plan.complete && <p className="mt-2 text-base font-medium">Mai quay lại, các từ sẽ chờ đúng lúc.</p>}
                </div>

                <div aria-hidden className="relative mx-auto mt-3 h-[204px] w-full max-w-[330px] lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mt-0">
                    {!plan.complete && held[0] && <HeldCard card={held[0]} side="left" />}
                    {!plan.complete && held[1] && <HeldCard card={held[1]} side="right" />}
                    {!plan.complete && held[2] ? <HeldCard card={held[2]} side="middle" /> : <Emblem pose={plan.complete ? 'dung' : 'chao'} className="absolute left-1/2 top-0 h-[204px] w-[204px] -translate-x-1/2" />}
                </div>

                {plan.complete ? (
                    <div className="mt-4 flex flex-wrap items-center gap-3">
                        <Link href="/today" className={buttonClass('primary')}>Xem kết quả hôm nay</Link>
                        <Link href="/today?more=1" className={buttonClass('secondary')}>
                            <Plus className="w-4 h-4" /> Học thêm
                        </Link>
                    </div>
                ) : (
                    <div className="mt-3 lg:mt-6 lg:self-start">
                    <Link href="/today" data-testid="today-start" className={buttonClass('primary', 'lg', 'w-full justify-between')}>
                        <span>{doneCount > 0 ? `Tiếp tục (${doneCount}/${plan.stages.length})` : 'Mở phiên hôm nay'}</span>
                        <span className="flex items-center gap-1 font-mono text-sm font-medium">{plan.minutes}′ <ArrowRight className="h-5 w-5" /></span>
                    </Link>
                    {canSwap && (
                        <Link href={`/today?first=${learnFirst ? 'review' : 'learn'}`} data-testid="today-swap" className="-mb-2 mt-1 flex min-h-11 items-center justify-center text-[15px] font-bold underline underline-offset-4">
                            {learnFirst ? 'Ôn trước rồi mới học' : 'Học từ mới trước, ôn sau'}
                        </Link>
                    )}
                    </div>
                )}
            </div>

            <div className="relative mt-5">
                <span aria-hidden className="absolute inset-x-[10%] top-[18px] border-t-[3px] border-dotted border-subtle" />
                <ol className="relative grid grid-cols-5" aria-label={planLine(plan)}>
                    {plan.stages.map((s, i) => {
                        const look = s.status === 'done' ? 'bg-ink text-bg' : s.stage === next ? 'bg-accent text-on-accent' : 'bg-surface text-ink';
                        return (
                            <li key={s.stage} className={`flex flex-col items-center gap-1.5 text-sm ${s.stage === next ? 'font-extrabold text-ink' : 'font-medium text-ink-2'}`}>
                                <span className={`lx-soft flex h-10 w-10 items-center justify-center rounded-full font-extrabold ${look}`}>
                                    {s.status === 'done' ? <Check className="h-5 w-5" strokeWidth={3} aria-label="Đã xong" /> : <span className={s.status === 'empty' ? 'text-subtle' : ''}>{i + 1}</span>}
                                </span>
                                <span className={s.status === 'empty' ? 'text-subtle line-through' : ''}>{STAGE_LABEL[s.stage]}</span>
                            </li>
                        );
                    })}
                </ol>
            </div>
        </section>
    );
}
