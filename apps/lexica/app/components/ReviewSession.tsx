'use client';

import { Emblem } from './brand/Emblem';
import SendRace from './SendRace';
import ExplainNote from './ExplainNote';
import MnemonicNote from './MnemonicNote';
import { raceFromLog, saveLastRace, type LoggedAnswer } from '../lib/race';
import { aroundBlank, optionDiff } from '../lib/optionDiff';
import { feelFor } from '../lib/engagement/answerFeel';
import { vibrate } from '../lib/engagement/haptics';

import { useState, useCallback, useEffect, useRef } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { ANSWER, answerAnim, popIn, riseIn, slideIn, SPRING } from '../lib/motion';
import { Check, X, Trophy, RotateCcw, BookOpen, Zap, Flame, Lock, Ghost, Shield, Swords, Package, Volume2 } from 'lucide-react';
import { AudioService } from '../lib/audio/AudioService';
import { useLexicaStore } from '../store/lexicaStore';
import { getAllCards, getCard } from '../lib/content/repository';
import TopicIcon from './brand/TopicIcon';
import { TOPIC_BLOCK } from '../lib/brand';
import { fitWord } from '../lib/engagement/cardFace';
import { TOPICS, topicOf } from '../lib/engagement/collection';
import { trackCardEvent } from '../lib/content/events';
import { updateCardProgress } from '../lib/eloAlgorithm';
import { formatInterval } from '../lib/srs';
import { scenarioFor } from '../lib/content/persona';
import type { VocabCardData } from '../types/vocab';
import { useSoundEffects } from '../hooks/useSoundEffects';
import { answer as riskAnswer, bank, initialRisk, LADDER, multiplier, pickNext, total as riskTotal, type RiskState } from '../lib/engagement/risk';
import { getRival, ghostCorrectAt, localDate, recordRun, WIN_STREAK_GOAL, type GhostResult, type Rival } from '../lib/engagement/ghost';
import { reviewDustLine, type ReviewDust } from '../lib/engagement/reviewDust';
import { hasShield, useEconomy } from '../lib/engagement/economy';
import { readShieldsUsed, spendShield } from '../lib/engagement/shields';
import { isHard, mnemonic } from '../lib/engagement/hard';
import { answerDiff, matchAnswer } from '../lib/answerMatch';
import { fromTelex } from '../lib/telex';
import { CardSkeleton } from './ui/Skeleton';

// ─── Types ────────────────────────────────────────────────────────────────────

type QuestionType = 'word-to-meaning' | 'meaning-to-word' | 'fill-in' | 'context-pick' | 'listen-meaning';

interface Question {
    cardId: string;
    type: QuestionType;
    prompt: string;
    answer: string;     // correct answer text
    options: string[];  // 4 shuffled MCQ options (empty for meaning-to-word type-in)
    optionWords?: string[];  // for context-pick: word to blank in each option
    word: string;
    elo: number;
    ipa: string;
    scenario: string;   // full scenario for post-answer reveal
    meaning: string;    // translationHint for post-answer reveal
    hard: boolean;      // one of the learner's hard words (lib/engagement/hard.ts)
    aid: string | null; // memory aid from the word's parts
}

interface Result {
    cardId: string;
    word: string;
    correct: boolean;
    type: QuestionType;
    hard: boolean;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const TIMER_SECONDS = 15;
/** Answered right within this many seconds counts as easy (lib/srs.ts). */
const FAST_SECONDS = 5;
/** Right answers in a row in this review session, for the climbing tone. Reset when a session starts. */
const run = { streak: 0 };
function countRun(correct: boolean): number {
    run.streak = correct ? run.streak + 1 : 0;
    return run.streak;
}
function resetRun() {
    run.streak = 0;
}

/** "8 ngày": when a right answer brings this word back. */
function previewNextIn(cardId: string, fast: boolean): string {
    const progress = useLexicaStore.getState().cardProgress[cardId];
    return formatInterval(updateCardProgress(progress, cardId, 'right', fast ? 'easy' : 'good').intervalDays ?? 1);
}

function shuffle<T>(arr: T[]): T[] {
    return [...arr].sort(() => Math.random() - 0.5);
}

function buildOptions(answer: string, pool: string[], count = 4): string[] {
    const distractors = shuffle(pool.filter(s => s !== answer)).slice(0, count - 1);
    return shuffle([answer, ...distractors]);
}

function blank(sentence: string, word: string): string {
    return sentence.replace(new RegExp(word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), '______');
}

function highlightBlank(sentence: string) {
    const parts = sentence.split('______');
    return parts.map((p, i) => (
        i < parts.length - 1
            ? <span key={i}>{p}<span className="mx-0.5 inline-block select-none rounded border-b-2 border-current px-5" aria-label="chỗ trống">&nbsp;</span></span>
            : <span key={i}>{p}</span>
    ));
}

function highlightWord(sentence: string, word: string) {
    const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const parts = sentence.split(new RegExp(`(${escaped})`, 'gi'));
    return parts.map((p, i) =>
        p.toLowerCase() === word.toLowerCase()
            ? <span key={i} className="text-accent font-bold">{p}</span>
            : <span key={i}>{p}</span>
    );
}

function buildQuestions(dueCardIds: string[], hardIds: ReadonlySet<string> = new Set()): Question[] {
    const { userArchetype: archetype, journeys: understood } = useLexicaStore.getState();
    const sentence = (c: { scenario?: string; scenarios?: VocabCardData['scenarios'] }) => scenarioFor(c, archetype);
    // Distractors from the same branch: a phrase among phrases, a word among words.
    const pools = (branch: 'cert' | 'talk') => {
        const cards = getAllCards().filter(c => (c.branch ?? 'cert') === branch);
        return { words: cards.map(c => c.word), meanings: cards.map(c => c.translationHint) };
    };
    const certPools = pools('cert');
    const talkPools = pools('talk');
    const types: QuestionType[] = ['word-to-meaning', 'meaning-to-word', 'fill-in', 'context-pick'];
    // Giao tiếp phrases are heard more than read: half their questions are listening ones.
    const talkTypes: QuestionType[] = ['listen-meaning', 'listen-meaning', 'listen-meaning', 'word-to-meaning', 'fill-in', 'meaning-to-word'];

    return shuffle(dueCardIds).map(cardId => {
        const card = getAllCards().find(c => c.id === cardId);
        if (!card) return null;

        // A word met but never remembered yet is not asked to be typed from memory.
        const pool = (card.branch === 'talk' ? talkTypes : types).filter(t => t !== 'meaning-to-word' || understood[cardId]);
        const { words: wordPool, meanings: meaningPool } = card.branch === 'talk' ? talkPools : certPools;
        const type = pool[Math.floor(Math.random() * pool.length)];
        const base = {
            cardId,
            word: card.word,
            elo: card.elo,
            ipa: card.ipa ?? '',
            scenario: sentence(card),
            meaning: card.translationHint,
            hard: hardIds.has(cardId),
            aid: mnemonic(card),
        };

        if (type === 'word-to-meaning' || type === 'listen-meaning') {
            return { ...base, type, prompt: card.word, answer: card.translationHint, options: buildOptions(card.translationHint, meaningPool) };
        }
        if (type === 'meaning-to-word') {
            return { ...base, type, prompt: card.translationHint, answer: card.word.toUpperCase(), options: [] };
        }
        if (type === 'fill-in') {
            return {
                ...base, type,
                prompt: blank(sentence(card) || card.word, card.word),
                answer: card.word.toUpperCase(),
                options: buildOptions(card.word.toUpperCase(), wordPool.map(w => w.toUpperCase())),
            };
        }
        // context-pick: which sentence fits this word?
        const distractorCards = shuffle(getAllCards().filter(c => c.id !== cardId)).slice(0, 3);
        const allOptions = shuffle([
            { scenario: sentence(card), word: card.word },
            ...distractorCards.map(c => ({ scenario: sentence(c), word: c.word }))
        ]);
        return {
            ...base,
            type,
            prompt: card.word,
            answer: sentence(card),
            options: allOptions.map(o => o.scenario),
            optionWords: allOptions.map(o => o.word),
        };
    }).filter(Boolean) as Question[];
}

// ─── Sub-components ───────────────────────────────────────────────────────────

const TYPE_LABEL: Record<QuestionType, string> = {
    'word-to-meaning': 'Từ → Nghĩa',
    'meaning-to-word': 'Nghĩa → Từ · gõ đáp án',
    'fill-in': 'Điền từ vào câu',
    'context-pick': 'Câu nào dùng đúng từ này?',
    'listen-meaning': 'Nghe → Nghĩa',
};

function RevealPanel({ question, picked, onContinue }: { question: Question; picked: string | null; onContinue: () => void }) {
    const { buttonPress } = useSoundEffects();
    // On a short phone the panel lands below the fold, with its sticky button over the meaning.
    const ref = useRef<HTMLDivElement>(null);
    useEffect(() => {
        // Braces matter: newer Chrome returns a promise here, which React would take for a cleanup.
        ref.current?.scrollIntoView({ block: 'nearest' });
    }, []);

    return (
        <motion.div
            ref={ref}
            {...riseIn()}
            data-testid="review-reveal"
            className="lx-hard scroll-mb-6 rounded-[22px] bg-surface p-4"
        >
            {/* The poster's back: the meaning, huge, in the topic colour. */}
            <div className="-mx-4 -mt-4 mb-3 rounded-t-[20px] bg-[var(--on-block)] px-5 py-4 text-white">
            {picked && (
                <p className="text-white/75 text-xs mb-2.5 flex items-center gap-1.5 min-w-0">
                    <X className="w-3.5 h-3.5 shrink-0" />
                    <span className="shrink-0">{question.type === 'meaning-to-word' ? 'Bạn gõ:' : 'Bạn chọn:'}</span>
                    <span className="truncate">{picked}</span>
                </p>
            )}
            <div className="flex items-baseline gap-2.5 flex-wrap">
                <Check className="w-4 h-4 self-center shrink-0" aria-label="Đáp án đúng" />
                <p className="text-xl font-extrabold lowercase">{question.word}</p>
                {question.ipa && <p className="text-sm font-mono">/{question.ipa}/</p>}
            </div>
            <p data-testid="review-meaning" className={`mt-1.5 font-extrabold leading-[1.08] tracking-[-0.03em] ${question.meaning.length <= 16 ? 'text-[40px]' : 'text-[26px]'}`} style={{ color: TOPIC_BLOCK[topicOf(getCard(question.cardId) ?? {})] }}>
                {question.meaning}
            </p>
            </div>
            {question.aid && <p className="text-warning text-xs font-mono leading-relaxed mb-2 line-clamp-2">Mẹo nhớ: {question.aid}</p>}
            <ExplainNote cardId={question.cardId} />
            <MnemonicNote cardId={question.cardId} />
            <p className="text-muted text-sm italic leading-relaxed border-t border-line/60 pt-2 line-clamp-2">
                &ldquo;{highlightWord(question.scenario, question.word)}&rdquo;
            </p>
            {/* Sticky so the way on is never below the fold on a short phone. */}
            <button
                onClick={() => {
                    buttonPress();
                    onContinue();
                }}
                className="lx-hard lx-press sticky bottom-3 mt-3 w-full py-3 rounded-xl bg-accent hover:bg-accent-strong text-on-accent text-sm font-extrabold transition-colors active:scale-95"
            >
                Tiếp tục →
            </button>
        </motion.div>
    );
}

function QuestionCard({
    question,
    index,
    total,
    streak,
    rail,
    onAnswer,
}: {
    question: Question;
    index: number;
    total: number;
    streak: number;
    /** The "Liều hay Dừng" pot, drawn as a column beside the question. */
    rail?: React.ReactNode;
    /** `close`: a typed answer with a slip or another form of the word (lib/answerMatch.ts). */
    onAnswer: (correct: boolean, fast?: boolean, close?: boolean) => void;
}) {
    const { click, comboTick, quizWrong: wrongTone, soundEnabled: soundOn } = useSoundEffects();
    const [selected, setSelected] = useState<string | null>(null);
    const [answered, setAnswered] = useState(false);
    const [isCorrect, setIsCorrect] = useState(false);
    const [typedInput, setTypedInput] = useState('');
    const typedRef = useRef('');
    const [close, setClose] = useState<'typo' | 'form' | null>(null);
    /** First letter shown once half the time passed with nothing typed. */
    const [hinted, setHinted] = useState(false);
    const [timeLeft, setTimeLeft] = useState(TIMER_SECONDS);
    const [nextIn, setNextIn] = useState<string | null>(null);
    const [showReveal, setShowReveal] = useState(false);
    const inputRef = useRef<HTMLInputElement>(null);

    // Countdown timer
    useEffect(() => {
        if (answered) return;
        if (timeLeft <= 0) {
            const t = setTimeout(() => {
                setAnswered(true);
                setIsCorrect(false);
                setShowReveal(true);
            }, 0);
            return () => clearTimeout(t);
        }
        const t = setTimeout(() => {
            setTimeLeft(s => s - 1);
            if (question.type === 'meaning-to-word' && timeLeft - 1 <= TIMER_SECONDS / 2 && !typedRef.current.trim()) setHinted(true);
        }, 1000);
        return () => clearTimeout(t);
    }, [timeLeft, answered, question.type]);

    // Auto-focus type-in input
    useEffect(() => {
        if (question.type === 'meaning-to-word') inputRef.current?.focus();
    }, [question.type]);

    // A short tone and buzz per answer; a run of right answers climbs (lib/engagement/answerFeel.ts).
    const feel = (correct: boolean) => {
        const f = feelFor(correct, countRun(correct));
        if (f.sound === 'combo') comboTick(f.combo);
        else wrongTone();
        vibrate(f.buzz, soundOn);
    };

    const handleSelect = (option: string) => {
        if (answered) return;
        click();
        setSelected(option);
        setAnswered(true);
        const correct = option === question.answer;
        setIsCorrect(correct);
        feel(correct);
        if (correct) {
            const fast = timeLeft >= TIMER_SECONDS - FAST_SECONDS;
            setNextIn(previewNextIn(question.cardId, fast));
            setTimeout(() => onAnswer(true, fast), 900);
        } else {
            setShowReveal(true);
        }
    };

    const handleTypeSubmit = () => {
        if (answered || typedInput.trim().length === 0) return;
        click();
        const match = matchAnswer(typedInput, question.answer);
        const correct = match.kind === 'exact';
        feel(correct || match.kind === 'close');
        setAnswered(true);
        setIsCorrect(correct);
        // Close: shown as "Gần đúng" with the right spelling; the learner taps on once they've seen it.
        if (match.kind === 'close') setClose(match.why);
        else if (correct) {
            const fast = timeLeft >= TIMER_SECONDS - FAST_SECONDS;
            setNextIn(previewNextIn(question.cardId, fast));
            setTimeout(() => onAnswer(true, fast), 900);
        } else {
            setShowReveal(true);
        }
    };

    const topic = topicOf(getCard(question.cardId) ?? {});

    return (
        <motion.div
            {...slideIn}
            className="w-full max-w-2xl mx-auto"
        >
            {/* The only bar: question progress. The timer is the ring around the number. */}
            <div className="flex items-center gap-3 mb-4">
                <TimerRing seconds={timeLeft} total={TIMER_SECONDS} label={index + 1} />
                <div className="lx-soft flex-1 h-2.5 bg-surface rounded-full overflow-hidden" role="progressbar" aria-valuenow={index} aria-valuemax={total} aria-label="Tiến độ">
                    <div
                        className="h-full bg-accent rounded-full transition-all duration-500"
                        style={{ width: `${(index / total) * 100}%` }}
                    />
                </div>
                <span className="text-muted text-xs font-mono shrink-0">{index + 1}/{total}</span>
                <AnimatePresence>
                    {streak >= 3 && (
                        <motion.span
                            key="streak"
                            initial={{ scale: 0, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0, opacity: 0 }}
                            transition={SPRING.pop}
                            className="lx-sticker flex items-center gap-1 bg-[var(--topic-money)] px-2 py-0.5 text-[var(--on-block)] text-xs font-extrabold shrink-0 whitespace-nowrap"
                        >
                            <Flame className="w-3 h-3" /> x{streak} liền
                        </motion.span>
                    )}
                </AnimatePresence>
            </div>

            <div className="flex gap-2 sm:gap-3">
            <div className="flex-1 min-w-0">
            {/* Question prompt */}
            <div className="lx-hard relative mb-4 overflow-hidden rounded-[22px] p-5 text-[var(--on-block)]" style={{ background: TOPIC_BLOCK[topic], containerType: 'inline-size' }}>
                <p data-testid="review-type" className="mb-3 flex flex-wrap items-center gap-2 text-xs font-bold">
                    <span className="flex items-center gap-1.5 whitespace-nowrap rounded-full bg-[var(--on-block)] px-2.5 py-1 text-white">
                        <TopicIcon topic={topic} className="h-3.5 w-3.5" />
                        {TOPICS.find(t => t.id === topic)?.label}
                    </span>
                    {TYPE_LABEL[question.type]}
                    {question.hard && <span className="flex items-center gap-1"><Swords className="w-3 h-3" /> Từ khó</span>}
                </p>

                {question.type === 'fill-in' ? (
                    <p data-testid="review-prompt" className="text-xl font-bold leading-snug">
                        {highlightBlank(question.prompt)}
                    </p>
                ) : question.type === 'meaning-to-word' ? (
                    <p data-testid="review-prompt" className={`font-extrabold leading-[1.1] tracking-[-0.03em] ${question.prompt.length <= 16 ? 'text-[40px]' : 'text-[28px]'}`}>{question.prompt}</p>
                ) : question.type === 'listen-meaning' ? (
                    <ListenPrompt key={question.cardId} text={question.prompt} revealed={answered} />
                ) : (
                    // The poster: the word fills the block. Shorter when the options are whole sentences.
                    <p
                        data-testid="review-prompt"
                        className={`flex items-center font-extrabold lowercase leading-[0.95] tracking-[-0.05em] ${question.type === 'word-to-meaning' && !showReveal ? 'min-h-32' : 'pb-1'}`}
                        style={{ fontSize: fitWord(question.prompt, question.type === 'word-to-meaning' && !showReveal ? { height: 130, max: 104 } : { height: 100, max: 56 }) }}
                    >
                        {question.prompt}
                    </p>
                )}

                {showReveal && <Emblem pose="sai" className="pointer-events-none absolute -bottom-3 right-2 h-[76px] w-[76px]" />}
                {answered && (
                    <motion.div {...popIn} className="mt-3 flex items-center gap-1.5 text-sm font-bold">
                        {isCorrect || close ? <Check className="w-4 h-4" /> : <X className="w-4 h-4" />}
                        {isCorrect ? 'Chính xác!' : close ? 'Gần đúng!' : timeLeft <= 0 ? 'Hết giờ!' : 'Sai rồi'}
                        {isCorrect && nextIn && (
                            <span className="ml-1 font-mono text-[11px]">{nextIn === 'mai' ? 'Mai ôn lại' : `Ôn lại sau ${nextIn}`}</span>
                        )}
                    </motion.div>
                )}
            </div>

            {/* MCQ options (all types except meaning-to-word). After a wrong
                answer the reveal takes their place, so the card keeps its
                height and nothing scrolls off a phone screen. */}
            {question.type !== 'meaning-to-word' && !showReveal && (
                <div className="space-y-2">
                    {question.options.map((option, i, all) => {
                        // Faint shared words, bold the part that differs (lib/optionDiff.ts).
                        const parts = question.type === 'context-pick' ? null : optionDiff(all)[i];
                        const isSelected = selected === option;
                        const isCorrectOpt = option === question.answer;
                        // Direction B: idle soft cells; the right answer turns lime; a wrong pick gets a red border and strike.
                        let cls = 'lx-soft lx-press bg-surface text-ink';
                        if (answered && isCorrectOpt) cls = 'lx-hard bg-accent text-on-accent';
                        else if (answered && isSelected && !isCorrectOpt) cls = 'lx-soft bg-surface !border-danger text-ink line-through decoration-danger decoration-2';
                        else if (answered) cls = 'lx-soft bg-surface text-subtle opacity-60';

                        const isLong = question.type === 'context-pick';
                        return (
                            <motion.button
                                key={i}
                                onClick={() => handleSelect(option)}
                                disabled={answered}
                                animate={answerAnim(answered && isCorrectOpt ? 'right' : answered && isSelected ? 'wrong' : null)}
                                transition={ANSWER.transition}
                                className={`w-full px-4 py-3 rounded-2xl text-sm font-semibold text-left transition-all flex items-start gap-3 ${cls}`}
                            >
                                <span className="w-5 h-5 rounded-full border border-current flex items-center justify-center shrink-0 text-xs font-bold mt-0.5">
                                    {answered && isCorrectOpt ? <Check className="w-3 h-3" /> :
                                        answered && isSelected && !isCorrectOpt ? <X className="w-3 h-3" /> :
                                            String.fromCharCode(65 + i)}
                                </span>
                                <span className={isLong ? 'italic leading-snug' : ''}>
                                    {isLong
                                        ? highlightBlank(aroundBlank(blank(option, question.optionWords?.[i] ?? question.word)))
                                        : parts && parts.length > 1
                                            ? parts.map((p, k) => (
                                                <span key={k} className={p.differs ? 'font-semibold' : 'opacity-60'}>
                                                    {k > 0 ? ' ' : ''}{p.text}
                                                </span>
                                            ))
                                            : option}
                                </span>
                            </motion.button>
                        );
                    })}
                </div>
            )}

            {/* Type-in input (meaning-to-word) */}
            {question.type === 'meaning-to-word' && !showReveal && (
                <div className="space-y-3">
                    {hinted && !answered && (
                        <motion.p data-testid="type-hint" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} className="text-sm text-muted">
                            Gợi ý: bắt đầu bằng <span className="font-mono font-bold text-ink">{question.answer[0]}</span>
                        </motion.p>
                    )}
                    <div className={`flex items-center gap-2 border rounded-xl px-4 py-3 transition-colors ${answered
 ? isCorrect ? 'lx-soft bg-surface-2' : close ? 'border-warning/50 bg-warning/5' : 'border-ink/30 bg-ink/[0.03]'
 : 'border-ink/20 bg-ink/[0.02] focus-within:border-accent'
 }`}>
                        <input
                            ref={inputRef}
                            type="text"
                            value={typedInput}
                            onChange={e => {
                                const v = fromTelex(e.target.value);
                                typedRef.current = v;
                                setTypedInput(v.toUpperCase());
                            }}
                            onKeyDown={e => e.key === 'Enter' && handleTypeSubmit()}
                            disabled={answered}
                            placeholder={hinted ? `${question.answer[0]}…` : 'Gõ từ tiếng Anh...'}
                            className="flex-1 bg-transparent text-ink text-xl font-bold tracking-widest outline-none placeholder:text-subtle placeholder:font-normal placeholder:text-base placeholder:tracking-normal"
                            autoComplete="off"
                            spellCheck={false}
                        />
                        {answered && isCorrect && <Check className="w-5 h-5 text-accent shrink-0" />}
                        {answered && close && <Check className="w-5 h-5 text-warning shrink-0" />}
                        {answered && !isCorrect && !close && <X className="w-5 h-5 text-muted shrink-0" />}
                    </div>
                    {!answered ? (
                        <button
                            onClick={handleTypeSubmit}
                            disabled={typedInput.trim().length === 0}
                            className="lx-hard lx-press w-full py-3 rounded-xl bg-accent hover:bg-accent-strong disabled:bg-ink/5 disabled:text-subtle disabled:cursor-not-allowed text-on-accent font-extrabold text-sm transition-colors active:scale-95"
                        >
                            Kiểm tra →
                        </button>
                    ) : close ? (
                        <CloseAnswer why={close} typed={typedInput} answer={question.answer} onContinue={() => onAnswer(true, false, true)} />
                    ) : !isCorrect && (
                        <p className="text-muted text-sm text-center">
                            Đáp án: <span className="text-ink font-bold tracking-wider">{question.answer}</span>
                        </p>
                    )}
                </div>
            )}

            {/* Reveal panel after wrong answer */}
            {showReveal && (
                <RevealPanel
                    question={question}
                    picked={question.type === 'meaning-to-word' ? typedInput.trim() || null : selected}
                    onContinue={() => { setShowReveal(false); onAnswer(false); }}
                />
            )}
            </div>
            {rail}
            </div>
        </motion.div>
    );
}

/** "Gần đúng": the right spelling with the part they missed marked, then on. */
function CloseAnswer({ why, typed, answer, onContinue }: { why: 'typo' | 'form'; typed: string; answer: string; onContinue: () => void }) {
    const { head, mid, tail } = answerDiff(typed, answer);
    return (
        <div data-testid="close-answer" className="space-y-3 text-center">
            <p className="text-sm text-ink-2">
                {why === 'form' ? 'Đúng từ rồi, chỉ khác dạng từ. Đáp án là' : 'Bạn nhớ đúng từ rồi, chỉ khác chút ở cách viết:'}{' '}
                <span className="font-bold tracking-wider text-ink">
                    {head}
                    <span className="text-warning underline decoration-warning/60 underline-offset-4">{mid}</span>
                    {tail}
                </span>
            </p>
            <button onClick={onContinue} className="lx-hard lx-press w-full py-3 rounded-xl bg-accent hover:bg-accent-strong text-on-accent font-extrabold text-sm transition-colors active:scale-95">
                Tiếp tục →
            </button>
        </div>
    );
}

/** A small countdown ring around the question number. */
/** "Nghe → Nghĩa": the phrase is played (again on tap) and only shown once answered. */
function ListenPrompt({ text, revealed }: { text: string; revealed: boolean }) {
    useEffect(() => {
        void AudioService.playText(text, 'en', 0.85);
        return () => AudioService.stop();
    }, [text]);
    return (
        <div className="flex items-center gap-3">
            <button
                type="button"
                onClick={() => void AudioService.playText(text, 'en', 0.75)}
                aria-label="Nghe lại"
                className="lx-hard lx-press flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white text-[var(--on-block)]"
            >
                <Volume2 className="w-5 h-5" />
            </button>
            <p data-testid="review-prompt" className="text-2xl font-extrabold leading-tight tracking-tight">
                {revealed ? text : 'Nghe và chọn nghĩa'}
            </p>
        </div>
    );
}

function TimerRing({ seconds, total, label }: { seconds: number; total: number; label: number }) {
    const r = 13;
    const c = 2 * Math.PI * r;
    const left = Math.max(0, seconds) / total;
    return (
        <span className="relative w-8 h-8 shrink-0 flex items-center justify-center" aria-label={`Câu ${label}, còn ${seconds} giây`}>
            <svg viewBox="0 0 32 32" className="absolute inset-0 -rotate-90">
                <circle cx="16" cy="16" r={r} fill="none" strokeWidth="2.5" className="stroke-ink/10" />
                <circle
                    cx="16"
                    cy="16"
                    r={r}
                    fill="none"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeDasharray={c}
                    strokeDashoffset={c * (1 - left)}
                    className={`transition-[stroke-dashoffset] duration-1000 ease-linear ${seconds <= 5 ? 'stroke-warning' : 'stroke-accent'}`}
                />
            </svg>
            <span className="font-mono text-xs font-bold text-ink">{label}</span>
        </span>
    );
}

/**
 * "Liều hay Dừng" as a narrow column beside the question: the steps x1…x5
 * from the bottom up, lit by the run of right answers; the pot on top and a
 * small Chốt button below. Not banking means the next word is harder.
 */
function RiskRail({ risk, shield, lost, onBank }: { risk: RiskState; shield: boolean; lost: { pot: number; key: number } | null; onBank: () => void }) {
    const { buttonPress } = useSoundEffects();
    // One step lights up per right answer in a row; the next one is outlined.
    const lit = (i: number) => i < risk.step || (i === LADDER.length - 1 && risk.step === i && risk.pot > 0);
    const next = (i: number) => !lit(i) && i === risk.step && risk.pot > 0;
    return (
        <div data-testid="risk-rail" className="relative self-start w-7 sm:w-11 shrink-0 flex flex-col items-center gap-1.5" aria-label={`Hũ ${risk.pot} điểm, nhân x${multiplier(risk)}, đã chốt ${risk.banked}`}>
            <span className="h-4 flex items-center" title={shield ? 'Khiên: thẻ Holo của bạn giữ hũ nếu sai câu này' : undefined}>
                {shield && <Shield className="w-3.5 h-3.5 text-accent" aria-label="Có khiên" />}
            </span>
            <motion.span key={risk.pot} initial={{ scale: 1.3 }} animate={{ scale: 1 }} className="font-mono text-[11px] sm:text-sm font-bold text-accent leading-none">
                {risk.pot}
            </motion.span>
            <div className="w-full flex flex-col-reverse gap-1">
                {LADDER.map((m, i) => (
                    <div
                        key={m}
                        className={`h-8 sm:h-10 w-full rounded-md flex items-center justify-center font-mono text-[10px] transition-colors duration-300 ${lit(i) ? 'bg-accent text-on-accent' : next(i) ? 'border border-line-strong text-accent' : 'bg-ink/[0.06] text-subtle'}`}
                    >
                        <span className="hidden sm:inline">x{m}</span>
                    </div>
                ))}
            </div>
            <button
                type="button"
                onClick={() => {
                    buttonPress();
                    onBank();
                }}
                disabled={risk.pot === 0}
                aria-label={`Chốt ${risk.pot} điểm`}
                className="w-full h-8 lx-soft rounded-lg bg-surface text-ink text-[11px] font-semibold flex items-center justify-center gap-1 hover:border-ink disabled:opacity-40 disabled:cursor-not-allowed active:scale-95 transition"
            >
                <Lock className="w-3 h-3 sm:hidden" />
                <span className="hidden sm:inline">Chốt</span>
            </button>
            <span className="font-mono text-[10px] text-subtle leading-none" title="Điểm đã chốt">{risk.banked}</span>
            {/* A wrong answer: the pot falls out of the column */}
            <AnimatePresence>
                {lost && (
                    <motion.span
                        key={lost.key}
                        initial={{ opacity: 1, y: 0 }}
                        animate={{ opacity: 0, y: 60 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.7, ease: 'easeIn' }}
                        className="pointer-events-none absolute top-5 font-mono text-xs font-bold text-danger"
                    >
                        -{lost.pot}
                    </motion.span>
                )}
            </AnimatePresence>
        </div>
    );
}

/** "Bạn 7 · Hôm qua 6 ▲": right answers so far against the rival at the same time. */
function GhostLine({ rival, mine, startedAt }: { rival: Rival; mine: number; startedAt: number }) {
    const [now, setNow] = useState(() => Date.now());
    useEffect(() => {
        const t = setInterval(() => setNow(Date.now()), 1000);
        return () => clearInterval(t);
    }, []);
    const theirs = ghostCorrectAt(rival.run, now - startedAt);
    const sign = mine > theirs ? '▲' : mine < theirs ? '▼' : '=';
    return (
        <p data-testid="ghost-line" className="font-mono text-[11px] text-muted text-center" aria-label={`Bạn ${mine} câu đúng, ${rival.label} ${theirs} câu`}>
            Bạn <span className="text-ink">{mine}</span> · {rival.short} {theirs}{' '}
            <span className={mine > theirs ? 'text-accent' : mine < theirs ? 'text-warning' : ''}>{sign}</span>
        </p>
    );
}

function GhostSummary({ result, rival }: { result: GhostResult; rival: Rival | null }) {
    if (result.beat === null) {
        return <p className="text-muted text-sm text-center mb-5">Mai bạn sẽ đua với chính lượt này.</p>;
    }
    const diff = Math.abs(result.scoreDiff);
    const who = `bạn ${rival?.label ?? 'hôm qua'}`;
    return (
        <div className={`rounded-xl border p-4 mb-5 text-center ${result.beat ? 'lx-soft bg-surface-2' : 'border-line bg-ink/[0.02]'}`}>
            <p className="text-ink font-semibold flex items-center justify-center gap-2">
                <Ghost className="w-4 h-4" />
                {result.beat ? `Hơn ${who} ${diff} điểm` : diff === 0 ? `Hoà với ${who}` : `Kém ${who} ${diff} điểm`}
            </p>
            <p className="text-muted text-xs mt-1 font-mono">
                {result.correctDiff >= 0 ? '+' : ''}
                {result.correctDiff} câu đúng
            </p>
            <p className="text-muted text-xs mt-1 flex items-center justify-center gap-1.5">
                <Package className="w-3.5 h-3.5" /> Vượt lượt trước {WIN_STREAK_GOAL} ngày liền → 1 Hộp · đang {result.winStreak}/{WIN_STREAK_GOAL}
            </p>
            {result.streakReached && <p className="text-accent text-sm font-semibold mt-2">Thắng bóng ma {WIN_STREAK_GOAL} ngày liền!</p>}
        </div>
    );
}

function ResultScreen({
    results,
    maxStreak,
    score,
    bestPot,
    ghostResult,
    rival,
    dust,
    onRetry,
    onDone,
}: {
    results: Result[];
    maxStreak: number;
    score: number;
    bestPot: number;
    ghostResult: GhostResult | null;
    rival: Rival | null;
    /** What the banked points turned into (null while asking, or on a retry). */
    dust: ReviewDust | null;
    onRetry: () => void;
    /** Inside the Today session: one button on to the next stage. */
    onDone?: () => void;
}) {
    const { buttonPress } = useSoundEffects();
    const archetype = useLexicaStore((s) => s.userArchetype);
    const correct = results.filter(r => r.correct).length;
    const total = results.length;
    const accuracy = Math.round((correct / total) * 100);
    const wrong = results.filter(r => !r.correct);
    const beaten = results.filter(r => r.correct && r.hard);

    return (
        <motion.div
            {...riseIn()}
            className="w-full max-w-2xl mx-auto"
        >
            {/* Score */}
            <div className="text-center mb-6">
                <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-3 lx-soft bg-surface-2">
                    <Trophy className="w-8 h-8 text-accent" />
                </div>
                <p className="text-4xl font-bold text-ink mb-1 font-mono">{score}</p>
                <p className="text-muted text-sm">điểm đã chốt · {correct}/{total} câu đúng</p>
                {dust && <p data-testid="review-dust" className="mt-2 text-sm text-accent">{reviewDustLine(dust)}</p>}
            </div>

            {ghostResult && <GhostSummary result={ghostResult} rival={rival} />}
            {ghostResult && <SendRace />}

            {/* Stats row */}
            <div className="grid grid-cols-3 gap-3 mb-5">
                <div className="bg-ink/[0.02] border border-ink/20 rounded-xl p-3.5 text-center">
                    <p className="text-xs text-muted font-medium mb-1">Độ chính xác</p>
                    <p className="text-2xl font-bold text-ink">{accuracy}%</p>
                </div>
                <div className="bg-ink/[0.02] border border-ink/20 rounded-xl p-3.5 text-center">
                    <p className="text-xs text-muted font-medium mb-1">Hũ lớn nhất</p>
                    <p className="text-2xl font-bold text-accent font-mono">{bestPot}</p>
                </div>
                <div className="bg-ink/[0.02] border border-ink/20 rounded-xl p-3.5 text-center">
                    <p className="text-xs text-muted font-medium mb-1">Combo cao nhất</p>
                    <p className="text-2xl font-bold text-accent flex items-center justify-center gap-1">
                        {maxStreak >= 3 && <Flame className="w-4 h-4" />}{maxStreak}
                    </p>
                </div>
            </div>

            {/* Accuracy bar */}
            <div className="h-1.5 bg-ink/5 border border-ink/10 rounded-full overflow-hidden mb-5">
                <div
                    className="h-full bg-accent rounded-full transition-all duration-700"
                    style={{ width: `${accuracy}%` }}
                />
            </div>

            {beaten.length > 0 && (
                <div className="mb-5 px-4 py-3 rounded-xl border border-warning/40 bg-warning/5 flex items-start gap-3">
                    <Swords className="w-5 h-5 text-warning shrink-0 mt-0.5" />
                    <div>
                        <p className="text-ink text-sm font-semibold">Hạ được {beaten.length} từ khó</p>
                        <p className="text-muted text-sm lowercase">{beaten.map(r => r.word).join(', ')}</p>
                    </div>
                </div>
            )}

            {/* Wrong answers review */}
            {wrong.length > 0 && (
                <div className="mb-5">
                    <p className="text-muted text-xs uppercase font-mono font-semibold mb-2.5">Xem lại từ sai ({wrong.length})</p>
                    <div className="space-y-2">
                        {wrong.map(r => {
                            const card = getAllCards().find(c => c.id === r.cardId);
                            return (
                                <div key={r.cardId} className="px-3.5 py-2.5 rounded-xl bg-ink/[0.02] border border-ink/20 space-y-1">
                                    <div className="flex items-center gap-2">
                                        <X className="w-3.5 h-3.5 text-muted shrink-0" />
                                        <span className="text-ink font-bold tracking-wide text-sm">{r.word}</span>
                                        {card?.ipa && <span className="text-muted text-xs font-mono">/{card.ipa}/</span>}
                                    </div>
                                    {card && (
                                        <>
                                            <p className="text-accent text-xs pl-5">{card.translationHint}</p>
                                            <p className="text-muted text-xs italic pl-5 leading-snug">
                                                &ldquo;{highlightWord(scenarioFor(card, archetype) || card.word, r.word)}&rdquo;
                                            </p>
                                        </>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* Actions */}
            <div className="space-y-3">
                {wrong.length > 0 && (
                    <button
                        onClick={() => {
                            buttonPress();
                            onRetry();
                        }}
                        className="w-full flex items-center justify-center gap-2 py-3 rounded-xl border border-ink/20 bg-ink/[0.02] text-ink-2 hover:border-ink hover:text-ink hover:bg-ink/[0.04] transition-all text-sm font-semibold active:scale-95"
                    >
                        <RotateCcw className="w-4 h-4" />
                        Ôn lại từ sai ({wrong.length})
                    </button>
                )}
                {onDone ? (
                    <button
                        data-testid="stage-next"
                        onClick={() => {
                            buttonPress();
                            onDone();
                        }}
                        className="lx-hard lx-press w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-accent hover:bg-accent-strong text-on-accent font-extrabold text-sm transition-colors active:scale-95"
                    >
                        Tiếp tục →
                    </button>
                ) : (
                <Link
                    href="/"
                    className="lx-hard lx-press w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-accent hover:bg-accent-strong text-on-accent font-extrabold text-sm transition-colors active:scale-95"
                >
                    <Zap className="w-4 h-4" />
                    Học tiếp
                </Link>
                )}
                {!onDone && <Link
                    href="/learned"
                    className="w-full flex items-center justify-center gap-2 py-3 rounded-xl border border-ink/20 bg-ink/[0.02] hover:bg-ink/[0.04] hover:border-ink/30 text-ink-2 hover:text-ink text-sm font-medium transition-all"
                >
                    <BookOpen className="w-4 h-4" />
                    Xem từ đã học
                </Link>}
            </div>
        </motion.div>
    );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

/** Shown once: what the pot is for. */
const INTRO_KEY = 'lexica-review-intro-v1';

function readFlag(key: string): boolean {
    try {
        return typeof window !== 'undefined' && localStorage.getItem(key) === '1';
    } catch {
        return false;
    }
}

function writeFlag(key: string) {
    try {
        localStorage.setItem(key, '1');
    } catch {
        // Private mode: the line just shows again next time.
    }
}

/**
 * A review run: timed questions on the given words, with the "Liều hay Dừng"
 * pot and the race against an earlier run. The /review page and the Ôn stage
 * of the Today session both use it.
 */
export default function ReviewSession({
    dueCardIds,
    subtitle,
    emptyTitle = 'Không có từ cần ôn!',
    emptyText = 'Bạn đã ôn hết tất cả từ đến hạn. Tiếp tục học từ mới nhé.',
    onDone,
}: {
    dueCardIds: string[];
    subtitle: string;
    emptyTitle?: string;
    emptyText?: string;
    /** Set inside the Today session: no page chrome, one button on. */
    onDone?: () => void;
}) {
    const embedded = Boolean(onDone);
    const submitReviewAnswer = useLexicaStore(state => state.submitReviewAnswer);

    // A new session starts its run of right answers from zero.
    useEffect(() => {
        resetRun();
    }, []);

    // The first words of the run sound at once when tapped
    const firstIds = dueCardIds.slice(0, 5).join(',');
    useEffect(() => {
        if (firstIds) AudioService.preload(firstIds.split(','));
    }, [firstIds]);

    // Which words were hard when the run started (kept fixed while answers change progress)
    const hardIdsRef = useRef<Set<string> | null>(null);
    const hardIdsNow = () => {
        if (!hardIdsRef.current) {
            const progress = useLexicaStore.getState().cardProgress;
            hardIdsRef.current = new Set(Object.keys(progress).filter(id => isHard(progress[id])));
        }
        return hardIdsRef.current;
    };

    const [questions, setQuestions] = useState<Question[]>([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [results, setResults] = useState<Result[]>([]);
    const [done, setDone] = useState(false);
    const [streak, setStreak] = useState(0);
    const [maxStreak, setMaxStreak] = useState(0);

    // Liều hay Dừng + race against an earlier session
    const [risk, setRisk] = useState<RiskState>(initialRisk);
    const [lost, setLost] = useState<{ pot: number; key: number } | null>(null);
    const [isRetry, setIsRetry] = useState(false);
    const [rival] = useState<Rival | null>(() => (typeof window === 'undefined' ? null : getRival()));
    const [ghostResult, setGhostResult] = useState<GhostResult | null>(null);
    const [dust, setDust] = useState<ReviewDust | null>(null);
    const [showIntro, setShowIntro] = useState(() => !readFlag(INTRO_KEY));
    const [startedAt, setStartedAt] = useState(0);
    const timeline = useRef<[number, 0 | 1][]>([]);
    // The questions as they were asked and answered, to send as a race to a buddy (#279)
    const raceLog = useRef<LoggedAnswer[]>([]);
    const editions = useEconomy(s => s.state?.editions);
    const claimReward = useEconomy(s => s.claim);
    const reviewDust = useEconomy(s => s.reviewDust);
    const [shieldsUsed, setShieldsUsed] = useState<Set<string>>(() => (typeof window === 'undefined' ? new Set() : readShieldsUsed()));

    // Build questions once dueCardIds is known (store may hydrate after mount)
    useEffect(() => {
        if (dueCardIds.length > 0 && questions.length === 0 && !done) {
            const t = setTimeout(() => setQuestions(buildQuestions(dueCardIds, hardIdsNow())), 0);
            return () => clearTimeout(t);
        }
    }, [dueCardIds, questions.length, done]);

    useEffect(() => {
        if (questions.length === 0 || startedAt !== 0) return;
        const t = setTimeout(() => setStartedAt(Date.now()), 0);
        return () => clearTimeout(t);
    }, [questions.length, startedAt]);

    const finish = useCallback((finalRisk: RiskState, finalResults: Result[]) => {
        const banked = bank(finalRisk);
        setRisk(banked);
        setDone(true);
        if (isRetry) return;
        const result = recordRun({
            date: localDate(),
            score: banked.banked,
            correct: finalResults.filter(r => r.correct).length,
            total: finalResults.length,
            durationMs: Date.now() - startedAt,
            bestPot: banked.bestPot,
            timeline: timeline.current,
        });
        setGhostResult(result);
        const run = raceFromLog(raceLog.current);
        if (run) saveLastRace(run, localDate());
        if (result.streakReached) void claimReward('ghost_streak', localDate()).catch(() => undefined);
        // Banked points become Bụi (10 = 1, capped per day on the server).
        void reviewDust(banked.banked).then(setDust);
    }, [isRetry, startedAt, claimReward, reviewDust]);

    /** Moves to the next question; after Liều the next one is a harder word. */
    const advance = useCallback((risky: boolean) => {
        const next = currentIndex + 1;
        const rest = questions.slice(next);
        const pick = pickNext(rest, questions[currentIndex]?.elo ?? 0, risky);
        if (pick > 0) {
            const reordered = [...questions];
            [reordered[next], reordered[next + pick]] = [reordered[next + pick], reordered[next]];
            setQuestions(reordered);
        }
        setCurrentIndex(next);
    }, [questions, currentIndex]);

    const handleAnswer = useCallback((correct: boolean, fast = false, close = false) => {
        const q = questions[currentIndex];
        const card = getAllCards().find(c => c.id === q.cardId);

        // Recalled fast with most of the timer left: the word can wait longer.
        // Close (a slip or another form): remembered, but it comes back sooner.
        submitReviewAnswer(q.cardId, correct, close ? 'hard' : fast ? 'easy' : 'good');
        trackCardEvent(q.cardId, correct ? 'review_correct' : 'review_wrong');
        timeline.current.push([Date.now() - startedAt, correct ? 1 : 0]);
        raceLog.current.push({ cardId: q.cardId, type: q.type, prompt: q.prompt, options: q.options, answer: q.answer, correct, at: Date.now() - startedAt });

        const newStreak = correct ? streak + 1 : 0;
        setStreak(newStreak);
        setMaxStreak(prev => Math.max(prev, newStreak));

        const newResult: Result = {
            cardId: q.cardId,
            word: card?.word ?? q.cardId,
            correct,
            type: q.type,
            hard: q.hard,
        };
        const allResults = [...results, newResult];
        setResults(allResults);

        // A Holo (or better) edition of this word shields the pot once a day.
        const shielded = !correct && risk.pot > 0 && hasShield(editions?.[q.cardId]) && !shieldsUsed.has(q.cardId);
        if (shielded) setShieldsUsed(spendShield(q.cardId));
        const nextRisk = riskAnswer(risk, correct, shielded);
        setRisk(nextRisk);
        if (!correct && risk.pot > 0 && nextRisk.pot === 0) setLost({ pot: risk.pot, key: Date.now() });

        if (currentIndex + 1 >= questions.length) {
            finish(nextRisk, allResults);
        } else {
            // Leaving points in the pot is the "Liều": the next word is harder.
            advance(nextRisk.pot > 0);
        }
    }, [questions, currentIndex, submitReviewAnswer, streak, results, risk, finish, advance, startedAt, editions, shieldsUsed]);

    const handleRetry = useCallback(() => {
        const wrongIds = results.filter(r => !r.correct).map(r => r.cardId);
        const retryQuestions = buildQuestions(wrongIds, hardIdsNow());
        setQuestions(retryQuestions);
        setCurrentIndex(0);
        setResults([]);
        setDone(false);
        setStreak(0);
        setMaxStreak(0);
        setRisk(initialRisk());
        setLost(null);
        setIsRetry(true);
        setGhostResult(null);
        setDust(null);
    }, [results]);

    // No due cards (store hydrated, genuinely empty)
    if (dueCardIds.length === 0 && questions.length === 0 && !done) {
        return (
            <div className="min-h-screen bg-bg flex flex-col items-center justify-center px-4 text-center gap-4">
                <span className="lx-hard mb-1 block rounded-[28px] px-6 pt-3" style={{ background: TOPIC_BLOCK.social }}><Emblem pose="ngu" className="h-36 w-36" /></span>
                <h1 className="text-2xl font-bold text-ink">{emptyTitle}</h1>
                <p className="text-muted text-sm max-w-xs">{emptyText}</p>
                <Link
                    href="/"
                    className="lx-hard lx-press mt-4 px-6 py-3 rounded-xl bg-accent hover:bg-accent-strong text-on-accent font-extrabold text-sm transition-colors"
                >
                    Học từ mới
                </Link>
            </div>
        );
    }

    return (
        <div className={embedded ? '' : 'min-h-screen px-4 py-8 bg-bg'}>
            <div className="max-w-2xl mx-auto">
                {/* Header */}
                {!embedded && <div className="flex items-center justify-between mb-2">
                    <Link
                        href="/"
                        className="inline-flex items-center gap-2 text-muted hover:text-accent transition-colors group text-sm"
                    >
                        <span className="group-hover:-translate-x-0.5 transition-transform">←</span>
                        Thoát
                    </Link>
                    <div className="text-center">
                        <p className="text-ink font-bold">Ôn tập</p>
                        <p className="text-muted text-xs">{subtitle}</p>
                    </div>
                    <div className="w-12" /> {/* spacer */}
                </div>}

                <div className="h-5 mb-5">
                    {!done && rival && !isRetry && startedAt > 0 && (
                        <GhostLine rival={rival} mine={results.filter(r => r.correct).length} startedAt={startedAt} />
                    )}
                </div>

                {!done && showIntro && questions.length > 0 && (
                    <p data-testid="risk-intro" className="mb-4 text-xs text-muted flex items-start gap-2">
                        <span className="flex-1">Đúng liên tiếp thì hũ nhân lên. Sai là mất phần chưa chốt. Bấm Chốt để giữ điểm.</span>
                        <button
                            type="button"
                            onClick={() => {
                                writeFlag(INTRO_KEY);
                                setShowIntro(false);
                            }}
                            className="text-ink underline shrink-0"
                        >
                            Hiểu rồi
                        </button>
                    </p>
                )}

                <AnimatePresence mode="wait">
                    {done ? (
                        <ResultScreen
                            key="results"
                            results={results}
                            maxStreak={maxStreak}
                            score={riskTotal(risk)}
                            bestPot={risk.bestPot}
                            ghostResult={ghostResult}
                            rival={rival}
                            dust={dust}
                            onRetry={handleRetry}
                            onDone={onDone}
                        />
                    ) : questions.length === 0 ? (
                        <CardSkeleton key="loading" />
                    ) : (
                        <QuestionCard
                            key={currentIndex}
                            question={questions[currentIndex]}
                            index={currentIndex}
                            total={questions.length}
                            streak={streak}
                            onAnswer={handleAnswer}
                            rail={
                                <RiskRail
                                    risk={risk}
                                    lost={lost}
                                    shield={hasShield(editions?.[questions[currentIndex].cardId]) && !shieldsUsed.has(questions[currentIndex].cardId) && risk.pot > 0}
                                    onBank={() => setRisk(bank(risk))}
                                />
                            }
                        />
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
}
