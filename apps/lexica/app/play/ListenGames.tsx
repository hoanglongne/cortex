'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { Headphones, Turtle, Volume2 } from 'lucide-react';
import { Emblem } from '../components/brand/Emblem';
import { Cassette, Radio } from '../components/brand/GameArt';
import { AudioService } from '../lib/audio/AudioService';
import { checkDictation, dictationPoints, fillOk, gotWord, PACE_LABEL, PACES, paceRate, type Checked, type DictationRound, type FillRound, type LinkedRound, type Pace } from '../lib/games/listen';
import type { GameAnswer } from '../lib/games/rounds';
import { Bar, Over } from './Shell';
import { useSpeaker, type SpeakState } from './useSpeaker';
import { Answers, FIELD, PILL, PLATE, SMALL } from './parts';
import { NEXT, Stage } from './scenes/parts';
import { GAME_COLOR } from './theme';
import { fromTelex } from '../lib/telex';
import { useAnswerSound } from './useGameSound';

/** The honest line under every listening game. */
function Limit() {
    return <p className="px-2 text-center text-[13px] leading-snug text-muted">Giọng đọc là giọng tổng hợp, chỉ vài giọng Mỹ. Đây là luyện nghe hiểu, không thay cho bài thi Listening thật.</p>;
}

/** Loads this question's voice and the next one's before the tap, so it plays at once. */
const useReady = (now: readonly string[] | undefined, next: readonly string[] | undefined) =>
    useEffect(() => AudioService.preloadText([...(now ?? []), ...(next ?? [])].map((text) => ({ text }))), [now, next]);

const useStopOnLeave = () =>
    useEffect(
        () => () => {
            AudioService.stop();
        },
        [],
    );

function PlayBar({ onPlay, plays, label = 'Nghe', speak = 'idle', onSkip }: { onPlay: () => void; plays: number; label?: string; speak?: SpeakState; onSkip?: () => void }) {
    return (
        <div className="space-y-2">
            <button onClick={onPlay} disabled={speak === 'loading'} aria-busy={speak === 'loading'} className={`${NEXT} flex items-center justify-center gap-2.5`}>
                <Volume2 className={`h-6 w-6 ${speak === 'loading' ? 'animate-pulse' : ''}`} /> {speak === 'loading' ? 'Đang tải giọng…' : plays === 0 ? label : 'Nghe lại'}
                {plays > 0 && speak !== 'loading' && <span className="text-[15px] font-medium">lần {plays}</span>}
            </button>
            {speak === 'failed' && (
                <div role="alert" data-testid="speak-failed" className={`${PLATE} p-3 text-center text-[15px] font-medium`}>
                    <p data-prose>Máy chưa đọc được câu này. Kiểm tra mạng, âm lượng và chế độ im lặng, rồi bấm nghe lại.</p>
                    {onSkip && <button onClick={onSkip} className="min-h-11 font-bold underline">Bỏ qua</button>}
                </div>
            )}
        </div>
    );
}

// ── Nghe chép ──────────────────────────────────────────────────────────

/**
 * Nghe chép: hear a sentence from a text with one of my words, type what you
 * heard, and see which words you missed. A faster pace scores more.
 */
export function DictateGame({ rounds, onAgain }: { rounds: DictationRound[]; onAgain: () => void }) {
    const [i, setI] = useState(0);
    const [typed, setTyped] = useState('');
    const [pace, setPace] = useState<Pace>(1);
    const [plays, setPlays] = useState(0);
    const [checked, setChecked] = useState<Checked | null>(null);
    const [score, setScore] = useState(0);
    const [gain, setGain] = useState(0);
    const [answers, setAnswers] = useState<GameAnswer[]>([]);
    useAnswerSound(answers);
    const input = useRef<HTMLTextAreaElement>(null);
    const { state: speak, say } = useSpeaker();
    const q = rounds[i];
    useStopOnLeave();
    const lines = useMemo(() => rounds.map((r) => [r.sentence]), [rounds]);
    useReady(lines[i], lines[i + 1]);

    if (!q) {
        return (
            <div className="space-y-4">
                <Bar game="dictate" title="Nghe chép" score={score} progress={1} />
                <Over game="dictate" score={score} answers={answers} onAgain={onAgain} />
            </div>
        );
    }
    const play = (p: Pace = pace) => {
        setPace(p);
        setPlays((n) => n + 1);
        void say(q.sentence, paceRate(p));
        input.current?.focus();
    };
    const check = () => {
        if (!typed.trim() || checked) return;
        const r = checkDictation(q.sentence, typed);
        const pts = dictationPoints(r.accuracy, pace, plays);
        AudioService.stop();
        setChecked(r);
        setGain(pts);
        setScore((s) => s + pts);
        setAnswers((a) => [...a, { cardId: q.cardId, correct: gotWord(r, q.word) }]);
    };
    const next = () => {
        setI(i + 1);
        setTyped('');
        setPlays(0);
        setChecked(null);
    };
    // No voice could read it: the learner goes on without points for this one (and the word is not marked as missed)
    const skip = () => {
        AudioService.stop();
        next();
    };

    return (
        <div className="space-y-4">
            <Bar game="dictate" title="Nghe chép" score={score} progress={i / rounds.length} />
            <Stage color={GAME_COLOR.dictate}>
                <div className="flex items-center justify-between gap-2">
                    <p className="text-lg font-extrabold leading-tight">{checked ? 'So lại với băng' : 'Nghe băng, chép lại'}</p>
                    <span className={PILL}>Câu {i + 1}/{rounds.length}</span>
                </div>
                <Cassette plays={plays} className="mx-auto h-36" />
                {!checked ? (
                    <>
                        <PlayBar onPlay={() => play()} plays={plays} speak={speak} onSkip={skip} />
                        <div className="flex items-center gap-2" role="group" aria-label="Tốc độ">
                            <Turtle aria-hidden className="h-6 w-6 shrink-0" />
                            {PACES.map((p) => (
                                <button key={p} onClick={() => play(p)} aria-pressed={pace === p} className={`lx-press h-11 flex-1 rounded-2xl border-2 border-[var(--on-block)] font-bold ${pace === p ? 'bg-[var(--on-block)] text-white' : 'bg-white'}`}>
                                    {PACE_LABEL[p]}
                                </button>
                            ))}
                        </div>
                        <p data-prose className="text-center text-sm font-medium">Nhanh ăn nhiều điểm hơn. Nghe quá 2 lần bị trừ điểm.</p>
                        <textarea
                            ref={input}
                            value={typed}
                            onChange={(e) => setTyped(fromTelex(e.target.value))}
                            lang="en"
                            rows={3}
                            autoCapitalize="off"
                            autoCorrect="off"
                            spellCheck={false}
                            aria-label="Câu bạn nghe được"
                            placeholder="Gõ câu bạn nghe được"
                            className={`${FIELD} w-full p-3.5 text-lg font-medium leading-8`}
                        />
                        <button onClick={check} disabled={!typed.trim() || plays === 0} className={`${NEXT} mt-auto`}>Kiểm tra</button>
                    </>
                ) : (
                    <>
                        <div className={`${PLATE} p-4`}>
                            <p lang="en" data-prose className="flex flex-wrap gap-x-1.5 gap-y-1.5 text-[19px] font-semibold leading-snug">
                                {checked.words.map((w, k) => <span key={k} className={w.ok ? '' : 'rounded-md border-2 border-[#B3261A] bg-[#FFD3CC] px-1'}>{w.text}</span>)}
                            </p>
                            <button onClick={() => void say(q.sentence, paceRate(1))} className="mt-1 flex min-h-11 items-center gap-1.5 text-[15px] font-bold underline"><Headphones className="h-5 w-5" /> Nghe lại câu này</button>
                        </div>
                        <div className="flex items-center gap-3">
                            <Emblem pose={checked.accuracy >= 0.8 ? 'dung' : checked.accuracy >= 0.5 ? 'nghe' : 'sai'} className="h-20 w-20 shrink-0" />
                            <div>
                                <p className="text-xl font-extrabold tracking-[-0.03em]">Đúng {Math.round(checked.accuracy * 100)}% · +{gain} điểm</p>
                                {checked.extra.length > 0 && <p data-prose className="text-[15px] font-medium">Bạn gõ thừa: {checked.extra.slice(0, 4).join(', ')}</p>}
                            </div>
                        </div>
                        <button onClick={next} className={`${NEXT} mt-auto`}>{i + 1 >= rounds.length ? 'Xem kết quả' : 'Câu tiếp'}</button>
                    </>
                )}
            </Stage>
            <Limit />
        </div>
    );
}

// ── Nghe và điền ───────────────────────────────────────────────────────

/** Nghe và điền: hear a short text, fill the gaps in its transcript (like IELTS note completion). */
export function FillGame({ rounds, onAgain }: { rounds: FillRound[]; onAgain: () => void }) {
    const [i, setI] = useState(0);
    const [vals, setVals] = useState<string[]>([]);
    const [plays, setPlays] = useState(0);
    const [slow, setSlow] = useState(false);
    const [done, setDone] = useState(false);
    const [score, setScore] = useState(0);
    const [answers, setAnswers] = useState<GameAnswer[]>([]);
    useAnswerSound(answers);
    const { state: speak, say } = useSpeaker();
    const q = rounds[i];
    useStopOnLeave();
    useReady(q?.lines, rounds[i + 1]?.lines);

    if (!q) {
        return (
            <div className="space-y-4">
                <Bar game="fill" title="Nghe và điền" score={score} progress={1} />
                <Over game="fill" score={score} answers={answers} onAgain={onAgain} />
            </div>
        );
    }
    const play = (s = slow) => {
        setSlow(s);
        setPlays((n) => n + 1);
        void say(q.lines, s ? 0.7 : undefined);
    };
    const right = q.answers.map((a, k) => fillOk(vals[k] ?? '', a));
    const submit = () => {
        AudioService.stop();
        setDone(true);
        const got = right.filter(Boolean).length;
        setScore((s) => s + Math.max(0, got * 10 - Math.max(0, plays - 2) * 2));
        // Only my words go to review; plain words are just for the score
        setAnswers((a) => [...a, ...q.cardIds.flatMap((id, k) => (id ? [{ cardId: id, correct: right[k] }] : []))]);
    };
    const next = () => {
        setI(i + 1);
        setVals([]);
        setPlays(0);
        setDone(false);
    };
    const skip = () => {
        AudioService.stop();
        next();
    };

    return (
        <div className="space-y-4">
            <Bar game="fill" title="Nghe và điền" score={score} progress={i / rounds.length} />
            <Stage color={GAME_COLOR.fill}>
                <div className="flex items-center gap-3">
                    <Radio className="h-24 shrink-0" />
                    <div className="space-y-2">
                        <span className={PILL}>Bài {i + 1}/{rounds.length}</span>
                        <p data-prose className="text-lg font-extrabold leading-tight">Nghe đài, điền chỗ trống</p>
                    </div>
                </div>
                <PlayBar onPlay={() => play()} plays={plays} label="Nghe cả bài" speak={speak} onSkip={skip} />
                <button onClick={() => play(!slow)} aria-pressed={slow} className={`${SMALL} self-center`} style={slow ? { background: '#F2C230' } : undefined}>
                    <Turtle className="h-5 w-5" /> {slow ? 'Đang nghe chậm' : 'Nghe chậm'}
                </button>
                {/* A page torn from a notebook */}
                <div className="rounded-[18px] border-2 border-[var(--on-block)] bg-[#FFFDF6] pb-4">
                    <div aria-hidden className="flex justify-around px-4 py-2.5">{Array.from({ length: 9 }, (_, k) => <span key={k} className="h-3 w-3 rounded-full border-2 border-[var(--on-block)] bg-[var(--topic-life)]" />)}</div>
                    <div lang="en" data-prose className="px-4 text-[17px] font-medium leading-[2.4]">
                        {q.parts.map((p, k) =>
                            'text' in p ? (
                                <span key={k}>{p.text}</span>
                            ) : (
                                <span key={k} className="whitespace-nowrap">
                                    <input
                                        value={vals[p.blank] ?? ''}
                                        onChange={(e) => setVals((v) => Object.assign([...v], { [p.blank]: fromTelex(e.target.value) }))}
                                        disabled={done}
                                        aria-label={`Chỗ trống ${p.blank + 1}`}
                                        autoCapitalize="off"
                                        autoCorrect="off"
                                        spellCheck={false}
                                        size={Math.max(6, q.answers[p.blank].length + 1)}
                                        className={`mx-0.5 h-10 rounded-xl border-2 border-[var(--on-block)] px-1.5 text-center text-base font-bold text-[var(--on-block)] focus:outline-none focus:shadow-[0_0_0_3px_var(--color-accent)] ${done ? (right[p.blank] ? 'bg-accent' : 'bg-[#FFD3CC] line-through') : 'bg-white'}`}
                                    />
                                    {done && !right[p.blank] && <b className="mr-1 rounded-md bg-accent px-1">{q.answers[p.blank]}</b>}
                                </span>
                            ),
                        )}
                    </div>
                </div>
                {done ? (
                    <>
                        <div className="flex items-center gap-3">
                            <Emblem pose={right.every(Boolean) ? 'dung' : right.some(Boolean) ? 'nghe' : 'sai'} className="h-20 w-20 shrink-0" />
                            <p className="text-xl font-extrabold tracking-[-0.03em]">Đúng {right.filter(Boolean).length}/{q.answers.length} chỗ</p>
                        </div>
                        <button onClick={next} className={`${NEXT} mt-auto`}>{i + 1 >= rounds.length ? 'Xem kết quả' : 'Bài tiếp'}</button>
                    </>
                ) : (
                    <button onClick={submit} disabled={plays === 0 || vals.filter((v) => v?.trim()).length === 0} className={`${NEXT} mt-auto`}>Kiểm tra</button>
                )}
            </Stage>
            <Limit />
        </div>
    );
}

// ── Âm nối và âm rút ───────────────────────────────────────────────────

/** Âm nối và âm rút: hear "gonna", "lemme", "a nice day", pick what was said in full. */
export function LinkedGame({ rounds, onAgain }: { rounds: LinkedRound[]; onAgain: () => void }) {
    const [i, setI] = useState(0);
    const [picked, setPicked] = useState<number | null>(null);
    const [plays, setPlays] = useState(0);
    const [score, setScore] = useState(0);
    const [right, setRight] = useState(0);
    const q = rounds[i];
    const played = useRef(false);
    const { state: speak, say } = useSpeaker();
    useStopOnLeave();
    const lines = useMemo(() => rounds.map((r) => [r.said]), [rounds]);
    useReady(lines[i], lines[i + 1]);
    const answers = useMemo<GameAnswer[]>(() => [], []);

    if (!q) {
        return (
            <div className="space-y-4">
                <Bar game="linked" title="Âm nối, âm rút" score={score} progress={1} />
                <Over game="linked" score={score} answers={answers} onAgain={onAgain} line={`${right}/${rounds.length} câu`} />
                <Link href="/speak" className="block text-center text-sm text-accent underline">
                    Luyện phát âm ở Nói
                </Link>
            </div>
        );
    }
    const play = (slow = false) => {
        played.current = true;
        setPlays((n) => n + 1);
        void say(q.said, slow ? 0.7 : undefined);
    };
    const choose = (n: number) => {
        if (picked !== null) return;
        setPicked(n);
        if (n === q.answer) {
            setRight((r) => r + 1);
            setScore((s) => s + (plays <= 1 ? 15 : 10));
        }
    };
    const next = () => {
        setI(i + 1);
        setPicked(null);
        setPlays(0);
    };
    const skip = () => {
        AudioService.stop();
        next();
    };
    return (
        <div className="space-y-4">
            <Bar game="linked" title="Âm nối, âm rút" score={score} progress={i / rounds.length} />
            <Stage color={GAME_COLOR.linked}>
                <p><span className={PILL}>Câu {i + 1}/{rounds.length}</span></p>
                <div className="flex items-end gap-1">
                    <Emblem pose={picked === null ? 'nghe' : picked === q.answer ? 'dung' : 'sai'} className="h-32 w-32 shrink-0" />
                    <div className={`${PLATE} mb-6 min-w-0 flex-1 rounded-bl-[5px] p-3.5`} aria-live="polite">
                        {picked === null ? (
                            <p data-prose className="text-lg font-extrabold leading-tight">{q.twin ? 'Bạn nghe được câu nào?' : 'Câu này đầy đủ là gì?'}</p>
                        ) : (
                            <>
                                <p lang="en" data-prose className="text-lg font-extrabold leading-tight">“{q.said}”</p>
                                <p data-prose className="mt-1 text-[15px] font-medium leading-snug">{q.note}</p>
                            </>
                        )}
                    </div>
                </div>
                <PlayBar onPlay={() => play()} plays={plays} speak={speak} onSkip={skip} />
                <button onClick={() => play(true)} className={`${SMALL} self-center`}><Turtle className="h-5 w-5" /> Nghe chậm</button>
                <div className="mt-auto space-y-3 pt-1">
                    <Answers key={i} options={q.options} answer={q.answer} picked={picked} onPick={choose} />
                    {picked !== null && <button onClick={next} className={NEXT}>{i + 1 >= rounds.length ? 'Xem kết quả' : 'Câu tiếp'}</button>}
                </div>
            </Stage>
            <Limit />
        </div>
    );
}
