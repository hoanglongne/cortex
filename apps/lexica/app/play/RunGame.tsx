'use client';

import { useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Coins, Crown, Eye, Gift, Heart, Shield, Skull, Sparkles, Swords, Tent, type LucideIcon } from 'lucide-react';
import { Emblem } from '../components/brand/Emblem';
import { Monster } from '../components/brand/GameArt';
import { SPRING } from '../lib/motion';
import { doors, ended, finishRoom, FLOORS, newRun, offer, questionsIn, RELICS, rest, ROOM_LABEL, runScore, take, victory, type RelicId, type RoomKind, type Run } from '../lib/games/run';
import { mixedRounds, type BossRound, type GameAnswer, type GameCard } from '../lib/games/rounds';
import QuestionView from './QuestionView';
import { Bar, Over } from './Shell';
import { Hearts, PILL, PLATE, SMALL } from './parts';
import { Stage } from './scenes/parts';
import { GAME_COLOR } from './theme';
import { useAnswerSound } from './useGameSound';

const ROOM_ICON: Record<RoomKind, LucideIcon> = { fight: Swords, elite: Skull, treasure: Gift, rest: Tent, boss: Crown };
const ROOM_HUE: Record<RoomKind, string> = { fight: '#8CD4FF', elite: '#FF8A4C', treasure: '#F2C230', rest: '#7BD389', boss: '#FF6B57' };
const RELIC_ICON: Record<RelicId, LucideIcon> = { shield: Shield, double: Sparkles, eye: Eye, heart: Heart, coin: Coins };

type Screen = { at: 'doors' } | { at: 'room'; kind: RoomKind; rounds: BossRound[]; i: number; right: number } | { at: 'treasure'; relics: RelicId[] };

/**
 * Hành trình: seven floors, two doors on each. Fights and elites ask questions,
 * treasures hand out relics, rests heal; the boss waits on the last floor.
 * Hearts do not come back by themselves, so every door is a choice.
 */
export default function RunGame({ cards, bank, sentences, onAgain }: { cards: GameCard[]; bank: GameCard[]; sentences: string[]; onAgain: () => void }) {
    const [run, setRun] = useState<Run>(newRun);
    const [screen, setScreen] = useState<Screen>({ at: 'doors' });
    const [picked, setPicked] = useState<number | null>(null);
    const [hidden, setHidden] = useState<number[]>([]);
    const [eyeUsed, setEyeUsed] = useState(false);
    const [answers, setAnswers] = useState<GameAnswer[]>([]);
    useAnswerSound(answers);
    const used = useRef(new Set<string>());
    const fork = useMemo(() => doors(run.floor), [run.floor]);

    const enter = (kind: RoomKind) => {
        if (kind === 'treasure') return setScreen({ at: 'treasure', relics: offer(run) });
        if (kind === 'rest') {
            setRun(rest(run));
            return setScreen({ at: 'doors' });
        }
        // Words not asked yet this run first; when they run out, any
        const fresh = cards.filter((x) => !used.current.has(x.id));
        const pool = fresh.length >= questionsIn(kind) + 3 ? fresh : cards;
        const rounds = mixedRounds(kind === 'fight' ? 'easy' : 'hard', pool, bank, sentences, questionsIn(kind));
        rounds.forEach((r) => used.current.add(r.cardId));
        setEyeUsed(false);
        setHidden([]);
        setScreen({ at: 'room', kind, rounds, i: 0, right: 0 });
    };

    const pick = (n: number) => {
        if (screen.at !== 'room' || picked !== null) return;
        const q = screen.rounds[screen.i];
        const ok = n === q.answer;
        setPicked(n);
        setAnswers((a) => [...a, { cardId: q.cardId, correct: ok }]);
        setTimeout(() => {
            setPicked(null);
            setHidden([]);
            const right = screen.right + (ok ? 1 : 0);
            if (screen.i + 1 < screen.rounds.length) return setScreen({ ...screen, i: screen.i + 1, right });
            setRun((r) => finishRoom(r, screen.kind, right, screen.rounds.length));
            setScreen({ at: 'doors' });
        }, ok ? 700 : 1300);
    };

    const eye = () => {
        if (screen.at !== 'room' || eyeUsed || picked !== null) return;
        const q = screen.rounds[screen.i];
        setHidden(q.options.map((_, n) => n).filter((n) => n !== q.answer).sort(() => Math.random() - 0.5).slice(0, 2));
        setEyeUsed(true);
    };

    if (ended(run)) {
        const score = runScore(run);
        return (
            <div className="space-y-4">
                <Bar game="run" title="Hành trình" score={score} progress={1} />
                <Over game="run" score={score} answers={answers} onAgain={onAgain} line={victory(run) ? 'Hạ được trùm, về đích!' : `Gục ở tầng ${Math.min(run.floor, FLOORS)}/${FLOORS}`} />
            </div>
        );
    }

    return (
        <div className="space-y-4">
            <Bar game="run" title="Hành trình" score={run.score} />
            <Stage color={GAME_COLOR.run}>
                <Trail floor={run.floor} />
                <div className="flex min-h-9 items-center justify-between gap-2">
                    <Hearts n={run.hearts} max={3} />
                    <span className="flex items-center gap-1.5" role="group" aria-label="Vật phẩm đang có">
                        {run.relics.map((r) => {
                            const Icon = RELIC_ICON[r];
                            return <span key={r} title={RELICS[r].text} className="flex h-9 w-9 items-center justify-center rounded-xl border-2 border-[var(--on-block)] bg-[#F2C230]"><Icon className="h-5 w-5" strokeWidth={2.5} aria-label={RELICS[r].name} /></span>;
                        })}
                    </span>
                </div>

                {screen.at === 'doors' && (
                    <section className="flex flex-1 flex-col">
                        <p className="text-center text-[26px] font-extrabold leading-tight tracking-[-0.04em]">{run.floor >= FLOORS ? 'Trùm đang chờ. Hết đường lui.' : 'Bạn vào cửa nào?'}</p>
                        <div className="mt-auto grid grid-flow-col justify-center gap-4 pt-4" style={{ gridAutoColumns: fork.length > 1 ? '1fr' : '62%' }}>
                            {fork.map((k, n) => {
                                const Icon = ROOM_ICON[k];
                                return (
                                    <motion.button key={`${run.floor}-${k}`} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ ...SPRING.soft, delay: n * 0.08 }} onClick={() => enter(k)} className="group flex flex-col text-center">
                                        <span className="lx-press relative flex h-52 w-full items-center justify-center rounded-b-lg rounded-t-[999px] border-[3px] border-[var(--on-block)] shadow-[4px_4px_0_var(--on-block)]" style={{ background: ROOM_HUE[k] }}>
                                            <span aria-hidden className="absolute inset-2.5 rounded-b-md rounded-t-[999px] border-2 border-[var(--on-block)] opacity-40" />
                                            <span className="flex h-16 w-16 items-center justify-center rounded-full border-[3px] border-[var(--on-block)] bg-white transition-transform group-hover:-rotate-6 group-hover:scale-105"><Icon className="h-8 w-8" strokeWidth={2.5} /></span>
                                            <span aria-hidden className="absolute bottom-12 right-6 h-4 w-4 rounded-full border-[3px] border-[var(--on-block)] bg-[#F2C230]" />
                                        </span>
                                        <span className="mt-3 block text-lg font-extrabold leading-tight">{ROOM_LABEL[k].name}</span>
                                        <span data-prose className="block text-sm font-medium leading-snug">{ROOM_LABEL[k].hint}</span>
                                    </motion.button>
                                );
                            })}
                        </div>
                        <p className="min-h-6 pt-3 text-center text-[15px] font-bold">{run.doubleNext ? 'Phòng chiến đấu kế tiếp gấp đôi điểm' : ''}</p>
                    </section>
                )}

                {screen.at === 'treasure' && (
                    <section className="flex flex-1 flex-col gap-3">
                        <Emblem pose="dung" className="mx-auto h-28 w-28" />
                        <p className="text-center text-[26px] font-extrabold leading-tight tracking-[-0.04em]">Kho báu! Lấy một món</p>
                        <div className="mt-auto grid gap-2.5">
                            {screen.relics.map((r) => {
                                const Icon = RELIC_ICON[r];
                                return (
                                    <button
                                        key={r}
                                        onClick={() => {
                                            setRun(take(run, r));
                                            setScreen({ at: 'doors' });
                                        }}
                                        className={`${PLATE} lx-hard lx-press flex items-center gap-3 p-3 text-left`}
                                    >
                                        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border-2 border-[var(--on-block)] bg-[#F2C230]"><Icon className="h-6 w-6" strokeWidth={2.5} /></span>
                                        <span>
                                            <span className="block text-lg font-extrabold leading-tight">{RELICS[r].name}</span>
                                            <span data-prose className="block text-[15px] font-medium leading-snug">{RELICS[r].text}</span>
                                        </span>
                                    </button>
                                );
                            })}
                        </div>
                    </section>
                )}

                {screen.at === 'room' && (
                    <>
                        <div className="flex items-end justify-between border-b-4 border-[var(--on-block)] px-1">
                            <Emblem pose={picked === null ? 'nghi' : picked === screen.rounds[screen.i].answer ? 'dung' : 'sai'} className="h-20 w-20" />
                            <span className="mb-3 text-center">
                                <span className="block text-lg font-extrabold leading-tight">{ROOM_LABEL[screen.kind].name}</span>
                                <span className={`${PILL} mt-1`}>Câu {screen.i + 1}/{screen.rounds.length}</span>
                            </span>
                            <Monster life={screen.kind === 'fight' ? 100 : screen.kind === 'elite' ? 60 : 30} state={picked === null ? 'idle' : picked === screen.rounds[screen.i].answer ? 'hurt' : 'angry'} className="h-20" />
                        </div>
                        <QuestionView key={`${run.floor}-${screen.i}`} q={screen.rounds[screen.i]} picked={picked} hidden={hidden} onPick={pick} />
                        {run.relics.includes('eye') && (
                            <button onClick={eye} disabled={eyeUsed || picked !== null} className={`${SMALL} self-center`}><Eye className="h-4 w-4" /> 50/50</button>
                        )}
                    </>
                )}
            </Stage>
        </div>
    );
}

/** The seven floors as a trail: done ones ticked, a flag on the current one, the boss's crown at the end. */
function Trail({ floor }: { floor: number }) {
    const at = Math.min(floor, FLOORS);
    return (
        <div role="img" aria-label={`Tầng ${at}/${FLOORS}`} className="relative flex items-center justify-between pt-9">
            <span aria-hidden className="absolute inset-x-4 bottom-[17px] h-1 bg-[var(--on-block)]" />
            {Array.from({ length: FLOORS }, (_, k) => {
                const n = k + 1;
                return (
                    <span key={n} className={`relative flex h-9 w-9 items-center justify-center rounded-full border-2 border-[var(--on-block)] font-extrabold ${n < at ? 'bg-accent' : n === at ? 'bg-[#F2C230]' : 'bg-white'}`}>
                        {n === at && <motion.span layoutId="walker" transition={SPRING.soft} className="absolute bottom-[30px] block"><Emblem pose="co" className="h-11 w-11" /></motion.span>}
                        {n < at ? <Check className="h-5 w-5" strokeWidth={3.5} /> : n === FLOORS ? <Crown className="h-5 w-5" strokeWidth={2.5} /> : n}
                    </span>
                );
            })}
        </div>
    );
}
