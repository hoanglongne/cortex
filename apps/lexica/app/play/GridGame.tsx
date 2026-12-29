'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Eraser, Lightbulb } from 'lucide-react';
import { isStep, makeBoard, matchPlaced, SIZE, wordPoints } from '../lib/games/grid';
import type { GameAnswer, GameCard } from '../lib/games/rounds';
import { Bar, Over } from './Shell';
import { PILL, PLATE, SMALL } from './parts';
import { Stage } from './scenes/parts';
import { GAME_COLOR } from './theme';
import { noteAnswers } from '../lib/games/session';
import { useTallySound } from './useGameSound';

const SECONDS = 90;
const WORDS = 4;
/** Seconds added each time a board is cleared. */
const BONUS_SECONDS = 25;
const HINT_COST = 15;

/**
 * Bẫy chữ: a 4×4 grid with some of my words hidden as paths. The clues are
 * their meanings; tap touching letters to trace a word. Clear a board and a
 * new one (with one more word, up to six) comes with extra seconds, until time
 * runs out. Longer words score far more; a hint lights the first letter of
 * the next word for a few points.
 */
export default function GridGame({ cards, onAgain }: { cards: GameCard[]; onAgain: () => void }) {
    const [round, setRound] = useState(0);
    const [seen] = useState(() => new Set<string>()); // spellings used on earlier boards (a mutable set, kept across re-renders)
    const board = useMemo(() => makeBoard(cards, Math.min(WORDS + round, 6), Math.random, seen), [cards, round, seen]);
    const [past, setPast] = useState<GameAnswer[]>([]);
    const [cleared, setCleared] = useState(0);
    const [path, setPath] = useState<number[]>([]);
    const [found, setFound] = useState<string[]>([]);
    useTallySound(found.length, 0);
    useEffect(() => noteAnswers([...past, ...board.placed.filter((p) => found.includes(p.word)).map((p) => ({ cardId: p.cardId, correct: true }))]), [past, board, found]);
    const [score, setScore] = useState(0);
    const [left, setLeft] = useState(SECONDS);
    const [flash, setFlash] = useState<'ok' | 'no' | null>(null);
    const [hintCell, setHintCell] = useState<number | null>(null);
    const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
    const all = board.placed.length;
    const finished = left <= 0 || all === 0;
    const done = all > 0 && found.length === all;

    useEffect(() => {
        if (finished) return;
        const t = setInterval(() => setLeft((l) => l - 1), 1000);
        return () => clearInterval(t);
    }, [finished]);
    useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

    useEffect(() => {
        if (!done || left <= 0) return;
        // Board cleared: bank its words, add time, deal the next board
        const t = setTimeout(() => {
            setPast((a) => [...a, ...board.placed.map((p) => ({ cardId: p.cardId, correct: true }))]);
            board.placed.forEach((p) => seen.add(p.word));
            setCleared((n) => n + 1);
            setLeft((l) => l + BONUS_SECONDS);
            setScore((s) => s + 50);
            setFound([]);
            setPath([]);
            setHintCell(null);
            setRound((r) => r + 1);
        }, 700);
        return () => clearTimeout(t);
    }, [done]); // eslint-disable-line react-hooks/exhaustive-deps

    const spelled = path.map((i) => board.cells[i]).join('');

    const tap = (i: number) => {
        if (finished) return;
        setHintCell(null);
        const at = path.indexOf(i);
        let next: number[];
        if (at >= 0) next = at === path.length - 1 ? path.slice(0, -1) : path.slice(0, at + 1);
        else if (path.length === 0 || isStep(path[path.length - 1], i)) next = [...path, i];
        else next = [i];
        setPath(next);
        const hit = matchPlaced(board, next, new Set(found));
        if (hit) {
            const bonus = left > 60 ? 1.25 : 1;
            setFound((f) => [...f, hit.word]);
            setScore((s) => s + Math.round(wordPoints(hit.word) * bonus));
            setFlash('ok');
            timer.current = setTimeout(() => {
                setFlash(null);
                setPath([]);
            }, 450);
        }
    };

    const hint = () => {
        const next = board.placed.find((p) => !found.includes(p.word));
        if (!next || finished) return;
        setHintCell(next.path[0]);
        setScore((s) => Math.max(0, s - HINT_COST));
        setPath([]);
    };

    if (finished) {
        const answers: GameAnswer[] = [...past, ...board.placed.map((p) => ({ cardId: p.cardId, correct: found.includes(p.word) }))];
        const total = past.length + all;
        const got = past.length + found.length;
        return (
            <div className="space-y-4">
                <Bar game="grid" title="Bẫy chữ" score={score} progress={got / Math.max(1, total)} />
                <Over game="grid" score={score} answers={answers} onAgain={onAgain} line={`${cleared} bảng xong · ${got} từ`} />
            </div>
        );
    }

    // Centre of a cell in a 100×100 box, for the line that follows the finger
    const at = (i: number) => `${((i % SIZE) + 0.5) * (100 / SIZE)},${(Math.floor(i / SIZE) + 0.5) * (100 / SIZE)}`;
    return (
        <div className="space-y-4">
            <Bar game="grid" title="Bẫy chữ" score={score} progress={Math.min(1, left / SECONDS)} right={<span className={`text-sm font-bold tabular-nums ${left <= 15 ? 'text-danger' : 'text-muted'}`}>{left}s</span>} />
            <Stage color={GAME_COLOR.grid}>
                <div className="flex items-center justify-between gap-2">
                    <p className="text-lg font-extrabold leading-tight">Tìm {all} từ trốn trong bảng</p>
                    <span className={PILL}>Bảng {round + 1}</span>
                </div>

                {/* Clues: one per hidden word */}
                <ul className={`${PLATE} divide-y-2 divide-dashed divide-[#cfcab9] px-3.5`} aria-label="Từ cần tìm">
                    {board.placed.map((p) => {
                        const done = found.includes(p.word);
                        return (
                            <li key={p.word} className="flex min-h-10 items-center justify-between gap-3 py-1.5 text-[15px]">
                                <span data-prose className={`font-medium leading-tight ${done ? 'opacity-55' : ''}`}>{p.meaning}</span>
                                {done ? (
                                    <motion.span initial={{ scale: 0.6 }} animate={{ scale: 1 }} className="flex shrink-0 items-center gap-1 rounded-lg border-2 border-[var(--on-block)] bg-accent px-2 font-extrabold"><Check className="h-4 w-4" strokeWidth={3.5} />{p.word}</motion.span>
                                ) : (
                                    <span className="shrink-0 whitespace-nowrap font-extrabold uppercase tracking-[0.12em]" aria-label={`${p.word.length} chữ, bắt đầu bằng ${p.word[0]}`}>{p.word[0]}{'·'.repeat(p.word.length - 1)}</span>
                                )}
                            </li>
                        );
                    })}
                </ul>

                {/* The grid: letter tiles on a wooden board */}
                <div className="mx-auto w-full max-w-sm rounded-[24px] border-2 border-[var(--on-block)] bg-[#C98B4B] p-3 shadow-[3px_3px_0_var(--on-block)]">
                    <div className="relative grid gap-2.5" style={{ gridTemplateColumns: `repeat(${SIZE}, minmax(0, 1fr))` }}>
                        {board.cells.map((ch, i) => {
                            const on = path.includes(i);
                            const inFound = board.placed.some((p) => found.includes(p.word) && p.path.includes(i));
                            return (
                                <motion.button
                                    key={i}
                                    onClick={() => tap(i)}
                                    animate={flash === 'ok' && on ? { scale: [1, 1.15, 1] } : { scale: 1 }}
                                    aria-label={`Chữ ${ch}`}
                                    aria-pressed={on}
                                    className={`flex aspect-square items-center justify-center rounded-2xl border-2 border-[var(--on-block)] text-[28px] font-extrabold uppercase transition-colors ${on ? '' : 'shadow-[0_4px_0_var(--on-block)]'}`}
                                    style={{ background: on ? 'var(--color-accent)' : hintCell === i ? '#FF7BA0' : inFound ? '#E3C69A' : '#FFF3D6' }}
                                >
                                    {ch}
                                </motion.button>
                            );
                        })}
                        {path.length > 1 && (
                            <svg aria-hidden viewBox="0 0 100 100" className="pointer-events-none absolute inset-0 h-full w-full">
                                <polyline points={path.map(at).join(' ')} fill="none" stroke="#16150F" strokeOpacity="0.28" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                        )}
                    </div>
                </div>

                <div className="mt-auto flex items-stretch gap-2">
                    <div className={`${PLATE} flex h-14 min-w-0 flex-1 items-center justify-center rounded-2xl text-2xl font-extrabold uppercase tracking-[0.12em] ${flash === 'ok' ? 'bg-accent' : ''}`} aria-live="polite">
                        <AnimatePresence mode="wait">
                            <motion.span key={spelled || 'empty'} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                                {spelled || <span className="whitespace-nowrap text-sm font-medium normal-case tracking-normal">Chạm chữ liền nhau</span>}
                            </motion.span>
                        </AnimatePresence>
                    </div>
                    <button onClick={() => setPath([])} aria-label="Xoá" className={`${SMALL} w-14 px-0`}><Eraser className="h-6 w-6" /></button>
                    <button onClick={hint} aria-label={`Gợi ý, trừ ${HINT_COST} điểm`} className={`${SMALL} w-14 px-0`}><Lightbulb className="h-6 w-6" fill="#F2C230" /></button>
                </div>
                <p data-prose className="text-center text-[15px] font-medium">Đi chéo cũng được, mỗi ô một lần. Xong bảng được thêm {BONUS_SECONDS} giây.</p>
            </Stage>
        </div>
    );
}
