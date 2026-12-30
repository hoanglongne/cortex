'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Flame, Shield } from 'lucide-react';
import { Emblem } from '../components/brand/Emblem';
import { Monster } from '../components/brand/GameArt';
import { SPRING } from '../lib/motion';
import { answer, CRIT_COMBO, fightScore, liveScore, newFight, over, SHIELD_COMBO, STRIKE_SECONDS, won, type Strike } from '../lib/games/boss';
import type { BossRound, GameAnswer } from '../lib/games/rounds';
import { Bar, Over } from './Shell';
import QuestionView from './QuestionView';
import { Hearts, PILL, SMALL } from './parts';
import { Stage } from './scenes/parts';
import { GAME_COLOR } from './theme';
import { useAnswerSound } from './useGameSound';

const NAME = { blitz: 'Từ nghĩa', detective: 'Manh mối', liar: 'Cụm giả', cloze: 'Điền câu', upgrade: 'Nâng cấp' } as const;
const FEEDBACK: Record<Strike, string> = { hit: 'Trúng!', crit: 'ĐÒN MẠNH!', blocked: 'Khiên đỡ đòn', hurt: 'Trùm đánh trúng bạn', late: 'Hết giờ, trùm tấn công' };

/**
 * Trùm cuối: twelve questions in three phases against a boss with a life bar.
 * Quick and chained right answers hit harder; wrong or late ones cost a heart.
 * Chain three for a critical hit, five for a shield. One 50/50.
 */
export default function BossGame({ rounds, onAgain }: { rounds: BossRound[]; onAgain: () => void }) {
    const [fight, setFight] = useState(() => newFight(rounds.length));
    const [i, setI] = useState(0);
    const [picked, setPicked] = useState<number | null>(null);
    const [strike, setStrike] = useState<Strike | null>(null);
    const [hidden, setHidden] = useState<number[]>([]);
    const [left, setLeft] = useState(STRIKE_SECONDS);
    const [answers, setAnswers] = useState<GameAnswer[]>([]);
    useAnswerSound(answers);
    const startedAt = useRef(0);
    const next = useRef<ReturnType<typeof setTimeout> | null>(null);
    const q = rounds[i];
    const finished = over(fight, rounds.length);

    useEffect(() => {
        startedAt.current = Date.now();
    }, [i]);
    useEffect(() => () => { if (next.current) clearTimeout(next.current); }, []);

    const settle = (correct: boolean, late: boolean, choice: number | null) => {
        if (picked !== null || strike !== null || finished) return;
        const ms = late ? null : Date.now() - startedAt.current;
        const r = answer(fight, correct, ms);
        setPicked(choice ?? -1);
        setStrike(r.strike);
        setFight(r.fight);
        setAnswers((a) => [...a, { cardId: q.cardId, correct }]);
        next.current = setTimeout(() => {
            setPicked(null);
            setStrike(null);
            setHidden([]);
            setLeft(STRIKE_SECONDS);
            setI((x) => x + 1);
        }, correct ? 900 : 1500);
    };

    // The boss's clock: it strikes when time runs out
    useEffect(() => {
        if (finished || picked !== null) return;
        const t = setInterval(() => setLeft((l) => l - 1), 1000);
        return () => clearInterval(t);
    }, [finished, picked, i]);
    useEffect(() => {
        // The clock ran out: one state change in answer to a timer, not a derived value
        // eslint-disable-next-line react-hooks/set-state-in-effect
        if (left <= 0) settle(false, true, null);
        // eslint-disable-next-line react-hooks/exhaustive-deps -- once when the clock runs out
    }, [left]);

    const fifty = () => {
        if (fight.fiftyLeft <= 0 || picked !== null) return;
        const wrong = q.options.map((_, n) => n).filter((n) => n !== q.answer);
        setHidden(wrong.sort(() => Math.random() - 0.5).slice(0, 2));
        setFight({ ...fight, fiftyLeft: 0 });
    };

    if (finished) {
        const win = won(fight);
        return (
            <div className="space-y-4">
                <Bar game="boss" title="Trùm cuối" score={fightScore(fight)} progress={1 - fight.boss / 100} />
                <Over game="boss" score={fightScore(fight)} answers={answers} onAgain={onAgain} line={win ? 'Trùm đã gục' : `Trùm còn ${fight.boss}% máu`} />
            </div>
        );
    }

    const face = strike === 'hit' || strike === 'crit' ? 'hurt' : strike === 'hurt' || strike === 'late' ? 'angry' : 'idle';
    const critReady = fight.combo % CRIT_COMBO === CRIT_COMBO - 1;
    return (
        <div className="space-y-4">
            <Bar game="boss" title="Trùm cuối" score={liveScore(fight)} />
            <Stage color={GAME_COLOR.boss}>
                <div className="flex items-center gap-2.5">
                    <span className="text-[15px] font-extrabold">Trùm</span>
                    <div className="h-6 flex-1 overflow-hidden rounded-full border-2 border-[var(--on-block)] bg-white" role="progressbar" aria-label="Máu của trùm" aria-valuenow={fight.boss} aria-valuemin={0} aria-valuemax={100}>
                        <motion.div className="h-full bg-[#A98BFF]" initial={false} animate={{ width: `${fight.boss}%` }} transition={{ type: 'spring', stiffness: 120, damping: 18 }} />
                    </div>
                    <motion.span animate={left <= 5 ? { scale: [1, 1.15, 1] } : undefined} transition={{ repeat: Infinity, duration: 0.6 }} className={`flex h-11 w-11 items-center justify-center rounded-full border-2 border-[var(--on-block)] font-extrabold tabular-nums ${left <= 5 ? 'bg-[#B3261A] text-white' : 'bg-white'}`}>{left}s</motion.span>
                </div>

                {/* The player against the boss */}
                <div className="relative flex items-end justify-between border-b-4 border-[var(--on-block)] px-1">
                    <motion.span animate={face === 'hurt' ? { x: [0, 60, 0] } : face === 'angry' ? { x: [0, -10, 6, 0] } : undefined} transition={{ duration: 0.4 }} className="relative block">
                        <Emblem pose={face === 'hurt' ? 'dung' : face === 'angry' ? 'sai' : 'nghi'} className="h-24 w-24" />
                        {fight.shield && <Shield aria-label="Khiên sẵn sàng" className="absolute -right-3 bottom-2 h-10 w-10" fill="#8CD4FF" stroke="var(--on-block)" strokeWidth={2} />}
                    </motion.span>
                    <Monster life={fight.boss} state={face} className="h-36" />
                    <AnimatePresence>
                        {strike && (
                            <motion.p key={`${i}-${strike}`} initial={{ opacity: 0, scale: 0.5, rotate: -8 }} animate={{ opacity: 1, scale: 1, rotate: -4 }} exit={{ opacity: 0 }} transition={SPRING.pop} role="status" className={`absolute left-0 top-1 w-max rounded-xl border-2 border-[var(--on-block)] px-3 py-1 font-extrabold ${strike === 'crit' ? 'bg-[#F2C230] text-2xl' : strike === 'hit' ? 'bg-accent text-xl' : 'bg-white'}`}>
                                {FEEDBACK[strike]}
                            </motion.p>
                        )}
                    </AnimatePresence>
                </div>

                <div className="flex min-h-11 items-center justify-between gap-2">
                    <Hearts n={fight.hearts} max={3} />
                    <button onClick={fifty} disabled={fight.fiftyLeft <= 0 || picked !== null} className={SMALL}>50/50</button>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                    <span className={PILL}>{NAME[q.mode]} {i + 1}/{rounds.length}</span>
                    {fight.combo > 0 && (
                        <span className={PILL}>
                            <Flame className="h-4 w-4" fill="#FF8A4C" stroke="#FF8A4C" /> ×{fight.combo}
                            {critReady ? ' · câu tới đòn mạnh' : fight.combo % SHIELD_COMBO === SHIELD_COMBO - 1 && !fight.shield ? ' · câu tới có khiên' : ''}
                        </span>
                    )}
                </div>
                <QuestionView key={i} q={q} picked={picked} hidden={hidden} onPick={(n) => settle(n === q.answer, false, n)} />
                {i === 0 && <p data-prose className="text-center text-[15px] font-medium">Đúng nhanh thì đau hơn. Đúng liền ba câu là đòn mạnh.</p>}
            </Stage>
        </div>
    );
}
