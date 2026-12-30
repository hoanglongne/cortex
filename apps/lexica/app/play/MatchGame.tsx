'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Flame } from 'lucide-react';
import { finished, newMemory, pairCount, timeBonus, turn, turnBack, type Memory } from '../lib/games/memory';
import type { GameAnswer, GameCard } from '../lib/games/rounds';
import { matchBoard } from '../lib/games/rounds';
import { Bar, Over } from './Shell';
import { Emblem } from '../components/brand/Emblem';
import { PILL, PLATE, SMALL } from './parts';
import { Stage } from './scenes/parts';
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
    const modes: { id: MatchMode; title: string; hint: string }[] = [
        { id: 'link', title: 'Nối', hint: 'Mọi thẻ mở sẵn. Chạm một từ, rồi chạm nghĩa của nó.' },
        { id: 'flip', title: 'Lật nhớ', hint: 'Xem vài giây, thẻ úp lại. Lật tìm cặp bằng trí nhớ.' },
    ];
    return (
        <div className="space-y-4">
            <Bar game="match" title="Ghép" score={0} />
            <Stage color={GAME_COLOR.match}>
                <p className="text-[28px] font-extrabold leading-none tracking-[-0.04em]">Chơi kiểu nào?</p>
                <div className="flex items-center gap-2" role="group" aria-label="Số cặp">
                    <span className="mr-1 font-bold">Số cặp</span>
                    {sizes.map((n) => (
                        <button key={n} onClick={() => setPairs(n)} aria-pressed={pairs === n} className={`lx-press h-11 flex-1 rounded-2xl border-2 border-[var(--on-block)] text-lg font-extrabold ${pairs === n ? 'bg-[var(--on-block)] text-white' : 'bg-white'}`}>
                            {n}
                        </button>
                    ))}
                </div>
                <div className="mt-1 grid flex-1 gap-3">
                    {modes.map((m) => (
                        <button key={m.id} data-testid={`match-mode-${m.id}`} onClick={() => onStart(m.id, pairs)} className={`${PLATE} lx-hard lx-press flex flex-col justify-between gap-3 p-4 text-left`}>
                            {m.id === 'link' ? <LinkArt /> : <FlipArt />}
                            <span>
                                <span className="block text-2xl font-extrabold tracking-[-0.03em]">{m.title}</span>
                                <span data-prose className="block text-[15px] font-medium">{m.hint}</span>
                            </span>
                        </button>
                    ))}
                </div>
            </Stage>
        </div>
    );
}

const INK = { stroke: '#16150F', strokeWidth: 4, strokeLinejoin: 'round', strokeLinecap: 'round' } as const;
/** Two columns with a line between a pair. */
const LinkArt = () => (
    <svg viewBox="0 0 240 92" aria-hidden className="mx-auto h-24">
        <g {...INK}>
            <path d="M92 21C140 21 104 71 148 71" fill="none" strokeWidth="6" />
            <rect x="8" y="6" width="84" height="32" rx="10" fill="#C6F432" /><rect x="8" y="54" width="84" height="32" rx="10" fill="#8CD4FF" />
            <rect x="148" y="6" width="84" height="32" rx="10" fill="#FF7BA0" /><rect x="148" y="54" width="84" height="32" rx="10" fill="#C6F432" />
            <path d="M26 22h40M26 70h30M166 22h30M166 70h44" fill="none" strokeWidth="5" />
        </g>
    </svg>
);
/** Cards face down, one just turned. */
const FlipArt = () => (
    <svg viewBox="0 0 240 92" aria-hidden className="mx-auto h-24">
        <g {...INK}>
            {[14, 72, 188].map((x) => <g key={x}><rect x={x} y="8" width="46" height="74" rx="9" fill="#FF7BA0" /><path d={`M${x + 14} 34l18 22M${x + 32} 34L${x + 14} 56`} fill="none" strokeWidth="6" /></g>)}
            <g transform="rotate(8 152 44)"><rect x="129" y="4" width="46" height="74" rx="9" fill="#C6F432" /><path d="M140 34h24M140 48h16" fill="none" strokeWidth="5" /></g>
        </g>
    </svg>
);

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
        const face = foundPair ? 'var(--color-accent)' : miss ? '#FFB8AD' : isOpen && !flip ? '#F2C230' : '#FFFFFF';
        const front = (
            <div
                className="lx-hard absolute inset-0 flex items-center justify-center rounded-[16px] p-2 text-center leading-tight text-[var(--on-block)] [backface-visibility:hidden]"
                style={{ background: face, transform: flip ? 'rotateY(180deg)' : undefined }}
            >
                <span className={`${isWord ? 'text-[17px] font-extrabold lowercase' : 'text-sm font-semibold'} min-w-0 break-words`}>{t.text}</span>
                {foundPair && <Check aria-hidden className="absolute right-1.5 top-1.5 h-4 w-4" strokeWidth={4} />}
            </div>
        );
        if (!flip) {
            return (
                <button key={t.key} onClick={() => tap(t.key)} disabled={foundPair} aria-label={t.text} aria-pressed={isOpen} className="lx-press relative min-h-[60px] [perspective:600px]">
                    {front}
                </button>
            );
        }
        return (
            <button key={t.key} onClick={() => tap(t.key)} disabled={up} aria-label={up ? t.text : 'Thẻ úp'} className="relative aspect-square sm:aspect-[3/4] [perspective:600px]">
                <motion.div className="absolute inset-0 [transform-style:preserve-3d]" animate={{ rotateY: up ? 180 : 0, scale: foundPair ? [1, 1.07, 1] : 1 }} transition={{ rotateY: { duration: 0.35 }, scale: { duration: 0.3, delay: 0.3 } }}>
                    <div className="lx-hard absolute inset-0 flex items-center justify-center rounded-[16px] bg-[#FF7BA0] [backface-visibility:hidden]">
                        <span aria-hidden className="absolute inset-1.5 rounded-[11px] border-2 border-[var(--on-block)] opacity-40" />
                        <Emblem pose="ngu" className="h-3/5 w-3/5" />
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
            <Bar game="match" title="Ghép" score={m.score} progress={m.found.length / pairCount(m)} right={<span className="text-sm font-bold tabular-nums text-muted">{seconds}s</span>} />
            <Stage color={GAME_COLOR.match}>
                {peek ? (
                    <div data-testid="match-peek" className="flex min-h-11 items-center justify-between gap-3">
                        <span data-prose className="font-extrabold leading-tight">Nhìn kỹ, nhớ chỗ nhé… {peekLeft}</span>
                        <button onClick={() => setPeek(false)} className={SMALL}>Bắt đầu ngay</button>
                    </div>
                ) : (
                    <div className="flex min-h-11 items-center justify-between gap-2">
                        <span className="font-extrabold">{m.found.length}/{pairCount(m)} cặp <span className="font-medium">· {m.flips} lần chạm</span></span>
                        {m.combo >= 2 && (
                            <motion.span key={m.combo} initial={{ scale: 1.4 }} animate={{ scale: 1 }} className={PILL}>
                                <Flame className="h-4 w-4" fill="#FF8A4C" stroke="#FF8A4C" /> Liền ×{m.combo}
                            </motion.span>
                        )}
                    </div>
                )}
                {flip ? (
                    <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4">{m.tiles.map(tile)}</div>
                ) : (
                    <div className="grid flex-1 grid-cols-2 gap-3">
                        <div className="grid auto-rows-fr gap-2.5">{words.map(tile)}</div>
                        <div className="grid auto-rows-fr gap-2.5">{meanings.map(tile)}</div>
                    </div>
                )}
            </Stage>
        </div>
    );
}
