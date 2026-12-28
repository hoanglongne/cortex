'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import TopicIcon from './brand/TopicIcon';
import { Smiley } from './brand/Decor';
import { IchXi } from './brand/IchXi';
import { TOPIC_BLOCK } from '../lib/brand';
import { TOPICS, topicOf } from '../lib/engagement/collection';
import { cardFace, fitWord, type CardFace } from '../lib/engagement/cardFace';
import { Sprout, Leaf, Sparkles, Trophy, Swords, Volume2, RotateCcw, TrendingUp, Flag, Gift } from 'lucide-react';
import { giftFrom } from '../lib/buddySocial';
import { REPORT_REASONS, reportCard } from '../lib/cardReport';
import { useLexicaStore } from '../store/lexicaStore';
import { AudioService } from '../lib/audio/AudioService';
import RecallPanel from './RecallPanel';
import { blankWord, type RecallCheck } from '../lib/engagement/recall';
import { isHard, mnemonic } from '../lib/engagement/hard';
import { formatInterval } from '../lib/srs';
import { scenarioFor } from '../lib/content/persona';
import { getCard, getQuotes, useContentVersion } from '../lib/content/repository';
import InTheWild from './InTheWild';
import { displaySentence } from '../lib/engagement/mySentence';
import { updateCardProgress, type UserCardProgress } from '../lib/eloAlgorithm';
import { SPRING } from '../lib/motion';
import { SESSION_SIZE } from '../lib/engagement/session';
import type { VocabCardData } from '../types/vocab';

interface VocabCardProps {
    card: VocabCardData;
    index: number;
    onSwipe: (direction: 'left' | 'right', source?: 'manual' | 'voice') => void;
    revealed?: boolean;
    onReveal?: () => void;
    /** Lucky card: pays a small reward when marked as known. */
    lucky?: boolean;
    /** One line about what knowing this card now would change. */
    hint?: string | null;
    /** Cards done in the current 10-card session (top card only). */
    sessionCount?: number;
    /** A recall check in progress on this card (top card only). */
    check?: RecallCheck | null;
    onCheckAnswer?: (correct: boolean) => void;
    /** Forces a face; by default cardFace() picks it. Only the dev fixture sets this. */
    face?: CardFace;
}

/** How far the cards waiting underneath are turned, by position. */
const STACK_TILT = [0, -2.5, 3];

export default function VocabCard({ card, index, onSwipe, revealed: controlledRevealed, onReveal, lucky, hint, sessionCount, check, onCheckAnswer, face: forcedFace }: VocabCardProps) {
    const [internalRevealed, setInternalRevealed] = useState(false);
    const [reported, setReported] = useState(false);
    const [reportOpen, setReportOpen] = useState(false);
    const cardProgress = useLexicaStore(state => state.cardProgress[card.id]);
    const userArchetype = useLexicaStore(state => state.userArchetype);

    const revealed = controlledRevealed !== undefined ? controlledRevealed : internalRevealed;
    const handleReveal = onReveal ?? (() => setInternalRevealed(true));

    const isBossCard = card.isBossCard || false;
    const isReviewCard = Boolean(cardProgress);
    const hard = isHard(cardProgress);
    const [gifter] = useState(() => giftFrom(card.id));

    // The learner's archetype sentence (Studio variants), else the card's own
    // Deck cards are snapshots; read sentences from the live content so a
    // variants overlay that loads later still applies.
    useContentVersion();
    // "Câu của bạn" wins when the learner tied this word to their own sentence.
    const mine = useLexicaStore(state => state.mySentences[card.id]);
    const clearMySentence = useLexicaStore(state => state.clearMySentence);
    const shown = displaySentence(card, mine, scenarioFor(getCard(card.id) ?? card, userArchetype));
    const displayScenario = shown.text;
    const restoreOriginal = shown.mine ? () => clearMySentence(card.id) : undefined;

    const speakWord = () => {
        void AudioService.play(card.id, 'word');
    };

    const topic = topicOf(card);
    const face = forcedFace ?? cardFace({ card, sentence: displayScenario, mine: shown.mine });
    const checking = Boolean(check && index === 0);
    // Only the deck card turns over; the other faces open in place.
    const side = checking ? 'check' : revealed && face === 'deck' ? 'back' : 'front';
    const aid = hard ? mnemonic(card) : null;
    const quotes = getQuotes(card.id);

    const reveal = () => {
        if (!checking && !revealed && index === 0) handleReveal();
    };

    const meta = (
        <div className="relative z-10 flex shrink-0 items-center gap-2 font-mono text-[11px] font-bold">
            {face === 'chat' && !checking ? (
                <span className="flex items-center gap-2 font-sans text-base font-extrabold">
                    <Smiley className="h-8 w-8" color="#FFFFFF" /> Bạn thân
                </span>
            ) : (
                <span className="flex items-center gap-1.5 whitespace-nowrap rounded-full bg-[var(--on-block)] px-2.5 py-1 font-sans text-xs text-white">
                    <TopicIcon topic={topic} className="h-3.5 w-3.5" />
                    {TOPICS.find(t => t.id === topic)?.label}
                </span>
            )}
            {isBossCard && (
                <span className="flex items-center gap-1"><Swords className="w-3 h-3" /> BOSS</span>
            )}
            {hard ? (
                <span className="flex items-center gap-1 whitespace-nowrap" title={`Bạn đã quên từ này ${cardProgress?.wrongCount} lần`}>
                    <Swords className="w-3 h-3" /> TỪ KHÓ
                </span>
            ) : isReviewCard && (
                <span className="flex items-center gap-1 whitespace-nowrap"><RotateCcw className="w-3 h-3" /> ÔN TẬP</span>
            )}
            {gifter && <span className="flex min-w-0 items-center gap-1"><Gift className="w-3 h-3 shrink-0" /> <span className="truncate">Từ {gifter} tặng</span></span>}
            {lucky && (
                <span className="flex items-center gap-1 whitespace-nowrap" title="Nhớ thẻ này để nhận Bụi hoặc Hộp">
                    <Sparkles className="w-3 h-3" /> MAY MẮN
                </span>
            )}
            {card.trend && (
                <span className="flex items-center gap-1 truncate" title={card.trend.label}>
                    <TrendingUp className="w-3 h-3 shrink-0" /> TREND
                </span>
            )}
            <span className="ml-auto flex items-center gap-3">
                {index === 0 && (
                    <span className="relative">
                        <button
                            type="button"
                            onPointerDown={e => e.stopPropagation()}
                            onClick={e => {
                                e.stopPropagation();
                                setReportOpen(o => !o);
                            }}
                            className="-m-2 flex items-center gap-1 p-2"
                            aria-label={reported ? 'Đã báo thẻ này' : 'Báo thẻ này có vấn đề'}
                            aria-expanded={reportOpen}
                            title={reported ? 'Đã báo thẻ này' : 'Báo thẻ này có vấn đề'}
                        >
                            <Flag className="w-3.5 h-3.5" fill={reported ? 'currentColor' : 'none'} />
                        </button>
                        {reportOpen && (
                            <span role="menu" className="lx-soft absolute right-0 top-6 z-20 w-52 rounded-xl bg-surface p-1.5 font-sans text-xs font-medium text-ink">
                                <span className="block px-2 py-1 text-muted">Thẻ này có vấn đề gì?</span>
                                {REPORT_REASONS.map(r => (
                                    <button
                                        key={r.id}
                                        role="menuitem"
                                        type="button"
                                        onPointerDown={e => e.stopPropagation()}
                                        onClick={async e => {
                                            e.stopPropagation();
                                            setReportOpen(false);
                                            if (await reportCard(card.id, r.id)) setReported(true);
                                        }}
                                        className="block w-full rounded-lg px-2 py-1.5 text-left hover:bg-surface-2"
                                    >
                                        {r.label}
                                    </button>
                                ))}
                            </span>
                        )}
                    </span>
                )}
                <span aria-label={`Trạng thái: ${card.state}`}>
                    {card.state === 'seed' && <Sprout className="w-3.5 h-3.5" />}
                    {card.state === 'sprout' && <Leaf className="w-3.5 h-3.5" />}
                    {card.state === 'gold' && <Sparkles className="w-3.5 h-3.5" />}
                    {card.state === 'mastered' && <Trophy className="w-3.5 h-3.5" />}
                </span>
            </span>
        </div>
    );

    const mineLabel = shown.mine && <p className="font-mono text-[11px] font-bold uppercase tracking-wider">Câu của bạn</p>;
    const hintLine = hint && index === 0 && <p className="font-mono text-[11px] font-bold leading-snug">{hint}</p>;
    const speak = <SpeakButton word={card.word} onSpeak={speakWord} />;
    const extras = (
        <>
            {card.note && (
                <p data-testid="card-note" className="rounded-xl border-2 border-[var(--on-block)] bg-accent px-3 py-2 text-[15px] font-bold leading-snug text-on-accent">{card.note}</p>
            )}
            <InTheWild word={card.word} quotes={quotes} />
            {aid && <p className="text-sm leading-relaxed">Mẹo nhớ: {aid}</p>}
            {restoreOriginal && (
                <button type="button" onClick={(e) => { e.stopPropagation(); restoreOriginal(); }} className="self-start text-sm underline underline-offset-4">
                    Dùng lại câu gốc
                </button>
            )}
        </>
    );

    /** The meaning as the faces that open in place show it: big, with the sound beside it. */
    const meaning = (
        <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
                <p className={`font-extrabold leading-[1.02] tracking-[-0.04em] ${card.translationHint.length <= 16 ? 'text-[32px]' : card.translationHint.length <= 28 ? 'text-2xl' : 'text-xl'}`}>{card.translationHint}</p>
                {card.ipa && <p className="mt-1.5 font-mono text-sm">/{card.ipa}/</p>}
            </div>
            {speak}
        </div>
    );
    const sentenceClass = `font-extrabold leading-[1.24] tracking-[-0.025em] ${displayScenario.length <= 75 ? 'text-2xl' : 'text-[21px]'}`;

    let body: React.ReactNode;
    if (checking && check) {
        body = (
            <>
                <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-5 pb-3 pt-6">
                    {meta}
                    {mineLabel}
                    <p className="text-[17px] font-bold leading-snug">
                        {check.kind !== 'meaning' ? blankWord(displayScenario, card.word) : highlightWord(displayScenario, card.word)}
                    </p>
                </div>
                <div data-testid="card-panel" className="shrink-0 border-t-2 border-[var(--outline)] bg-surface px-5 pb-4 pt-3 text-ink">
                    <p className="mb-2 text-sm font-bold">
                        {check.kind === 'meaning' ? 'Từ này nghĩa là gì?' : check.kind === 'cloze' ? 'Từ nào điền vào chỗ trống?' : 'Gõ từ còn thiếu'}
                        {check.kind !== 'meaning' && <span className="block font-medium text-ink-2">Nghĩa: {card.translationHint}</span>}
                    </p>
                    {onCheckAnswer && (
                        <RecallPanel check={check} word={card.word} meaning={card.translationHint} aid={mnemonic(card)} nextIn={recallNextIn(check, cardProgress)} onAnswer={onCheckAnswer} />
                    )}
                </div>
            </>
        );
    } else if (face === 'chat') {
        body = (
            <div className="flex min-h-0 flex-1 flex-col p-5 pt-6">
                {meta}
                <ChatThread revealed={revealed}>
                    <div className="mr-3 mt-auto rounded-[6px_22px_22px_22px] border-2 border-[var(--on-block)] bg-white px-4 py-3 text-[19px] font-bold leading-[1.34] tracking-[-0.01em]">
                        {highlightWord(displayScenario, card.word)}
                    </div>
                    <div className="self-end rounded-[22px_6px_22px_22px] bg-[var(--on-block)] px-4 py-2.5 font-bold text-white">
                        <span className="lowercase">{card.word}</span> là gì vậy?
                    </div>
                    {!revealed ? (
                        <button
                            type="button"
                            data-tour-id="reveal-button"
                            onClick={handleReveal}
                            className="lx-press flex h-12 items-center gap-3 self-start rounded-[6px_22px_22px_22px] border-2 border-[var(--on-block)] bg-white px-4 font-bold shadow-[3px_3px_0_var(--on-block)]"
                        >
                            <Dots /> Xem nghĩa
                        </button>
                    ) : (
                        <motion.div
                            initial={{ y: 16, scale: 0.94 }}
                            animate={{ y: 0, scale: 1 }}
                            transition={SPRING.pop}
                            className="lx-hard mr-3 flex flex-col gap-2 rounded-[6px_22px_22px_22px] bg-surface px-4 py-3 text-ink"
                        >
                            <div className="flex items-start justify-between gap-3">
                                <div>
                                    <p className="text-2xl font-extrabold leading-tight tracking-tight">{card.translationHint}</p>
                                    {card.ipa && <p className="mt-0.5 font-mono text-sm text-muted">/{card.ipa}/</p>}
                                </div>
                                {speak}
                            </div>
                            <Collocations items={card.collocations} />
                            {extras}
                        </motion.div>
                    )}
                </ChatThread>
                {!revealed && hintLine && <div className="shrink-0 pt-3">{hintLine}</div>}
            </div>
        );
    } else if (face === 'ticket') {
        body = (
            <div className="flex min-h-0 flex-1 flex-col gap-3 p-5 pt-6">
                {meta}
                <div className="flex min-h-0 flex-1 flex-col">
                    <div className={`flex min-h-0 flex-col overflow-hidden rounded-t-[22px] border-2 border-b-0 border-[var(--on-block)] bg-white ${revealed ? 'shrink-0' : 'flex-1'}`}>
                        <div className="flex h-9 shrink-0 items-center justify-between bg-[var(--on-block)] px-4 text-sm font-extrabold text-white">
                            Vé học từ
                            <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden><path d="M21 3 3 10l6 3 3 7z" fill="#C6F432" /></svg>
                        </div>
                        <p className={`shrink-0 px-4 pb-4 pt-3 ${sentenceClass}`}>{highlightWord(displayScenario, card.word)}</p>
                        {!revealed && <div className="flex min-h-0 flex-1 items-end overflow-hidden px-4 pb-3"><Barcode /></div>}
                    </div>
                    {/* The tear line, with the two punched holes in the card's own colour */}
                    <div aria-hidden className="relative z-10 h-0 shrink-0 border-t-[2.5px] border-dashed border-[var(--on-block)]">
                        {['-left-3', '-right-3'].map((side) => <span key={side} className={`absolute ${side} -top-3 h-6 w-6 rounded-full`} style={{ background: TOPIC_BLOCK[topic] }} />)}
                    </div>
                    <AnimatePresence mode="popLayout" initial={false}>
                        {!revealed ? (
                            <motion.button
                                key="stub"
                                type="button"
                                data-tour-id="reveal-button"
                                onClick={handleReveal}
                                exit={{ y: 160, rotate: 9, opacity: 0 }}
                                transition={{ duration: 0.28, ease: 'easeIn' }}
                                className="flex h-[118px] w-full shrink-0 flex-col justify-between rounded-b-[22px] border-2 border-t-0 border-[var(--on-block)] bg-accent px-4 pb-3.5 pt-4 text-left text-on-accent"
                            >
                                <span className="block max-w-full font-extrabold lowercase leading-none tracking-[-0.05em]" style={{ fontSize: fitWord(card.word, { gutter: 84, height: 60, max: 44 }) }}>{card.word}</span>
                                <span className="text-[15px] font-bold underline decoration-2 underline-offset-4">Xé cuống vé để xem nghĩa</span>
                            </motion.button>
                        ) : (
                            <motion.div
                                key="meaning"
                                data-testid="card-meaning"
                                initial={{ opacity: 0, y: -10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.12, duration: 0.2 }}
                                className="-mb-2 flex min-h-0 flex-1 flex-col gap-2.5 overflow-y-auto px-1 pb-2 pt-4 [&>*]:shrink-0"
                            >
                                {meaning}
                                <Collocations items={card.collocations} />
                                {extras}
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
                {!revealed && hintLine && <div className="shrink-0">{hintLine}</div>}
            </div>
        );
    } else if (face === 'bill') {
        body = (
            <div className="flex min-h-0 flex-1 flex-col p-5 pt-6">
                {meta}
                <p className={`mt-4 shrink-0 ${displayScenario.length <= 75 ? 'text-[27px] font-extrabold leading-[1.22] tracking-[-0.025em]' : sentenceClass}`}>{highlightWord(displayScenario, card.word)}</p>
                {!revealed ? (
                    <>
                        <div className="relative min-h-0 flex-1">
                            <TopicIcon topic={topic} className="absolute -bottom-12 -right-10 h-[calc(100%+24px)] max-h-52 w-auto -rotate-6" />
                        </div>
                        <div className="absolute bottom-5 left-5 max-w-[60%] space-y-2">
                            {hintLine}
                            <button type="button" data-tour-id="reveal-button" onClick={handleReveal} className="lx-press h-12 rounded-2xl bg-[var(--on-block)] px-5 text-[17px] font-extrabold text-white">In hoá đơn</button>
                        </div>
                    </>
                ) : (
                    <div className="relative -mx-2 mt-4 flex min-h-0 flex-1 flex-col">
                        <div aria-hidden className="relative z-10 h-3 shrink-0 rounded-full bg-[var(--on-block)]" />
                        <div className="-mt-1.5 flex min-h-0 flex-1 flex-col overflow-hidden px-3">
                            <motion.div
                                initial={{ y: '-100%' }}
                                animate={{ y: 0 }}
                                transition={{ duration: 0.5, ease: [0.2, 0.8, 0.3, 1] }}
                                className="flex max-h-full min-h-0 flex-col"
                            >
                                <div data-testid="card-meaning" className="flex min-h-0 flex-col gap-2.5 overflow-y-auto border-x-2 border-[var(--on-block)] bg-white px-4 pb-2 pt-5 [&>*]:shrink-0">
                                    {meaning}
                                    {card.collocations && card.collocations.length > 0 && (
                                        <ul aria-label="Hay đi với" className="space-y-0.5 border-t-2 border-dashed border-[var(--on-block)] pt-2 font-mono text-[13px] font-medium">
                                            {card.collocations.map((c) => <li key={c} className="flex justify-between gap-3"><span>{c}</span><span aria-hidden>1</span></li>)}
                                        </ul>
                                    )}
                                    {extras}
                                </div>
                                <ZigZag />
                            </motion.div>
                        </div>
                    </div>
                )}
            </div>
        );
    } else if (face === 'news') {
        body = (
            <div className="flex min-h-0 flex-1 flex-col gap-3 p-4 pt-6">
                {meta}
                <div className="flex min-h-0 flex-1 -rotate-1 flex-col border-2 border-[var(--on-block)] bg-[#FFFDF5] px-4 pb-4 pt-3">
                    <div className="flex shrink-0 items-baseline justify-between gap-2 border-b-[5px] border-double border-[var(--on-block)] pb-1.5">
                        <strong className="text-[22px] font-extrabold leading-none tracking-[-0.04em]">Tin Ích Xì</strong>
                        <span className="text-xs font-bold">Số hôm nay</span>
                    </div>
                    <p className={`mt-3 shrink-0 ${sentenceClass}`}>{highlightWord(displayScenario, card.word)}</p>
                    {!revealed ? (
                        <div className="mt-auto flex items-end gap-3 pt-3">
                            <div className="min-w-0 flex-1 space-y-2">
                                {hintLine || [100, 92, 60].map((w) => <span key={w} aria-hidden className="block h-[7px] rounded-full bg-[#CFC8B4]" style={{ width: `${w}%` }} />)}
                                <button type="button" data-tour-id="reveal-button" onClick={handleReveal} className="lx-press !mt-3 h-12 w-full rounded-2xl bg-[var(--on-block)] text-[17px] font-extrabold text-white">Tra từ này</button>
                            </div>
                            <span aria-hidden className="h-[104px] w-[92px] shrink-0 overflow-hidden border-2 border-[var(--on-block)]" style={{ background: topic === 'work' ? TOPIC_BLOCK.love : TOPIC_BLOCK.work }}>
                                <IchXi pose="nghe" className="-ml-[9px] mt-2 h-[106px] w-[106px]" />
                            </span>
                        </div>
                    ) : (
                        <motion.div
                            data-testid="card-meaning"
                            initial={{ scale: 0.8, rotate: -4 }}
                            animate={{ scale: 1, rotate: 2 }}
                            transition={SPRING.pop}
                            className="-mx-1 mt-3 flex min-h-0 flex-col gap-2.5 overflow-y-auto border-2 border-[var(--on-block)] bg-accent px-4 py-3 text-on-accent shadow-[4px_4px_0_var(--on-block)] [&>*]:shrink-0"
                        >
                            {meaning}
                            <Collocations items={card.collocations} />
                            {extras}
                        </motion.div>
                    )}
                </div>
            </div>
        );
    } else {
        body = side === 'front' ? (
            <div className="flex min-h-0 flex-1 flex-col gap-3 p-5 pt-6">
                {meta}
                <div className="mt-2 shrink-0 space-y-1">
                    {mineLabel}
                    <p className={`font-extrabold leading-[1.24] tracking-[-0.02em] ${displayScenario.length <= 70 ? 'text-[31px]' : displayScenario.length <= 100 ? 'text-[27px]' : 'text-2xl'}`}>
                        {highlightWord(displayScenario, card.word)}
                    </p>
                </div>
                {/* Takes whatever the sentence leaves, so the drawing never sits under the text. */}
                <div className="relative min-h-0 flex-1">
                    <TopicIcon topic={topic} className="absolute -bottom-12 -right-10 h-[calc(100%+40px)] max-h-52 w-auto -rotate-6" />
                </div>
                <div className="absolute bottom-5 left-5 max-w-[55%] space-y-2">
                    {hintLine}
                    <RevealButton onReveal={handleReveal} />
                </div>
            </div>
        ) : (
            <>
                <div className="relative flex shrink-0 items-end justify-between gap-3 border-b-2 border-[var(--outline)] p-5 pt-7">
                    <TopicIcon topic={topic} className="absolute right-5 top-5 h-12 w-12" />
                    <div className="min-w-0 pt-8">
                        <p className="break-words font-extrabold lowercase leading-none tracking-[-0.04em]" style={{ fontSize: fitWord(card.word, { gutter: 108, height: 90, max: 52 }) }}>{card.word}</p>
                        {card.ipa && <p className="mt-1.5 font-mono text-sm">/{card.ipa}/</p>}
                    </div>
                    <div className="mt-14">{speak}</div>
                </div>
                <div data-testid="card-back" className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto bg-surface p-5 text-ink">
                    <p className={`font-extrabold leading-tight tracking-tight ${card.translationHint.length <= 24 ? 'text-3xl' : 'text-2xl'}`}>{card.translationHint}</p>
                    <Collocations items={card.collocations} />
                    {extras}
                    <p className="mt-auto pt-2 text-[15px] leading-relaxed text-ink-2">{markWord(displayScenario, card.word)}</p>
                </div>
            </>
        );
    }

    return (
        <div className="relative w-full">
            <motion.div
                data-tour-id="swipe-actions"
                drag={!check}
                dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
                dragElastic={0.7}
                whileDrag={{ scale: 1.05 }}
                onDragEnd={(_event, info) => {
                    const threshold = 150;
                    if (Math.abs(info.offset.x) > threshold) {
                        const direction = info.offset.x > 0 ? 'right' : 'left';
                        onSwipe(direction);
                    }
                }}
                // A tap anywhere shows the meaning; framer does not call this after a drag.
                onTap={reveal}
                animate={{ y: index * 5, scale: 1 - index * 0.02, rotate: STACK_TILT[index] ?? 0 }}
                className="w-full"
                style={{ userSelect: 'none', zIndex: 100 - index, perspective: 1200 }}
            >
                <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                        key={side}
                        initial={{ rotateY: -90 }}
                        animate={{ rotateY: 0 }}
                        exit={{ rotateY: 90 }}
                        transition={{ duration: 0.14, ease: 'easeInOut' }}
                    >
                        <div
                            data-testid="vocab-card"
                            data-face={face}
                            className="lx-hard relative mx-2 flex h-[460px] flex-col overflow-hidden rounded-[26px] text-[var(--on-block)] sm:mx-4"
                            style={{ background: TOPIC_BLOCK[topic], containerType: 'inline-size' }}
                        >
                            {sessionCount !== undefined && (
                                <div className="absolute left-0 right-0 top-0 z-10 flex gap-0.5 px-5 pt-2" aria-label={`Phiên: ${sessionCount}/${SESSION_SIZE}`}>
                                    {Array.from({ length: SESSION_SIZE }, (_, i) => (
                                        <span key={i} className={`h-1 flex-1 rounded-full bg-current ${i < sessionCount ? '' : 'opacity-20'}`} />
                                    ))}
                                </div>
                            )}
                            {body}
                        </div>
                    </motion.div>
                </AnimatePresence>
            </motion.div>
        </div>
    );
}

/** The messages, kept at the bottom; the reply scrolls into view when it lands. */
function ChatThread({ revealed, children }: { revealed: boolean; children: React.ReactNode }) {
    const ref = useRef<HTMLDivElement>(null);
    useEffect(() => {
        if (revealed && ref.current) ref.current.scrollTop = ref.current.scrollHeight;
    }, [revealed]);
    return (
        <div ref={ref} data-testid="card-chat" className="-mx-1 mt-3 flex min-h-0 flex-1 flex-col gap-2.5 overflow-y-auto px-1 pb-1 [&>*]:shrink-0">
            {children}
        </div>
    );
}

function RevealButton({ onReveal }: { onReveal: () => void }) {
    return (
        <button type="button" data-tour-id="reveal-button" onClick={onReveal} className="-my-2 self-start py-2 text-[15px] font-bold underline decoration-2 underline-offset-4">
            Chạm để lật
        </button>
    );
}

function SpeakButton({ word, onSpeak }: { word: string; onSpeak: () => void }) {
    return (
        <button
            type="button"
            onClick={(e) => { e.stopPropagation(); onSpeak(); }}
            aria-label={`Nghe phát âm ${word}`}
            className="lx-hard lx-press flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-[var(--on-block)]"
        >
            <Volume2 className="h-5 w-5" />
        </button>
    );
}

function Collocations({ items }: { items?: string[] }) {
    if (!items?.length) return null;
    return (
        <ul aria-label="Hay đi với" className="flex flex-wrap gap-1.5">
            {items.map(c => (
                <li key={c} className="rounded-full border-[1.5px] border-[var(--on-block)] bg-white px-2.5 py-0.5 text-sm font-bold text-[var(--on-block)]">{c}</li>
            ))}
        </ul>
    );
}

function Dots() {
    return (
        <svg viewBox="0 0 36 10" className="h-2.5 w-9" fill="currentColor" aria-hidden>
            <circle cx="5" cy="5" r="4.5" /><circle cx="18" cy="5" r="4.5" /><circle cx="31" cy="5" r="4.5" />
        </svg>
    );
}

const BARS: [number, number][] = [[0, 4], [8, 2], [13, 6], [23, 2], [28, 4], [36, 7], [47, 2], [52, 3], [60, 6], [70, 2], [76, 5], [85, 2], [90, 7], [101, 3], [108, 2], [114, 6]];

function Barcode() {
    return (
        <svg viewBox="0 0 120 40" className="h-9 w-[120px] shrink-0" fill="currentColor" aria-hidden>
            {BARS.map(([x, w]) => <rect key={x} x={x} width={w} height="40" />)}
        </svg>
    );
}

/** The torn end of the receipt. */
function ZigZag() {
    const teeth = Array.from({ length: 21 }, (_, i) => `L${300 - i * 15} ${i % 2 ? 0 : 11}`).join(' ');
    return (
        <svg viewBox="0 0 300 13" preserveAspectRatio="none" className="block h-3.5 w-full shrink-0" aria-hidden>
            <path d={`M0 0H300 ${teeth}Z`} fill="#FFFFFF" />
            <path d={`M300 0 ${teeth}L0 0`} fill="none" stroke="#16150F" strokeWidth="2" vectorEffect="non-scaling-stroke" />
        </svg>
    );
}

/** Splits `text` around each case-insensitive occurrence of `word`. */
function renderWord(text: string, word: string, render: (part: string, key: number) => React.ReactNode): React.ReactNode {
    if (!word) return text;
    const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return text.split(new RegExp(`(${escaped})`, 'gi')).map((part, i) => (part.toLowerCase() === word.toLowerCase() ? render(part.toLowerCase(), i) : part));
}

/** The word as a lime sticker inside the sentence. */
const highlightWord = (text: string, word: string) =>
    renderWord(text, word, (part, key) => (
        <mark key={key} className="rounded-lg border-2 border-[var(--on-block)] bg-accent box-decoration-clone px-1.5 text-on-accent">{part}</mark>
    ));

/** The word underlined, for the sentence shown small. */
const markWord = (text: string, word: string) =>
    renderWord(text, word, (part, key) => (
        <b key={key} className="font-extrabold underline decoration-2 underline-offset-4">{part}</b>
    ));

/** When the word comes back if this check is answered right. */
function recallNextIn(check: RecallCheck, progress: UserCardProgress | undefined): string {
    // An unseen word known without peeking counts as already known (30 days).
    if (check.isNew && !check.peeked) return formatInterval(30);
    const after = updateCardProgress(progress, check.cardId, 'right', check.peeked ? 'hard' : 'good');
    return formatInterval(after.intervalDays ?? 1);
}
