'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Flame } from 'lucide-react';
import { finished, newMemory, pairCount, timeBonus, turn, turnBack, type Memory } from '../lib/games/memory';
import type { GameAnswer, GameCard } from '../lib/games/rounds';
import { matchBoard } from '../lib/games/rounds';
import { Bar, Over } from './Shell';
import { GAME_COLOR } from './theme';
import { noteAnswers } from '../lib/games/session';
import { useTallySound } from './useGameSound';

/** All cards face up for this long at the start of "Lật nhớ": look, then remember where they are. */
export const PEEK_MS = 3000;
/** The size picked last time, so "Chơi lại" starts from the same choice. */
let lastPairs = 0;
export type MatchMode = 'link' | 'flip';

/**
 * Ghép, two ways to play, the learner picks:
 * - Nối: every card stays face up; tap a word, then its meaning. No luck, a
 *   test of knowing; wrong taps cost a little and end the combo.
 * - Lật nhớ: the cards are turned down after a short look; find the pairs by
 *   memory.
 * Pairs: 4, 6 or 8. Nothing on a card depends on pictures, only the word and
 * its meaning, so a card can never show the wrong thing. Flat colours.
 */
export default function MatchGame({ cards, onAgain }: { cards: GameCard[]; onAgain: () => void }) {
    const max = Math.min(8, cards.length);
    const [setup, setSetup] = useState<{ mode: MatchMode; pairs: number } | null>(null);
    if (!setup) return <MatchSetup max={max} onStart={(mode, pairs) => {
        lastPairs = pairs;
        setSetup({ mode, pairs });
    }} />;
    return <MatchBoardGame cards={cards} mode={setup.mode} pairs={setup.pairs} onAgain={onAgain} />;
}

function MatchSetup({ max, onStart }: { max: number; onStart: (mode: MatchMode, pairs: number) => void }) {
    const sizes = [4, 6, 8].filter((n) => n <= max);
    const [pairs, setPairs] = useState(lastPairs && sizes.includes(lastPairs) ? lastPairs : sizes.includes(6) ? 6 : sizes[sizes.length - 1] ?? 4);
    const c = GAME_COLOR.match;
    const modes: { id: MatchMode; title: string; hint: string }[] = [
        { id: 'link', title: 'Nối', hint: 'Mọi thẻ mở sẵn. Chạm một từ, rồi chạm nghĩa của nó.' },
        { id: 'flip', title: 'Lật nhớ', hint: 'Xem vài giây, thẻ úp lại. Lật tìm cặp bằng trí nhớ.' },
    ];
    return (
        <div className="space-y-4">
            <Bar game="match" title="Ghép" score={0} progress={0} />
            <div className="space-y-2">
                <p className="text-xs font-semibold text-muted">Số cặp</p>
                <div className="flex gap-2">
                    {sizes.map((n) => (
                        <button key={n} onClick={() => setPairs(n)} aria-pressed={pairs === n} className="h-10 flex-1 rounded-xl border-2 text-sm font-bold" style={pairs === n ? { background: c, borderColor: c, color: 'var(--color-on-status)' } : { borderColor: 'var(--color-line)' }}>
                            {n}
                        </button>
                    ))}
                </div>
            </div>
            <div className="grid gap-2.5">
                {modes.map((m) => (
                    <button key={m.id} data-testid={`match-mode-${m.id}`} onClick={() => onStart(m.id, pairs)} className="lx-hard rounded-[18px] bg-surface p-4 text-left">
                        <span className="block font-display text-lg font-extrabold text-ink">{m.title}</span>
                        <span className="block text-sm text-muted">{m.hint}</span>
                    </button>
                ))}
            </div>
        </div>
    );
}

function MatchBoardGame({ cards, mode, pairs, onAgain }: { cards: GameCard[]; mode: MatchMode; pairs: number; onAgain: () => void }) {
    const flip = mode === 'flip';
    const [m, setM] = useState<Memory>(() => newMemory(matchBoard(cards, pairs)));
    useTallySound(m.found.length, m.slipped.length);
    useEffect(() => noteAnswers([...new Set([...m.found, ...m.slipped])].map((id) => ({ cardId: id, correct: !m.slipped.includes(id) }))), [m.found, m.slipped]);
    const [seconds, setSeconds] = useState(0);
    const [peek, setPeek] = useState(flip);
    const [peekLeft, setPeekLeft] = useState(Math.ceil(PEEK_MS / 1000));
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
        const t = setInterval(() => setSeconds((x) => x + 1), 1000);
        return () => clearInterval(t);
    }, [done, peek]);
    useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

    const tap = (key: string) => {
        if (peek) return;
        const tile = m.tiles.find((t) => t.key === key);
        let base = m;
        // Nối: a second tap on the same side moves the choice instead of counting as a miss
        if (!flip && tile && m.open.length === 1) {
            const first = m.tiles.find((t) => t.key === m.open[0]);
            if (first && first.kind === tile.kind) base = { ...m, open: [], flips: Math.max(0, m.flips - 1) };
        }
        const { memory, result } = turn(base, key);
        if (result === 'ignored') return;
        setM(memory);
        if (result === 'miss') timer.current = setTimeout(() => setM((x) => turnBack(x)), flip ? 850 : 600);
    };

    if (done) {
        const bonus = timeBonus(seconds);
        const answers: GameAnswer[] = order.map((id) => ({ cardId: id, correct: !m.slipped.includes(id) }));
        return (
            <div className="space-y-4">
                <Bar game="match" title="Ghép" score={m.score + bonus} progress={1} />
                <Over game="match" score={m.score + bonus} answers={answers} onAgain={onAgain} line={`${m.flips} lần chạm · ${seconds}s · combo ×${m.best}${bonus ? ` · +${bonus} điểm tốc độ` : ''}`} />
            </div>
        );
    }

    const tile = (t: (typeof m.tiles)[number]) => {
        const foundPair = m.found.includes(t.pair);
        const isOpen = m.open.includes(t.key);
        const miss = m.open.length === 2 && isOpen && !foundPair;
        const up = flip ? peek || foundPair || isOpen : true;
        const isWord = t.kind === 'word';
        const face = foundPair ? 'color-mix(in srgb, var(--color-accent) 26%, var(--color-surface))' : miss ? 'color-mix(in srgb, var(--color-danger) 16%, var(--color-surface))' : isOpen && !flip ? tintOf(c) : 'var(--color-surface)';
        const text = (
            <>
                <span className={`${isWord ? 'text-base font-extrabold lowercase' : 'text-[13px] font-medium'} break-words`}>{t.text}</span>
                {foundPair && <Check aria-hidden className="absolute right-1.5 top-1.5 h-4 w-4 text-accent" strokeWidth={3} />}
            </>
        );
        const front = (
            <div
                className="lx-hard absolute inset-0 flex items-center justify-center rounded-[16px] p-2 text-center leading-tight text-ink [backface-visibility:hidden]"
                style={{ background: face, borderColor: foundPair ? 'var(--color-accent)' : miss ? 'var(--color-danger)' : isOpen && !flip ? c : undefined, transform: flip ? 'rotateY(180deg)' : undefined }}
            >
                {text}
            </div>
        );
        if (!flip) {
            return (
                <button key={t.key} onClick={() => tap(t.key)} disabled={foundPair} aria-label={t.text} aria-pressed={isOpen} className="relative min-h-14 [perspective:600px]">
                    {front}
                </button>
            );
        }
        return (
            <button key={t.key} onClick={() => tap(t.key)} disabled={up} aria-label={up ? t.text : 'Thẻ úp'} className="relative aspect-square sm:aspect-[3/4] [perspective:600px]">
                <motion.div className="absolute inset-0 [transform-style:preserve-3d]" animate={{ rotateY: up ? 180 : 0, scale: foundPair ? [1, 1.07, 1] : 1 }} transition={{ rotateY: { duration: 0.35 }, scale: { duration: 0.3, delay: 0.3 } }}>
                    <div className="lx-hard absolute inset-0 flex items-center justify-center rounded-[16px] [backface-visibility:hidden]" style={{ background: c }}>
                        <span aria-hidden className="font-display text-4xl font-extrabold text-on-status opacity-80">?</span>
                    </div>
                    {front}
                </motion.div>
            </button>
        );
    };

    const words = m.tiles.filter((t) => t.kind === 'word');
    const meanings = m.tiles.filter((t) => t.kind === 'meaning');

    return (
        <div className="space-y-4">
            <Bar game="match" title="Ghép" score={m.score} progress={m.found.length / pairCount(m)} right={<span className="mr-1 text-subtle">{seconds}s</span>} />
            <div className="flex h-6 items-center justify-between text-xs text-muted">
                <span>
                    {m.found.length}/{pairCount(m)} cặp · {m.flips} lần chạm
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
            {flip ? (
                <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4">{m.tiles.map(tile)}</div>
            ) : (
                <div className="grid grid-cols-2 gap-2.5">
                    <div className="grid content-start gap-2.5">{words.map(tile)}</div>
                    <div className="grid content-start gap-2.5">{meanings.map(tile)}</div>
                </div>
            )}
        </div>
    );
}

const tintOf = (c: string) => `color-mix(in srgb, ${c} 22%, var(--color-surface))`;
