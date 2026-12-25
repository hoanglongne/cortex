'use client';

import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { IchXi } from '../components/brand/IchXi';
import { CountUp } from '../components/Motion';
import { DUR, riseIn, SPRING } from '../lib/motion';
import { ArrowLeft, RotateCcw } from 'lucide-react';
import { useLexicaStore } from '../store/lexicaStore';
import { capture } from '../lib/productAnalytics';
import { finishGame } from '../lib/games/session';
import type { GameAnswer } from '../lib/games/rounds';
import { GAME_COLOR, tint, type GameId } from './theme';
import { useSoundEffects } from '../hooks/useSoundEffects';

/** Top bar every game shares: back, title, the running score, and a thin progress line in the game's hue. */
export function Bar({ game, title, score, progress, right }: { game: GameId; title: string; score: number; progress?: number; right?: React.ReactNode }) {
    const c = GAME_COLOR[game];
    return (
        <div>
            <div className="flex items-center justify-between gap-3">
                <Link href="/play" aria-label="Về trang chơi" className="w-10 h-10 -ml-2 flex items-center justify-center text-muted hover:text-ink">
                    <ArrowLeft className="w-5 h-5" />
                </Link>
                <p className="flex items-center gap-2 font-semibold text-ink">
                    <span aria-hidden className="h-2.5 w-2.5 rounded-full" style={{ background: c }} />
                    {title}
                </p>
                <p className="flex min-w-10 items-center justify-end gap-2 rounded-full px-3 py-1 font-mono text-sm text-ink" style={{ background: tint(c, 16) }}>
                    {right}
                    <motion.span key={score} initial={{ scale: 1.35 }} animate={{ scale: 1 }} transition={SPRING.pop} className="font-bold tabular-nums">
                        {score}
                    </motion.span>
                </p>
            </div>
            {progress !== undefined && (
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface-3" role="progressbar" aria-valuenow={Math.round(progress * 100)} aria-valuemin={0} aria-valuemax={100}>
                    <motion.div className="h-full rounded-full" style={{ background: c }} initial={false} animate={{ width: `${Math.max(0, Math.min(1, progress)) * 100}%` }} transition={{ ease: 'linear', duration: DUR.base }} />
                </div>
            )}
        </div>
    );
}

/** The end of a game: score, accuracy, and what it did to review. Applies the answers once. */
export function Over({ game, score, answers, onAgain, line }: { game: GameId; score: number; answers: GameAnswer[]; onAgain: () => void; line?: string }) {
    const applyGame = useLexicaStore((s) => s.applyGame);
    const done = useRef(false);
    const { unlock } = useSoundEffects();
    useEffect(() => {
        if (done.current) return;
        done.current = true;
        unlock();
        if (answers.length || score > 0) applyGame(answers, score);
        // Which games are played to the end, with what result (docs/LEXICA_GAMES_PLAN.md, how to measure)
        const branch = useLexicaStore.getState().path?.branch ?? 'none';
        capture('game_finish', { game, score, right: answers.filter((a) => a.correct).length, total: answers.length, branch, ms: finishGame() });
    }, [answers, score, applyGame, game, unlock]);
    const c = GAME_COLOR[game];
    const right = answers.filter((a) => a.correct).length;
    const pct = answers.length ? Math.round((right / answers.length) * 100) : 0;
    const wrong = answers.length - right;
    return (
        <motion.div
            data-testid="game-over"
            {...riseIn()}
            className="relative overflow-hidden rounded-[28px] border-[2.5px] border-[var(--outline)] p-6 text-center text-[var(--on-block)] shadow-[4px_4px_0_var(--outline)]"
            style={{ background: c }}
        >
            <div className="relative space-y-4">
                <motion.span initial={{ scale: 0, rotate: -30 }} animate={{ scale: 1, rotate: 0 }} transition={SPRING.pop} className="mx-auto block w-fit">
                    <IchXi pose={answers.length > 0 && pct < 50 ? 'nghi' : 'dung'} className="h-32 w-32" />
                </motion.span>
                <div>
                    <p className="font-bold">Điểm của bạn</p>
                    <p className="text-7xl font-extrabold leading-none tracking-[-0.05em] tabular-nums">
                        <CountUp to={score} />
                    </p>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-2 text-sm">
                    {answers.length > 0 && (
                        <span className="rounded-full bg-[var(--on-block)] px-3 py-1.5 font-bold text-white">
                            {right}/{answers.length} đúng · {pct}%
                        </span>
                    )}
                    {line && <span className="rounded-full border-2 border-[var(--on-block)] bg-white px-3 py-1.5 font-bold">{line}</span>}
                </div>
                <p className="mx-auto max-w-xs text-[15px] font-medium">{answers.length === 0 ? 'Ván này không ôn từ nào, nhưng được tính vào mục tiêu hôm nay.' : wrong > 0 ? `${wrong} từ sai sẽ quay lại phần ôn của bạn.` : 'Không từ nào sai. Những từ đúng được tính một lần nhớ.'}</p>
                <div className="grid grid-cols-2 gap-2 pt-1">
                    <button onClick={onAgain} className="lx-hard lx-press h-12 rounded-2xl bg-white font-extrabold flex items-center justify-center gap-2">
                        <RotateCcw className="w-4 h-4" /> Chơi lại
                    </button>
                    <Link href="/play" className="lx-hard lx-press h-12 rounded-2xl bg-[var(--on-block)] text-white font-extrabold flex items-center justify-center">
                        Game khác
                    </Link>
                </div>
            </div>
        </motion.div>
    );
}
