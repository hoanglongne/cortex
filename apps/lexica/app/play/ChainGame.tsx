'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Robot } from '../components/brand/GameArt';
import { SPRING } from '../lib/motion';
import { botReply, CHANCES, check, describeLimits, limitsAt, makeDict, MESSAGES, RULE_LETTERS, TURN_SECONDS, wordScore, type Dict } from '../lib/games/chain';
import type { GameAnswer, GameCard } from '../lib/games/rounds';
import { Bar, Over } from './Shell';
import { FIELD, Hearts, PLATE } from './parts';
import { NEXT, Stage } from './scenes/parts';
import { GAME_COLOR } from './theme';
import { fromTelex } from '../lib/telex';
import { useAnswerSound } from './useGameSound';

let dictPromise: Promise<Dict> | null = null;
/** The two word lists load once, the first time the game opens. */
const loadDict = () =>
    (dictPromise ??= Promise.all([fetch('/words-en.txt').then((r) => r.text()), fetch('/words-common.txt').then((r) => r.text())]).then(([valid, common]) => makeDict(valid, common)));

/**
 * Nối chuỗi: each word starts with the last letter of the one before. Any real
 * English word counts (checked against a dictionary); words you have learnt score
 * much more. 20 seconds a turn and three rejected words. No hints.
 */
export default function ChainGame({ known, bank, onAgain }: { known: GameCard[]; bank: GameCard[]; onAgain: () => void }) {
    const [dict, setDict] = useState<Dict | null>(null);
    const [failed, setFailed] = useState(false);
    useEffect(() => {
        let live = true;
        loadDict().then((d) => live && setDict(d), () => live && setFailed(true));
        return () => {
            live = false;
        };
    }, []);
    if (!dict) return (
        <div className="space-y-4">
            <Bar game="chain" title="Nối chuỗi" score={0} />
            <Stage color={GAME_COLOR.chain} className="items-center justify-center text-center">
                <Robot thinking={!failed} className="h-36 w-36" />
                <p data-prose role="status" className="max-w-xs text-xl font-extrabold">{failed ? 'Không tải được từ điển. Kiểm tra mạng rồi mở lại game nhé.' : 'Máy đang mở từ điển…'}</p>
            </Stage>
        </div>
    );
    return <Chain dict={dict} known={known} bank={bank} onAgain={onAgain} />;
}

function Chain({ dict, known, bank, onAgain }: { dict: Dict; known: GameCard[]; bank: GameCard[]; onAgain: () => void }) {
    const learnt = useMemo(() => new Map([...known, ...bank.filter((b) => known.some((k) => k.id === b.id))].map((c) => [c.word.trim().toLowerCase(), c.id])), [known, bank]);
    const extra = useMemo(() => new Set(learnt.keys()), [learnt]);
    const [chain, setChain] = useState<{ who: 'me' | 'cpu'; word: string }[]>(() => [{ who: 'cpu', word: botReply('a', new Set(), dict, Math.random) ?? 'start' }]);
    const [typed, setTyped] = useState('');
    const [msg, setMsg] = useState('');
    const [chances, setChances] = useState(CHANCES);
    const [left, setLeft] = useState(TURN_SECONDS);
    const [end, setEnd] = useState<string | null>(null);
    const [score, setScore] = useState(0);
    const [answers, setAnswers] = useState<GameAnswer[]>([]);
    useAnswerSound(answers);
    const [letter] = useState(() => RULE_LETTERS[Math.floor(Math.random() * RULE_LETTERS.length)]);
    const mine = chain.filter((x) => x.who === 'me').length;
    const limits = limitsAt(mine + 1, letter);
    const conditions = describeLimits(limits);
    const busy = useRef(false);
    const [thinking, setThinking] = useState(false);
    const reply = useRef<ReturnType<typeof setTimeout> | null>(null);
    const used = new Set(chain.map((x) => x.word));
    const last = chain[chain.length - 1].word;

    useEffect(() => {
        if (end || thinking) return;
        const t = setInterval(() => setLeft((l) => l - 1), 1000);
        return () => clearInterval(t);
    }, [end, thinking, chain.length]);
    useEffect(() => () => { if (reply.current) clearTimeout(reply.current); }, []);
    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect -- the clock ran out
        if (left <= 0 && !end) setEnd('Hết giờ');
    }, [left, end]);

    const play = () => {
        const w = typed.trim().toLowerCase();
        if (!w || busy.current || end || thinking) return;
        const verdict = check(last, w, used, dict, extra, limits);
        if (verdict !== 'ok') {
            setMsg(MESSAGES[verdict]);
            if (verdict === 'used' || verdict === 'nonword') {
                // A rejected word costs a chance; a wrong first letter is just a slip
                const next = chances - 1;
                setChances(next);
                if (next <= 0) setEnd('Hết lượt thử');
            }
            return;
        }
        busy.current = true;
        const cardId = learnt.get(w);
        if (cardId) setAnswers((a) => [...a, { cardId, correct: true }]);
        setScore((s) => s + wordScore(w, Boolean(cardId)));
        setTyped('');
        setMsg('');
        const after = new Set(used).add(w);
        const answer = botReply(w, after, dict);
        setChain((x) => [...x, { who: 'me', word: w }]);
        if (!answer) {
            setScore((s) => s + 100);
            setEnd('Máy hết từ, bạn thắng');
            busy.current = false;
            return;
        }
        // The computer takes a moment, so it is plain whose turn it is
        setThinking(true);
        reply.current = setTimeout(() => {
            setChain((x) => [...x, { who: 'cpu', word: answer }]);
            setLeft(TURN_SECONDS);
            setThinking(false);
            busy.current = false;
        }, 750);
    };

    if (end) {
        return (
            <div className="space-y-4">
                <Bar game="chain" title="Nối chuỗi" score={score} progress={1} />
                <Over game="chain" score={score} answers={answers} onAgain={onAgain} line={`${end} · ${chain.filter((x) => x.who === 'me').length} từ`} />
            </div>
        );
    }

    // Links already joined; the machine's newest word has its own big card
    const links = thinking ? chain : chain.slice(0, -1);
    return (
        <div className="space-y-4">
            <Bar game="chain" title="Nối chuỗi" score={score} progress={left / TURN_SECONDS} right={<span className={`text-sm font-bold tabular-nums ${left <= 5 ? 'text-danger' : 'text-muted'}`}>{left}s</span>} />
            <Stage color={GAME_COLOR.chain}>
                <div className="flex items-center justify-between gap-2">
                    <p className="text-lg font-extrabold leading-tight">Bạn nối với máy</p>
                    <Hearts n={chances} max={CHANCES} label={`Còn ${chances} lượt thử`} />
                </div>

                {links.length === 0 && (
                    <div className="flex flex-1 flex-col items-center justify-center gap-3 py-4 text-center">
                        <p aria-hidden className="flex text-lg font-extrabold">
                            {['star', 'rain', 'nice'].map((w, k) => (
                                <span key={w} className={`rounded-full border-[3px] border-[var(--on-block)] px-3.5 py-1.5 ${k > 0 ? '-ml-1.5' : ''} ${k === 1 ? 'bg-accent' : 'bg-white'}`}>
                                    {k > 0 ? <u className="underline-offset-4">{w[0]}</u> : w[0]}{w.slice(1, -1)}{k < 2 ? <u className="underline-offset-4">{w.slice(-1)}</u> : w.slice(-1)}
                                </span>
                            ))}
                        </p>
                        <p data-prose className="max-w-xs text-[15px] font-medium">Chữ cuối của từ này là chữ đầu của từ sau. Từ bạn đã học ăn nhiều điểm hơn hẳn.</p>
                    </div>
                )}
                {/* The chain so far: each link hooks into the one before */}
                {links.length > 0 && <ol aria-label="Chuỗi từ" className="flex min-h-24 flex-1 flex-wrap content-end gap-y-2 pl-2">
                    {links.slice(-7).map((x, k) => (
                        <motion.li key={`${links.length - Math.min(7, links.length) + k}-${x.word}`} initial={{ scale: 0.7 }} animate={{ scale: 1 }} transition={SPRING.pop} className={`-ml-2 max-w-full truncate rounded-full border-[3px] border-[var(--on-block)] px-4 py-1.5 font-extrabold ${x.who === 'me' ? 'bg-accent' : 'bg-white'}`}>
                            <span className="sr-only">{x.who === 'me' ? 'Bạn: ' : 'Máy: '}</span>{x.word}
                        </motion.li>
                    ))}
                </ol>}

                <div className="flex items-end gap-2">
                    <Robot thinking={thinking} className="h-24 w-24 shrink-0" />
                    <motion.div key={thinking ? 'thinking' : last} initial={{ scale: 0.9, opacity: 0.6 }} animate={{ scale: 1, opacity: 1 }} transition={SPRING.pop} aria-live="polite" className={`${PLATE} min-w-0 flex-1 rounded-bl-[5px] p-3.5`}>
                        {thinking ? (
                            <p className="py-3 text-lg font-extrabold">Để máy nghĩ…</p>
                        ) : (
                            <>
                                <p className="text-sm font-medium">{chain.length === 1 ? 'Máy ra trước' : 'Máy nối'}</p>
                                <p lang="en" className={`break-words font-extrabold leading-tight tracking-[-0.04em] ${last.length > 9 ? 'text-[26px]' : 'text-[36px]'}`}>
                                    {last.slice(0, -1)}
                                    <span className="rounded-lg border-2 border-[var(--on-block)] bg-accent px-1.5">{last.slice(-1)}</span>
                                </p>
                            </>
                        )}
                    </motion.div>
                </div>

                {limits.fresh ? (
                    <p className="rounded-2xl border-2 border-[var(--on-block)] bg-[#F2C230] px-3.5 py-2 text-[15px] font-bold" role="status">Luật mới từ lượt này: {limits.fresh}</p>
                ) : conditions.length > 0 && <p data-prose className="text-[15px] font-bold">Điều kiện: {conditions.join(', ')}</p>}

                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        play();
                    }}
                    className="space-y-2.5"
                >
                    <input value={typed} onChange={(e) => setTyped(fromTelex(e.target.value))} autoFocus autoCapitalize="off" autoCorrect="off" spellCheck={false} aria-label="Từ của bạn" placeholder={thinking ? 'Chờ máy một chút' : `Một từ bắt đầu bằng “${last.slice(-1).toUpperCase()}”`} className={`${FIELD} h-14 w-full px-4 text-lg font-bold`} />
                    {msg && <p data-prose role="status" className="rounded-xl border-2 border-[var(--on-block)] bg-[#FFD3CC] px-3 py-1.5 text-[15px] font-bold">{msg}</p>}
                    <button type="submit" disabled={thinking || !typed.trim()} className={NEXT}>Nối</button>
                </form>
            </Stage>
        </div>
    );
}
