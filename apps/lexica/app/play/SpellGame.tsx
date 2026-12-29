'use client';

import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { SPRING } from '../lib/motion';
import type { GameAnswer, GameCard } from '../lib/games/rounds';
import { spellOk, spellRounds } from '../lib/games/rounds';
import { Bar, Over } from './Shell';
import { FIELD, PILL } from './parts';
import { NEXT, Stage } from './scenes/parts';
import { GAME_COLOR } from './theme';
import { fromTelex } from '../lib/telex';
import { useAnswerSound } from './useGameSound';

const ROUNDS = 8;

/** Gõ: the meaning and "A _ _ _ _"; type the word. A wrong try shows the next letter once. */
export default function SpellGame({ cards, onAgain }: { cards: GameCard[]; onAgain: () => void }) {
    const rounds = useMemo(() => spellRounds(cards, ROUNDS), [cards]);
    const [i, setI] = useState(0);
    const [typed, setTyped] = useState('');
    const [tries, setTries] = useState(0);
    const [reveal, setReveal] = useState(false);
    const [score, setScore] = useState(0);
    const [answers, setAnswers] = useState<GameAnswer[]>([]);
    useAnswerSound(answers);
    const q = rounds[i];

    if (!q) return (
        <div className="space-y-4">
            <Bar game="spell" title="Gõ" score={score} />
            <Over game="spell" score={score} answers={answers} onAgain={onAgain} />
        </div>
    );

    const next = (correct: boolean, gain: number) => {
        setAnswers((a) => [...a, { cardId: q.cardId, correct }]);
        setScore((s) => s + gain);
        setTyped('');
        setTries(0);
        setReveal(false);
        setI(i + 1);
    };
    const submit = () => {
        if (!typed.trim()) return;
        if (spellOk(typed, q.word)) return next(true, tries === 0 ? 20 : 10);
        if (tries + 1 >= 2) {
            setReveal(true);
            setTimeout(() => next(false, 0), 1500);
        } else {
            setTries(tries + 1);
            setTyped('');
        }
    };
    // The first letter shows, and the second after one miss; what is typed fills the boxes
    const letters = [...q.word].map((ch, k) => ({ ch, k, box: ch !== ' ' && ch !== '-', shown: reveal || k === 0 || (tries > 0 && k === 1) }));
    // A long word gets lines to write on instead of boxes, so it stays on one row
    const long = q.word.split(' ').some((w) => w.length > 8);
    const words = letters.reduce<(typeof letters)[]>((out, l) => (l.ch === ' ' ? [...out, []] : [...out.slice(0, -1), [...out[out.length - 1], l]]), [[]]);

    return (
        <div className="space-y-4">
            <Bar game="spell" title="Gõ" score={score} progress={i / rounds.length} />
            <Stage color={GAME_COLOR.spell}>
                <p><span className={PILL}>Từ {i + 1}/{rounds.length}</span></p>
                <div className="mt-auto">
                    {/* The sheet in the typewriter */}
                    <motion.div key={i} initial={{ y: 60 }} animate={{ y: 0 }} transition={SPRING.soft} className="mx-3 rounded-t-xl border-2 border-b-0 border-[var(--on-block)] bg-[#FFFDF6] px-3 pb-6 pt-6 text-center">
                        <p data-prose className="text-[22px] font-extrabold leading-tight tracking-[-0.02em]">{q.meaning}</p>
                        <p data-testid="spell-mask" aria-label={reveal ? q.word : `Từ có ${letters.filter((l) => l.box).length} chữ, bắt đầu bằng ${q.word[0]}`} className="mt-5 flex flex-wrap justify-center gap-x-4 gap-y-2">
                            {words.map((w, n) => (
                                <span key={n} aria-hidden className={`flex max-w-full ${long ? 'gap-[3px]' : 'gap-1'}`}>
                                    {w.map(({ ch, k, box, shown }) => {
                                        const mine = !reveal && typed[k] && typed[k] !== ' ' ? typed[k] : null;
                                        return (
                                            <span key={k} className={`flex h-10 w-7 min-w-0 shrink items-center justify-center text-xl font-extrabold uppercase ${box ? `border-[var(--on-block)] ${long ? 'rounded-t-md border-b-[3px]' : 'rounded-lg border-2'} ${reveal ? 'bg-[#FFD3CC]' : mine ? 'bg-accent' : 'bg-white'}` : ''}`}>
                                                {mine ?? (shown || !box ? <span className={reveal ? '' : 'opacity-60'}>{ch}</span> : '')}
                                            </span>
                                        );
                                    })}
                                </span>
                            ))}
                        </p>
                        <p role="status" className="mt-3 min-h-6 text-[15px] font-bold text-[#B3261A]">{reveal ? 'Nhìn kỹ từ này nhé' : tries > 0 ? 'Chưa đúng, thử lại. Đã mở thêm một chữ.' : ''}</p>
                    </motion.div>
                    <form onSubmit={(e) => { e.preventDefault(); submit(); }} className="relative space-y-3 rounded-[24px] border-2 border-[var(--on-block)] bg-[#A98BFF] p-4 shadow-[3px_3px_0_var(--on-block)]">
                        <span aria-hidden className="absolute -left-2 -right-2 -top-3 h-6 rounded-full border-2 border-[var(--on-block)] bg-[var(--on-block)]" />
                        <input
                            value={typed}
                            onChange={(e) => setTyped(fromTelex(e.target.value))}
                            autoFocus
                            autoCapitalize="off"
                            autoCorrect="off"
                            spellCheck={false}
                            aria-label="Gõ từ tiếng Anh"
                            placeholder="Gõ từ tiếng Anh"
                            className={`${FIELD} mt-3 h-14 w-full px-4 text-lg font-bold`}
                            disabled={reveal}
                        />
                        <button type="submit" disabled={reveal || !typed.trim()} className={NEXT}>Kiểm tra</button>
                        <span aria-hidden className="flex flex-wrap justify-center gap-1.5 px-2">
                            {Array.from({ length: 18 }, (_, k) => <span key={k} className="h-6 w-6 rounded-full border-2 border-[var(--on-block)] bg-white" />)}
                        </span>
                    </form>
                </div>
            </Stage>
        </div>
    );
}
