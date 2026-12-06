'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Flame } from 'lucide-react';
import { finished, newMemory, pairCount, timeBonus, turn, turnBack, type Memory } from '../lib/games/memory';
import type { GameAnswer, GameCard } from '../lib/games/rounds';
import { matchBoard } from '../lib/games/rounds';
import { Bar, Over } from './Shell';
import { GAME_COLOR, tint } from './theme';
import TopicIcon from '../components/brand/TopicIcon';
import { TOPIC_BLOCK } from '../lib/brand';
import { topicOf } from '../lib/engagement/collection';

const PAIRS = 6;
/** All cards face up for this long at the start: look, then remember where they are. */
export const PEEK_MS = 3000;

/**
 * Ghép as a memory game: twelve cards, words and meanings mixed in one grid.
 * First a three-second look at every card (the board is the same for everyone
 * who looks closely, so the game is about remembering, not luck). Then they turn
 * face down; turn two, and a word and its meaning stay up in the word's topic
 * colour, any other pair turns back. Matches in a row build a combo; a quick
 * board earns a time bonus. Flat colours like the rest of the app (direction B):
 * a word is a topic-coloured card with the topic's icon, a meaning is a plain card.
 */
export default function MatchGame({ cards, onAgain }: { cards: GameCard[]; onAgain: () => void }) {
    const [m, setM] = useState<Memory>(() => newMemory(matchBoard(cards, PAIRS)));
    const [seconds, setSeconds] = useState(0);
    const [peek, setPeek] = useState(true);
    const [peekLeft, setPeekLeft] = useState(Math.ceil(PEEK_MS / 1000));
    const byId = useMemo(() => new Map(cards.map((card) => [card.id, card])), [cards]);
    const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
    const order = useMemo(() => [...new Set(m.tiles.map((t) => t.pair))], [m.tiles]);
    const c = GAME_COLOR.match;
    const done = finished(m);

    useEffect(() => {
        if (!peek) return;
        const end = setTimeout(() => setPeek(false), PEEK_MS);
        const tick = setInterval(() => setPeekLeft((n) => Math.max(1, n - 1)), 1000);
        return () => {
            clearTimeout(end);
            clearInterval(tick);
        };
    }, [peek]);
    useEffect(() => {
        if (done || peek) return;
        const t = setInterval(() => setSeconds((s) => s + 1), 1000);
        return () => clearInterval(t);
    }, [done, peek]);
    useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

    const tap = (key: string) => {
        if (peek) return;
        const { memory, result } = turn(m, key);
        if (result === 'ignored') return;
        setM(memory);
        if (result === 'miss') timer.current = setTimeout(() => setM((x) => turnBack(x)), 850);
    };

    if (done) {
        const bonus = timeBonus(seconds);
        const answers: GameAnswer[] = order.map((id) => ({ cardId: id, correct: !m.slipped.includes(id) }));
        return (
            <div className="space-y-4">
                <Bar game="match" title="Ghép" score={m.score + bonus} progress={1} />
                <Over game="match" score={m.score + bonus} answers={answers} onAgain={onAgain} line={`${m.flips} lần lật · ${seconds}s · combo ×${m.best}${bonus ? ` · +${bonus} điểm tốc độ` : ''}`} />
            </div>
        );
    }

    return (
        <div className="space-y-4">
            <Bar game="match" title="Ghép" score={m.score} progress={m.found.length / pairCount(m)} right={<span className="mr-1 text-subtle">{seconds}s</span>} />
            <div className="flex h-6 items-center justify-between text-xs text-muted">
                <span>
                    {m.found.length}/{pairCount(m)} cặp · {m.flips} lần lật
                </span>
                {m.combo >= 2 && (
                    <motion.span key={m.combo} initial={{ scale: 1.4 }} animate={{ scale: 1 }} className="flex items-center gap-1 font-semibold text-warning">
                        <Flame className="h-3.5 w-3.5" /> Combo ×{m.combo}
                    </motion.span>
                )}
            </div>
            {peek && (
                <div data-testid="match-peek" className="flex items-center justify-between gap-3 rounded-2xl px-4 py-2 text-sm font-semibold text-on-status" style={{ background: c }}>
                    <span>Nhìn kỹ và nhớ vị trí… {peekLeft}</span>
                    <button onClick={() => setPeek(false)} className="rounded-lg bg-black/15 px-3 py-1 text-xs font-bold">
                        Bắt đầu ngay
                    </button>
                </div>
            )}
            <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4">
                {m.tiles.map((t) => {
                    const foundPair = m.found.includes(t.pair);
                    const up = peek || foundPair || m.open.includes(t.key);
                    const miss = m.open.length === 2 && m.open.includes(t.key) && !foundPair;
                    const topic = topicOf(byId.get(t.pair) ?? {});
                    const block = TOPIC_BLOCK[topic];
                    const isWord = t.kind === 'word';
                    return (
                        <button key={t.key} onClick={() => tap(t.key)} disabled={up} aria-label={up ? t.text : 'Thẻ úp'} className="relative aspect-square sm:aspect-[3/4] [perspective:600px]">
                            <motion.div
                                className="absolute inset-0 [transform-style:preserve-3d]"
                                animate={{ rotateY: up ? 180 : 0, scale: foundPair ? [1, 1.07, 1] : 1 }}
                                transition={{ rotateY: { duration: 0.35 }, scale: { duration: 0.3, delay: 0.3 } }}
                            >
                                {/* Back: a solid card with a mark */}
                                <div className="lx-hard absolute inset-0 flex items-center justify-center rounded-[18px] [backface-visibility:hidden]" style={{ background: c }}>
                                    <span aria-hidden className="font-display text-4xl font-extrabold text-on-status opacity-80">?</span>
                                </div>
                                {/* Front: a word in its topic colour with the topic's icon; a meaning on a plain card */}
                                <div
                                    className={`lx-hard absolute inset-0 flex flex-col items-center justify-center gap-2 rounded-[18px] p-2 text-center leading-tight [backface-visibility:hidden] [transform:rotateY(180deg)] ${isWord ? 'font-extrabold text-[var(--on-block)]' : 'font-medium'}`}
                                    style={{
                                        background: isWord ? block : foundPair ? tint(block, 30) : miss ? 'color-mix(in srgb, var(--color-danger) 16%, var(--color-surface))' : 'var(--color-surface)',
                                        color: isWord ? undefined : 'var(--color-ink)',
                                        borderColor: miss ? 'var(--color-danger)' : undefined,
                                    }}
                                >
                                    {isWord && <TopicIcon topic={topic} className="h-7 w-7" />}
                                    <span className={`${isWord ? 'text-base lowercase' : 'text-[13px]'} break-words`}>{t.text}</span>
                                    {foundPair && (
                                        <span aria-hidden className="absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-ink text-bg">
                                            <Check className="h-3 w-3" strokeWidth={3} />
                                        </span>
                                    )}
                                </div>
                            </motion.div>
                        </button>
                    );
                })}
            </div>
            <p className="text-center text-xs text-subtle">Nhìn các thẻ vài giây, rồi lật hai thẻ: một từ và nghĩa của nó thì ở lại. Ghép liền nhau thì được combo.</p>
        </div>
    );
}
