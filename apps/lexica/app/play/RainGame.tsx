'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Flame, Hourglass, Star } from 'lucide-react';
import { CloudShape, Roofs } from '../components/brand/GameArt';
import { Emblem } from '../components/brand/Emblem';
import { isOver, LANES, level, LIVES, newRain, submit, target, tick, type Effect, type Rain } from '../lib/games/rain';
import type { GameAnswer, GameCard } from '../lib/games/rounds';
import { Bar, Over } from './Shell';
import { FIELD, Hearts, PILL, PLATE, SMALL } from './parts';
import { NEXT, OPTION, Stage } from './scenes/parts';
import { GAME_COLOR } from './theme';
import { fromTelex } from '../lib/telex';
import { noteAnswers } from '../lib/games/session';
import { useTallySound } from './useGameSound';

const EFFECT_TEXT: Record<Effect, string> = { heart: 'Thêm một tim', slow: 'Mưa chậm lại', clear: 'Dọn sạch cả màn' };

/** The sky changes with the level: morning, dusk, storm. */
const SKY = [GAME_COLOR.rain, 'var(--color-game-violet)', 'var(--color-game-coral)'];

/**
 * Mưa từ: Vietnamese meanings fall in four lanes; type the English word to
 * clear them before they reach the ground. It starts slow and short, picks up as
 * you clear words, and a missed word eases it off for a few seconds. Golden words
 * give a heart, slow the rain or clear the sky. "Luyện" has no hearts to lose.
 */
export default function RainGame({ cards, onAgain }: { cards: GameCard[]; onAgain: () => void }) {
    const [practice, setPractice] = useState<boolean | null>(null);
    if (practice === null) {
        return (
            <div className="space-y-4">
                <Bar game="rain" title="Mưa từ" score={0} />
                <Stage color={GAME_COLOR.rain} className="overflow-hidden">
                    <CloudShape className="absolute -left-6 top-6 h-14" />
                    <CloudShape className="absolute -right-5 top-14 h-16" />
                    <Emblem pose="nghi" className="mx-auto mt-6 h-36 w-36" />
                    <p className="text-center text-[30px] font-extrabold leading-none tracking-[-0.04em]">Trời sắp mưa từ</p>
                    <p data-prose className="mx-auto max-w-xs text-center font-medium">Nghĩa tiếng Việt rơi xuống. Gõ từ tiếng Anh để phá trước khi chạm mái nhà.</p>
                    <div className="z-10 mb-16 mt-auto grid gap-2.5">
                        <button onClick={() => setPractice(false)} className={`${NEXT} py-2.5 text-left`}>
                            <span className="block text-lg">Thử thách</span>
                            <span data-prose className="block text-[15px] font-medium">{LIVES} tim, rơi nhanh dần, có từ vàng giúp bạn.</span>
                        </button>
                        <button onClick={() => setPractice(true)} className={`${OPTION} py-2.5 text-left`}>
                            <span className="block text-lg font-extrabold">Luyện</span>
                            <span data-prose className="block text-[15px] font-medium">Không mất tim. Từ chạm đất vẫn quay lại phần ôn.</span>
                        </button>
                    </div>
                    <Roofs className="absolute inset-x-0 bottom-0 h-14 w-full" />
                </Stage>
            </div>
        );
    }
    return <Rainfall key={String(practice)} cards={cards} practice={practice} onAgain={onAgain} />;
}

const answersOf = (r: Rain): GameAnswer[] => [...r.cleared.map((id) => ({ cardId: id, correct: true })), ...r.missed.map((id) => ({ cardId: id, correct: false }))];

function Rainfall({ cards, practice, onAgain }: { cards: GameCard[]; practice: boolean; onAgain: () => void }) {
    const [rain, setRain] = useState<Rain>(() => newRain(cards, Math.random, practice));
    useTallySound(rain.cleared.length, rain.missed.length);
    useEffect(() => noteAnswers(answersOf(rain)), [rain.cleared, rain.missed]); // eslint-disable-line react-hooks/exhaustive-deps
    const [typed, setTyped] = useState('');
    const [pop, setPop] = useState<{ id: number; lane: number; text: string }[]>([]);
    const [toast, setToast] = useState<{ id: number; text: string } | null>(null);
    const [stopped, setStopped] = useState(false);
    const last = useRef(0);
    const sky = SKY[Math.min(SKY.length - 1, Math.floor((level(rain) - 1) / 2))];
    const over = isOver(rain) || stopped;

    // The clock: a frame loop moves the drops
    useEffect(() => {
        if (over) return;
        let raf = 0;
        last.current = performance.now();
        const loop = (now: number) => {
            const dt = Math.min(100, now - last.current);
            last.current = now;
            setRain((r) => tick(r, dt));
            raf = requestAnimationFrame(loop);
        };
        raf = requestAnimationFrame(loop);
        return () => cancelAnimationFrame(raf);
    }, [over]);

    const onType = (value: string) => {
        setTyped(value);
        const { rain: next, hit, effect } = submit(rain, value);
        if (!hit) return;
        setRain(next);
        setTyped('');
        setPop((p) => [...p.slice(-4), { id: hit.id, lane: hit.lane, text: `+${next.score - rain.score}` }]);
        setTimeout(() => setPop((p) => p.filter((x) => x.id !== hit.id)), 700);
        if (effect) {
            setToast({ id: hit.id, text: EFFECT_TEXT[effect] });
            setTimeout(() => setToast((t) => (t?.id === hit.id ? null : t)), 1800);
        }
    };

    if (over) {
        const answers = answersOf(rain);
        return (
            <div className="space-y-4">
                <Bar game="rain" title="Mưa từ" score={rain.score} progress={1} />
                <Over game="rain" score={rain.score} answers={answers} onAgain={onAgain} line={`${rain.cleared.length} từ, chuỗi dài nhất ×${rain.best}${practice ? ' · chế độ luyện' : ''}`} />
            </div>
        );
    }

    const aim = target(rain, typed);
    return (
        <div className="space-y-3">
            <Bar game="rain" title="Mưa từ" score={rain.score} right={<span className="text-sm font-bold text-muted">Cấp {level(rain)}</span>} />

            {/* The sky */}
            <div data-testid="stage" className="relative h-[56vh] min-h-72 overflow-hidden rounded-[28px] border-2 border-[var(--outline)] text-[var(--on-block)] shadow-[4px_4px_0_var(--outline)] transition-colors duration-700" style={{ background: sky }}>
                <CloudShape className="absolute -left-8 top-16 h-14 opacity-60" />
                <CloudShape className="absolute -right-6 top-36 h-16 opacity-60" />
                <div className="absolute inset-x-3 top-3 z-20 flex items-center justify-between gap-2">
                    {practice ? <button onClick={() => setStopped(true)} className={SMALL}>Xong, xem kết quả</button> : <Hearts n={rain.lives} max={LIVES} />}
                    <span className="flex items-center gap-1.5">
                        {rain.slowMs > 0 && <span className={PILL}><Hourglass className="h-4 w-4" /> Chậm lại</span>}
                        {rain.combo >= 2 && (
                            <motion.span key={rain.combo} initial={{ scale: 1.4 }} animate={{ scale: 1 }} className={PILL}>
                                <Flame className="h-4 w-4" fill="#FF8A4C" stroke="#FF8A4C" /> ×{rain.combo}
                            </motion.span>
                        )}
                    </span>
                </div>
                <Roofs className="absolute inset-x-0 bottom-0 h-12 w-full" />
                {rain.drops.map((d) => {
                    const aimed = aim?.id === d.id;
                    const typedLen = aimed ? typed.trim().length : 0;
                    return (
                        <div key={d.id} className="absolute z-10 w-1/4 px-1" style={{ left: `${(d.lane / LANES) * 100}%`, top: `calc(56px + ${d.y} * (88% - 56px))` }}>
                            <div className={`rounded-xl border-2 border-[var(--on-block)] px-1 py-1.5 text-center text-[13px] font-bold leading-tight ${aimed ? 'shadow-[3px_3px_0_var(--on-block)]' : ''}`} style={{ background: aimed ? 'var(--color-accent)' : d.gold ? '#F2C230' : d.y > 0.7 ? '#FFB8AD' : '#FFFFFF' }}>
                                {d.gold && <Star className="mx-auto mb-0.5 h-4 w-4" fill="#FFFFFF" aria-label="Từ vàng" />}
                                <span className="block break-words">{d.meaning}</span>
                                {/* The first letter and how many letters there are: a nudge, not the word */}
                                <span className="mt-0.5 block overflow-hidden whitespace-nowrap text-[13px] font-extrabold tracking-[0.08em]">
                                    {[...d.word].map((ch, k) => <span key={k} className={k < typedLen ? '' : 'opacity-60'}>{k === 0 || k < typedLen || ch === ' ' ? ch : '·'}</span>)}
                                </span>
                            </div>
                        </div>
                    );
                })}
                <AnimatePresence>
                    {pop.map((p) => (
                        <motion.span key={p.id} initial={{ opacity: 1, y: 0, scale: 0.6 }} animate={{ opacity: 0, y: -44, scale: 1.2 }} exit={{ opacity: 0 }} transition={{ duration: 0.7 }} className="absolute bottom-16 z-20 w-1/4 text-center text-2xl font-extrabold" style={{ left: `${(p.lane / LANES) * 100}%` }}>
                            {p.text}
                        </motion.span>
                    ))}
                    {toast && (
                        <motion.p key={toast.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className={`${PLATE} absolute inset-x-0 top-16 z-20 mx-auto w-fit px-4 py-2 font-extrabold`}>
                            {toast.text}
                        </motion.p>
                    )}
                </AnimatePresence>
            </div>

            <input
                value={typed}
                onChange={(e) => onType(fromTelex(e.target.value))}
                autoFocus
                autoCapitalize="off"
                autoCorrect="off"
                spellCheck={false}
                aria-label="Gõ từ tiếng Anh"
                placeholder="Gõ tiếng Anh, đủ chữ là tự vỡ"
                className={`${FIELD} lx-hard h-14 w-full px-4 text-lg font-bold`}
            />
        </div>
    );
}
