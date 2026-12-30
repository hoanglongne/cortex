'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { SPRING } from '../lib/motion';
import { TILTS } from '../lib/brand';
import { Emblem } from '../components/brand/Emblem';
import { Fuse, Radio, Suspect } from '../components/brand/GameArt';
import { Flame, Volume2 } from 'lucide-react';
import { AudioService } from '../lib/audio/AudioService';
import { detectivePoints, ruledOut, type Choice, type GameAnswer } from '../lib/games/rounds';
import { Bar, Over } from './Shell';
import { Answers, PILL, PLATE, Sentence, SMALL, UpgradePrompt } from './parts';
import { NEXT, Stage } from './scenes/parts';
import { GAME_COLOR } from './theme';
import { useAnswerSound } from './useGameSound';

export type McqMode = 'blitz' | 'detective' | 'liar' | 'listen' | 'cloze' | 'upgrade';

const TITLE: Record<McqMode, string> = { blitz: 'Chớp', detective: 'Thám tử từ', liar: 'Từ nói dối', listen: 'Nghe và bắt từ', cloze: 'Điền đoạn', upgrade: 'Nâng cấp câu' };
const BLITZ_SECONDS = 60;
/** Chớp pays for remembering, not for tapping fast: a wrong answer costs time and comes back a few questions later. */
const BLITZ_MISS_COST = 3;
const ASK_AGAIN_AFTER = 3;

/**
 * One screen for the four choice games: Chớp runs against a 60 s clock with a
 * streak; the others go round by round (the detective pays more for fewer
 * clues). The rounds come ready from lib/games/rounds.ts.
 */
export default function McqGame({ mode, rounds: dealt, onAgain }: { mode: McqMode; rounds: Choice[]; onAgain: () => void }) {
    const [rounds, setRounds] = useState(dealt);
    const [again, setAgain] = useState<ReadonlySet<number>>(() => new Set());
    const [i, setI] = useState(0);
    const [picked, setPicked] = useState<number | null>(null);
    const [clues, setClues] = useState(1);
    const [score, setScore] = useState(0);
    const [streak, setStreak] = useState(0);
    const [answers, setAnswers] = useState<GameAnswer[]>([]);
    useAnswerSound(answers);
    const [left, setLeft] = useState(BLITZ_SECONDS);
    const timeUp = mode === 'blitz' && left <= 0;
    const over = timeUp || i >= rounds.length;
    const q = rounds[i];
    const advance = useRef<ReturnType<typeof setTimeout> | null>(null);

    useEffect(() => {
        if (mode !== 'blitz' || over) return;
        const t = setInterval(() => setLeft((l) => l - 1), 1000);
        return () => clearInterval(t);
    }, [mode, over]);
    useEffect(() => () => { if (advance.current) clearTimeout(advance.current); }, []);
    useEffect(() => {
        if (mode === 'listen' && q && !over) void AudioService.play(q.cardId, 'word');
    }, [mode, q, over]);

    const clueList = useMemo(() => q?.clues ?? [], [q]);
    const shown = clueList.slice(0, clues);

    const choose = (n: number) => {
        if (picked !== null || !q) return;
        const right = n === q.answer;
        setPicked(n);
        setAnswers((a) => [...a, { cardId: q.cardId, correct: right }]);
        setStreak(right ? streak + 1 : 0);
        const retry = again.has(i);
        if (mode === 'blitz' && !right) {
            setLeft((l) => Math.max(0, l - BLITZ_MISS_COST));
            if (!retry) {
                const at = Math.min(rounds.length, i + 1 + ASK_AGAIN_AFTER);
                setRounds([...rounds.slice(0, at), q, ...rounds.slice(at)]);
                setAgain(new Set([...[...again].map((n) => (n >= at ? n + 1 : n)), at]));
            }
        }
        const gain = mode === 'detective' ? detectivePoints(clues, right, q.clues?.length ?? 3) * 10 : right ? 10 + Math.min(streak, 5) * 2 : 0;
        setScore((s) => s + gain);
        advance.current = setTimeout(() => {
            setPicked(null);
            setClues(1);
            setI((x) => x + 1);
        }, right ? 700 : 1400);
    };

    if (over) {
        return (
            <div className="space-y-4">
                <Bar game={mode} title={TITLE[mode]} score={score} progress={1} />
                <Over game={mode} score={score} answers={answers} onAgain={onAgain} />
            </div>
        );
    }

    const settled = picked !== null;
    const right = settled && picked === q.answer;
    const count = <span className={PILL}>Câu {i + 1}/{rounds.length}</span>;
    const answersList = (
        <Answers
            key={i}
            options={q.options}
            answer={q.answer}
            picked={picked}
            onPick={choose}
            struck={mode === 'detective' ? ruledOut(q.cuts, clues) : undefined}
            lead={mode === 'liar' ? (n, state) => <Suspect i={n} state={state === null ? 'idle' : n === q.answer ? 'liar' : 'honest'} className="h-11 w-12 shrink-0" /> : undefined}
        />
    );

    return (
        <div className="space-y-4">
            <Bar game={mode} title={TITLE[mode]} score={score} progress={mode === 'blitz' ? undefined : i / rounds.length} />
            <Stage color={GAME_COLOR[mode]}>
                {mode === 'blitz' && (
                    <>
                        <Fuse share={left / BLITZ_SECONDS} seconds={left} />
                        <div className="-mt-1 flex h-8 items-center justify-between gap-2">
                            <p className="font-extrabold">Từ nào có nghĩa này?</p>
                            {again.has(i) ? (
                                <span data-testid="blitz-again" className={PILL}>Câu vừa sai, thử lại</span>
                            ) : streak >= 2 && (
                                <motion.span key={streak} initial={{ scale: 1.4 }} animate={{ scale: 1 }} transition={SPRING.pop} className={PILL}>
                                    <Flame className="h-4 w-4" fill="#FF8A4C" stroke="#FF8A4C" /> Đúng liền ×{streak}
                                </motion.span>
                            )}
                        </div>
                        <motion.div key={i} initial={{ y: 14, rotate: -2 }} animate={{ y: 0, rotate: 0 }} transition={SPRING.pop} className={`${PLATE} flex min-h-24 items-center justify-center p-4 text-center`}>
                            <p data-prose className="text-[22px] font-extrabold leading-tight tracking-[-0.02em]">{q.prompt}</p>
                        </motion.div>
                    </>
                )}

                {mode === 'liar' && (
                    <div className="flex items-end justify-between gap-2">
                        <div className="space-y-2 pb-3">
                            {count}
                            <p className="text-[28px] font-extrabold leading-none tracking-[-0.04em]">{settled ? (right ? 'Bắt trúng rồi!' : 'Nhầm người rồi') : 'Ai đang nói dối?'}</p>
                            <p data-prose className="text-[15px] font-medium leading-snug">Ba cụm có thật, một cụm bị tráo từ.</p>
                        </div>
                        <Emblem pose={settled ? (right ? 'dung' : 'sai') : 'nghi'} className="h-28 w-28 shrink-0" />
                    </div>
                )}

                {mode === 'detective' && (
                    <>
                        <div className="flex items-end justify-between gap-2">
                            <div className="space-y-2 pb-2">
                                <span className={PILL}>Vụ {i + 1}/{rounds.length}</span>
                                <p className="text-[28px] font-extrabold leading-none tracking-[-0.04em]">Từ nào đây?</p>
                            </div>
                            <Emblem pose={settled ? (right ? 'dung' : 'sai') : 'nghi'} className="h-24 w-24 shrink-0" />
                        </div>
                        <ul className="space-y-2.5">
                            {shown.map((c, k) => (
                                <motion.li key={`${i}-${k}`} initial={{ opacity: 0, y: -12, rotate: 0 }} animate={{ opacity: 1, y: 0, rotate: TILTS[k % TILTS.length] / 5 }} transition={SPRING.pop} className="relative rounded-md border-2 border-[var(--on-block)] bg-[#FFF3C4] px-3.5 pb-2.5 pt-3">
                                    <span aria-hidden className="absolute -top-2 left-1/2 h-4 w-4 rounded-full border-2 border-[var(--on-block)] bg-[#FF6B57]" />
                                    <p data-prose className="font-semibold leading-snug"><b className="sr-only">Manh mối {k + 1}: </b>{c}</p>
                                </motion.li>
                            ))}
                        </ul>
                        {!settled && clues < clueList.length && (
                            <button onClick={() => setClues(clues + 1)} className={`${SMALL} w-full`}>Mở thêm manh mối, ăn ít điểm hơn</button>
                        )}
                    </>
                )}

                {mode === 'listen' && (
                    <>
                        <div className="flex items-center justify-between gap-2">{count}<p className="font-extrabold">Bạn nghe thấy từ nào?</p></div>
                        <Radio className="mx-auto h-36" />
                        <button onClick={() => void AudioService.play(q.cardId, 'word')} className={`${NEXT} flex items-center justify-center gap-2`}>
                            <Volume2 className="h-6 w-6" /> Nghe lại
                        </button>
                    </>
                )}

                {mode === 'cloze' && (
                    <>
                        <div className="flex items-center justify-between gap-2"><p className="text-xl font-extrabold tracking-[-0.03em]">Trang sách thiếu một từ</p>{count}</div>
                        {/* A page of a book, its other side behind it */}
                        <div className="relative mb-1 mr-1.5">
                            <span aria-hidden className="absolute inset-0 translate-x-1.5 translate-y-1.5 rounded-[6px_18px_18px_6px] border-2 border-[var(--on-block)] bg-[#F4EEE0]" />
                            <div className="relative min-h-40 rounded-[6px_18px_18px_6px] border-2 border-[var(--on-block)] bg-[#FFFDF6] py-5 pl-9 pr-4">
                                <span aria-hidden className="absolute inset-y-0 left-5 w-0.5 bg-[#FF7BA0]" />
                                <Sentence text={q.prompt} fill={settled ? q.options[q.answer] : null} />
                            </div>
                        </div>
                    </>
                )}

                {mode === 'upgrade' && (
                    <>
                        <div className="flex items-center justify-between gap-2"><p className="text-xl font-extrabold tracking-[-0.03em]">Nói sang hơn một bậc</p>{count}</div>
                        <Stairs at={answers.filter((a) => a.correct).length} total={rounds.length} pose={settled ? (right ? 'dung' : 'sai') : 'nghi'} />
                        <div className={`${PLATE} p-4`}><UpgradePrompt text={q.prompt} /></div>
                    </>
                )}

                <div className="mt-auto pt-1">{answersList}</div>
            </Stage>
        </div>
    );
}

/** The marker climbs one step for each sentence said better. */
function Stairs({ at, total, pose }: { at: number; total: number; pose: 'nghi' | 'dung' | 'sai' }) {
    const step = Math.min(at, total - 1);
    return (
        <div aria-hidden className="flex h-40 items-end border-b-2 border-[var(--on-block)]">
            {Array.from({ length: total }, (_, k) => (
                <span key={k} className={`relative flex-1 border-2 border-b-0 border-[var(--on-block)] ${k > 0 ? 'border-l-0' : ''} ${k < at ? 'bg-accent' : 'bg-white'}`} style={{ height: 14 + k * 9 }}>
                    {k === step && <motion.span layoutId="climber" transition={SPRING.soft} className="absolute bottom-full left-1/2 -ml-8 block h-16 w-16"><Emblem pose={pose} className="h-16 w-16" /></motion.span>}
                </span>
            ))}
        </div>
    );
}
