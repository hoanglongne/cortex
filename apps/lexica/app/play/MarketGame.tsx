'use client';

import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CloudRain, Globe2, RotateCcw, Share2, Sparkles, Store, Volume2, Zap } from 'lucide-react';
import { useLexicaStore } from '../store/lexicaStore';
import { capture } from '../lib/productAnalytics';
import { finishGame, noteAnswers } from '../lib/games/session';
import { AudioService } from '../lib/audio/AudioService';
import { guestFor } from '../lib/games/marketGuests';
import { chaptersOpen, newChapters, STORIES, type Chapter } from '../lib/games/marketStories';
import type { Choice, GameCard } from '../lib/games/rounds';
import Stall from '../components/brand/Stall';
import { Awning } from '../components/brand/GameArt';
import { Emblem } from '../components/brand/Emblem';
import { localDate } from '../lib/engagement/ghost';
import { TOPICS } from '../lib/engagement/collection';
import { TILTS, TOPIC_BLOCK } from '../lib/brand';
import {
    affinityName, BLACKOUT_PEEK_MS, buildStock, canSell, CHARMS, CUSTOMERS, dailyEvents, daySeed, emptyMemory, eventOf, EVENTS, freshness,
    haggle, HAGGLE_OFFER, HAGGLE_WON, haggleQuestion, judge, meaningChoices, newNight, nightScore, OFFER_TEXT, offers, pass, proofFor,
    RAIN_SECONDS, randFor, REGULAR_IDS, REGULARS, remember, REPUTATION, seededRand, sell, sessionName, sessionTarget, SESSIONS, BOSS_ASKS,
    shareText, sweep, take, toGoods, typedOk, ALL_RULES, DAILY_AFTER, grewTo, RULES, rulesAt, ruleOpening, STALLS, stallAt, CHARM_FROM_STALL,
    type EventId, type Goods, type GuestMode, type MarketMemory, type MarketSource, type Night, type Offer, type Proof,
} from '../lib/games/market';
import { dailyBoard, loadMemory, saveMemory, submitDaily, type DailyRow } from '../lib/games/marketMemory';
import { Bar } from './Shell';
import { Answers, FIELD, PILL, PLATE, Sentence, SMALL, UpgradePrompt } from './parts';
import { NEXT, OPTION, Person, Stage, type MarketFace, type Mood, type Who } from './scenes/parts';
import { fromTelex } from '../lib/telex';

const TOPIC_LABEL = Object.fromEntries(TOPICS.map((t) => [t.id, t.label]));
const money = (x: number) => Math.round(x).toLocaleString('vi-VN');
const EVENT_ICON: Record<EventId, typeof CloudRain> = { rain: CloudRain, blackout: Zap, tourists: Globe2 };

const NIGHT = TOPIC_BLOCK.study;
/** The square behind the stall: what the weather and the crowd do to it. */
const EVENT_COLOR: Record<EventId, string> = { rain: TOPIC_BLOCK.life, blackout: '#9A95B5', tourists: TOPIC_BLOCK.money };
const GUEST_FACE: Record<GuestMode, MarketFace> = { liar: 'dealer', cloze: 'reporter', upgrade: 'boss', listen: 'caller' };
const PASSERS: readonly Who[] = ['c1', 'c2', 'c3', 'c4'];

/** A card being proved: which one, how, and (once answered) whether it was right. */
interface Proving { queue: string[]; at: number; results: { id: string; proof: Proof; right: boolean }[]; picked: number | null; typed: string; shown: boolean }
interface Haggling { prompt: string; options: string[]; answer: number; picked: number | null }
type Board = { state: 'idle' | 'loading' | 'offline' } | { state: 'ok'; rows: DailyRow[] };

/**
 * Chợ Đêm (docs/LEXICA_GAMES_DESIGN.md). The rules are in lib/games/market.ts;
 * this screen draws a night and sends each answer to review as soon as it is
 * given (not at the end, so leaving early keeps them).
 */
export default function MarketGame({ cards, bank, sentences, onAgain }: { cards: MarketSource[]; bank: MarketSource[]; sentences: readonly string[]; onAgain: () => void }) {
    const progress = useLexicaStore((s) => s.cardProgress);
    const submit = useLexicaStore((s) => s.submitReviewAnswer);
    const applyGame = useLexicaStore((s) => s.applyGame);
    const [now] = useState(() => Date.now());
    const [day] = useState(() => localDate());
    const goods = useMemo(() => cards.map((c) => toGoods(c, progress[c.id], now)), [cards]); // eslint-disable-line react-hooks/exhaustive-deps
    // The game renders on the client only (after the store is hydrated); loadMemory is safe anywhere.
    const [memory, setMemory] = useState<MarketMemory>(() => (typeof window === 'undefined' ? emptyMemory() : loadMemory()));
    const [daily, setDaily] = useState(false);
    const [night, setNight] = useState<Night | null>(null);
    const [picked, setPicked] = useState<string[]>([]);
    const [proving, setProving] = useState<Proving | null>(null);
    const [haggling, setHaggling] = useState<Haggling | null>(null);
    const [quizPick, setQuizPick] = useState<number | null>(null);
    const [toast, setToast] = useState<{ text: string; bad?: boolean } | null>(null);
    const [board, setBoard] = useState<Board>({ state: 'idle' });
    const ended = useRef(false);
    const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

    const say = (text: string, bad = false, ms = 1300) => {
        setToast({ text, bad });
        if (toastTimer.current) clearTimeout(toastTimer.current);
        toastTimer.current = setTimeout(() => setToast(null), ms);
    };

    // Offers are drawn once when a session ends, however it ended (a sale or letting the last customer go).
    const shopKey = night?.stage === 'shop' ? night.session : -1;
    const shop = useMemo<Offer[]>(() => (night && night.stage === 'shop' ? offers(night, randFor(night)) : []), [shopKey]); // eslint-disable-line react-hooks/exhaustive-deps
    useEffect(() => {
        if (!night || shopKey < 0) return;
        capture('market_session_end', { session: night.session, revenue: night.revenue[night.session], target: sessionTarget(night, night.session), made: night.results[night.results.length - 1], reputation: night.reputation, event: night.events[night.session] ?? 'none' });
    }, [shopKey]); // eslint-disable-line react-hooks/exhaustive-deps

    // Rain: each customer waits RAIN_SECONDS while you choose (not while you prove a card).
    const event = night && night.stage === 'serve' ? eventOf(night) : null;
    const customerKey = night ? `${night.session}-${night.served}-${night.stage}` : '';
    const raining = event === 'rain' && !!night?.order && !proving && !haggling;
    const [left, setLeft] = useState(RAIN_SECONDS);
    useEffect(() => {
        if (!raining) return;
        const deadline = Date.now() + RAIN_SECONDS * 1000;
        const key = customerKey;
        // eslint-disable-next-line react-hooks/set-state-in-effect -- a new customer's clock starts full
        setLeft(RAIN_SECONDS);
        const t = setInterval(() => {
            const s = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
            setLeft(s);
            if (s > 0) return;
            clearInterval(t);
            setPicked([]);
            setNight((cur) => (cur && `${cur.session}-${cur.served}-${cur.stage}` === key ? pass(cur, randFor(cur)) : cur));
            say('Khách đội mưa đi mất', true);
        }, 250);
        return () => clearInterval(t);
    }, [raining, customerKey]);

    // Blackout: cards show their face for a moment when drawn (and at the start of the session), then turn down.
    const [peek, setPeek] = useState<Record<string, number>>({});
    const [tick, setTick] = useState(0);
    const seenHand = useRef<{ session: number; ids: string[] }>({ session: -1, ids: [] });
    const handKey = night?.hand.join(',') ?? '';
    useEffect(() => {
        if (!night || event !== 'blackout') return;
        const prev = seenHand.current;
        const fresh = prev.session === night.session ? night.hand.filter((id) => !prev.ids.includes(id)) : night.hand;
        seenHand.current = { session: night.session, ids: night.hand };
        if (!fresh.length) return;
        const until = Date.now() + BLACKOUT_PEEK_MS;
        setPeek((p) => ({ ...p, ...Object.fromEntries(fresh.map((id) => [id, until])) }));
    }, [handKey, event, night?.session]); // eslint-disable-line react-hooks/exhaustive-deps
    useEffect(() => {
        if (event !== 'blackout') return;
        const t = setInterval(() => setTick(Date.now()), 400);
        return () => clearInterval(t);
    }, [event]);

    const open = (isDaily: boolean) => {
        const seed = isDaily ? daySeed(day) : null;
        const rand = seed !== null ? seededRand(seed) : Math.random;
        const stock = buildStock(goods, rand);
        const onStall = new Set(stock.map((g) => g.id));
        // The guest has dice of their own, so building questions does not move the shared night's.
        const guest = guestFor(cards.filter((c) => onStall.has(c.id)) as unknown as GameCard[], bank as unknown as GameCard[], sentences, seed !== null ? seededRand(seed + 1) : Math.random);
        const n = newNight(stock, rand, { memory, all: goods, seed, rules: isDaily ? ALL_RULES : rulesAt(memory.nights), guest });
        ended.current = false;
        setDaily(isDaily);
        setNight(n);
        capture('market_night_start', { stock: n.pile.length + n.hand.length, daily: isDaily, events: n.events.filter(Boolean).join(',') || 'none', regulars: n.regularsLeft.join(','), night: memory.nights + 1, stall: stallAt(memory.fame) });
    };

    // Answers went to review one by one; noted so leaving mid-night still counts them for the daily goal.
    const given = night?.answers;
    useEffect(() => { if (given) noteAnswers(given, true); }, [given]);

    // End of night: remember the regulars, count the round for the daily goal (answers already went to review), measure, and send a daily result.
    useEffect(() => {
        if (!night || night.stage !== 'over' || ended.current) return;
        ended.current = true;
        const score = nightScore(night);
        const first = daily && !memory.daily[day];
        const mem = remember(memory, night, daily ? day : null);
        setMemory(mem);
        saveMemory(mem);
        applyGame([], score, night.answers.length);
        const branch = useLexicaStore.getState().path?.branch ?? 'none';
        const right = night.answers.filter((a) => a.correct).length;
        capture('game_finish', { game: 'market', score, right, total: night.answers.length, branch, ms: finishGame() });
        capture('market_night_end', {
            sessions: night.results.filter(Boolean).length, reached: night.results.length, reputation: night.reputation, score, sold: night.sold.length, spoiled: night.spoiled.length,
            daily, events: night.events.filter(Boolean).join(',') || 'none',
            haggle_won: night.haggles.won, haggle_lost: night.haggles.lost, haggle_took: night.haggles.took,
            swindle_caught: night.swindles.caught, swindle_fooled: night.swindles.fooled, swindle_wronged: night.swindles.wronged,
            guest: night.results.length > SESSIONS ? night.guest?.mode ?? 'typed' : 'none',
            regulars: night.visits.length, regulars_right: night.visits.filter((v) => v.right).length, owed_right: night.visits.filter((v) => v.owed && v.right).length,
        });
        if (!daily) return;
        // eslint-disable-next-line react-hooks/set-state-in-effect -- the night just ended
        setBoard({ state: 'loading' });
        (first ? submitDaily(day, score, night.results.filter(Boolean).length) : Promise.resolve(null))
            .then(() => dailyBoard(day))
            .then((rows) => setBoard({ state: 'ok', rows }))
            .catch(() => setBoard({ state: 'offline' }));
    }, [night, applyGame]); // eslint-disable-line react-hooks/exhaustive-deps

    if (!night) return <Intro memory={memory} day={day} onOpen={open} />;
    const total = night.revenue.reduce((s, x) => s + x, 0);
    if (night.stage === 'over') return <Summary night={night} daily={daily} day={day} board={board} onAgain={onAgain} />;

    const boss = night.session >= SESSIONS;
    const order = night.order;
    const target = sessionTarget(night, night.session);
    const made = night.revenue[night.session] ?? 0;

    const record = (id: string, right: boolean) => {
        // Only words with a schedule are graded (they all are: the stall is learned words).
        if (useLexicaStore.getState().cardProgress[id]) submit(id, right, right ? 'good' : undefined);
    };

    const startProof = (ids: string[]) => setProving({ queue: ids, at: 0, results: [], picked: null, typed: '', shown: false });

    const answer = (right: boolean, extra: Partial<Proving> = {}) => {
        if (!proving || proving.shown) return;
        const id = proving.queue[proving.at];
        const proof = proofFor(night, id);
        record(id, right);
        const results = [...proving.results, { id, proof, right }];
        setProving({ ...proving, ...extra, results, shown: true });
        setTimeout(() => {
            if (proving.at + 1 < proving.queue.length) {
                setProving({ queue: proving.queue, at: proving.at + 1, results, picked: null, typed: '', shown: false });
                return;
            }
            const o = night.order;
            const regular = o && (o.kind === 'kind' || o.kind === 'ask') ? o.regular : undefined;
            const { night: next, gained } = sell(night, results, randFor(night));
            setProving(null);
            setPicked([]);
            const allRight = results.every((r) => r.right);
            if (regular) {
                const name = REGULARS[regular].name;
                say(allRight ? `+${money(gained)} · ${name} ${o?.kind === 'ask' && o.owed ? 'quý bạn hơn hẳn' : 'hài lòng'}` : `${name} sẽ nhớ chuyện này`, !allRight, 1800);
            } else {
                say(gained > 0 ? `+${money(gained)}${results.length > 1 && allRight ? ' · combo' : ''}` : 'Hàng ế', gained <= 0);
            }
            setNight(next);
        }, right ? 750 : 1700);
    };

    const startHaggle = () => {
        if (order?.kind !== 'haggle') return;
        const q = haggleQuestion(night.goods[order.cardId], Object.values(night.goods));
        if (!q) return;
        setHaggling({ ...q, picked: null });
    };

    const answerHaggle = (i: number) => {
        if (!haggling || haggling.picked !== null || order?.kind !== 'haggle') return;
        const right = i === haggling.answer;
        setHaggling({ ...haggling, picked: i });
        capture('market_haggle', { won: right, session: night.session });
        setTimeout(() => {
            setHaggling(null);
            const next = haggle(night, right, randFor(night));
            setNight(next);
            if (right) {
                say(`Khách chịu giá ×${String(HAGGLE_WON).replace('.', ',')}`);
                setPicked([order.cardId]);
                startProof([order.cardId]);
            } else {
                setPicked([]);
                say('Khách lắc đầu bỏ đi', true);
            }
        }, right ? 800 : 1800);
    };

    const answerQuiz = (i: number) => {
        if (order?.kind !== 'quiz' || quizPick !== null) return;
        const right = i === order.round.answer;
        record(order.cardId, right);
        setQuizPick(i);
        setTimeout(() => {
            setQuizPick(null);
            const { night: next, gained } = sell(night, [{ id: order.cardId, proof: 'type', right }], randFor(night));
            say(right ? `+${money(gained)}` : 'Khách lắc đầu', !right);
            setNight(next);
        }, right ? 800 : 2000);
    };

    const answerSwindle = (sayTrue: boolean) => {
        if (order?.kind !== 'swindle') return;
        const g = night.goods[order.cardId];
        const res = judge(night, sayTrue, randFor(night));
        record(g.id, res.right);
        capture('market_swindle', { honest: order.honest, said_true: sayTrue, right: res.right, session: night.session });
        if (!order.honest && !sayTrue) say(`Bắt quả tang! +${money(res.gained)}`);
        else if (!order.honest) say(`Bị lừa mất hàng ${money(res.gained)}. "${g.word}" là "${g.meaning}"`, true, 2600);
        else if (sayTrue) say(`+${money(res.gained)}`);
        else say(`Khách nói thật mà, giận bỏ đi. "${g.word}" đúng là "${g.meaning}"`, true, 2600);
        setPicked([]);
        setNight(res.night);
    };

    if (night.stage === 'shop') {
        const ok = night.results[night.results.length - 1];
        const coming = night.events[night.session + 1];
        return (
            <div className="space-y-4">
                <Bar game="market" title="Chợ Đêm" score={Math.round(total)} />
                <Stage color={NIGHT}>
                    <div className="flex items-end justify-between gap-2">
                        <div>
                            <p className="font-bold">Hết phiên {sessionName(night.session)}</p>
                            <p data-prose className="mt-1 text-[28px] font-extrabold leading-[1.05] tracking-[-0.04em]">{ok ? 'Đạt doanh thu!' : 'Hụt doanh thu, mất 1 Uy tín'}</p>
                        </div>
                        <Emblem pose={ok ? 'dung' : 'sai'} className="h-24 w-24 shrink-0" />
                    </div>
                    <Takings made={made} target={target} reputation={night.reputation} />
                    {coming && night.session + 1 < SESSIONS && <p data-prose className="rounded-2xl border-2 border-[var(--on-block)] bg-[#F2C230] px-3.5 py-2 text-[15px] font-medium"><b>Phiên tới: {EVENTS[coming].name}.</b> {EVENTS[coming].text}</p>}
                    <p className="mt-auto pt-2 text-xl font-extrabold tracking-[-0.03em]">Nhập hàng: chọn 1</p>
                    <div className="grid gap-2.5">
                        {shop.map((o, i) => {
                            const t = o.kind === 'charm' ? CHARMS[o.charm] : OFFER_TEXT[o.kind];
                            return (
                                <button
                                    key={i}
                                    data-testid={`market-offer-${i}`}
                                    onClick={() => {
                                        capture('market_pick', { kind: o.kind, charm: o.kind === 'charm' ? o.charm : undefined, session: night.session });
                                        // From the latest state, so a quick second tap cannot take twice.
                                        setNight((cur) => (cur && cur.stage === 'shop' && cur.session === night.session ? take(cur, o, goods, randFor(cur)) : cur));
                                    }}
                                    className={`${PLATE} lx-hard lx-press p-3.5 text-left`}
                                >
                                    <span className="flex items-center gap-2 text-lg font-extrabold">
                                        {o.kind === 'charm' && <Sparkles className="h-5 w-5" fill="#F2C230" />}
                                        {t.name}
                                    </span>
                                    <span data-prose className="mt-0.5 block text-[15px] font-medium">{t.text}</span>
                                </button>
                            );
                        })}
                    </div>
                </Stage>
            </div>
        );
    }

    const fromMemory = order?.kind === 'ask' && !order.inHand;
    const askLike = order?.kind === 'haggle' && order.won;
    const sellable = fromMemory || canSell(night, order?.kind === 'haggle' ? [order.cardId] : picked);
    const p = proving ? night.goods[proving.queue[proving.at]] : null;
    const proof = p ? proofFor(night, p.id) : null;
    const regular = order && (order.kind === 'kind' || order.kind === 'ask') ? order.regular : undefined;
    const blackout = event === 'blackout';
    const label = !order ? '' : order.kind === 'quiz' ? `Khách khó tính · ${night.guest?.name}` : boss ? 'Khách khó tính'
        : regular ? `${REGULARS[regular].name} · ${REGULARS[regular].who} · ${affinityName(night.affinity[regular] ?? 0)}`
        : order.kind === 'haggle' ? (order.won ? 'Khách chịu giá' : 'Khách mặc cả')
        : order.kind === 'swindle' ? 'Khách lạ'
        : order.kind === 'kind' ? `Khách cần: ${TOPIC_LABEL[order.topic]}${order.count === 2 ? ' ×2' : ''}` : 'Khách hỏi';
    const broom = night.charms.includes('broom') && !night.broomUsed && !boss;
    const EventIcon = event ? EVENT_ICON[event] : null;
    const face: Who = !order ? 'c1' : regular ?? (order.kind === 'quiz' ? GUEST_FACE[order.mode] : boss ? 'picky' : order.kind === 'swindle' ? 'stranger' : PASSERS[(night.session + night.served) % PASSERS.length]);
    // The customer hears the answer: glad or not, before they go.
    const verdict = proving?.shown ? proving.results[proving.at]?.right : haggling && haggling.picked !== null ? haggling.picked === haggling.answer : quizPick !== null && order?.kind === 'quiz' ? quizPick === order.round.answer : null;
    const mood: Mood = verdict === null || verdict === undefined ? 'wait' : verdict ? 'happy' : 'sad';

    return (
        <div className="space-y-4">
            <Bar game="market" title="Chợ Đêm" score={Math.round(total)} progress={night.served / (boss ? BOSS_ASKS : CUSTOMERS)} />
            <Stage color={event ? EVENT_COLOR[event] : NIGHT} className="overflow-hidden pt-12 transition-colors duration-500">
                <Awning className="absolute inset-x-0 top-0 h-9 w-full" />
                <AnimatePresence>
                    {toast && (
                        <motion.p key={toast.text} role="status" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} data-prose className={`absolute right-3 top-10 z-20 w-fit max-w-[75%] rounded-2xl border-2 border-[var(--on-block)] px-4 py-2 text-center font-extrabold shadow-[3px_3px_0_var(--on-block)] ${toast.bad ? 'bg-[#FFB8AD]' : 'bg-accent'}`}>
                            {toast.text}
                        </motion.p>
                    )}
                </AnimatePresence>
                <div className="space-y-2">
                    <p className="flex items-center justify-between gap-2"><span className="text-lg font-extrabold leading-tight">{sessionName(night.session)}</span>{daily && <span className={PILL}>Phiên chung</span>}</p>
                    <Takings made={made} target={target} reputation={night.reputation} />
                </div>
                {event && EventIcon && (
                    <p data-testid="market-event" data-prose className="flex items-center gap-2.5 text-[15px] font-medium leading-snug">
                        <EventIcon className="h-6 w-6 shrink-0" strokeWidth={2.5} />
                        <span><b>{EVENTS[event].name}.</b> {EVENTS[event].text}</span>
                    </p>
                )}
                {night.charms.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                        {night.charms.map((c) => <span key={c} title={CHARMS[c].text} className="rounded-full border-2 border-[var(--on-block)] bg-[#F2C230] px-2.5 py-0.5 text-[13px] font-bold">{CHARMS[c].name}</span>)}
                    </div>
                )}

                {order && !proving && !haggling && (() => {
                    const tip = fromMemory ? (boss ? 'Gõ từ trí nhớ, không cần thẻ.' : 'Không có trên tay: nói thẳng từ trí nhớ, giá ×2.')
                        : order.kind === 'haggle' && !order.won ? `Bán ngay giá ${Math.round(HAGGLE_OFFER * 100)}%, hoặc mặc cả: chọn đúng câu khách muốn thì giá ×${String(HAGGLE_WON).replace('.', ',')}, sai thì khách đi.`
                        : order.kind === 'swindle' ? 'Nghĩa đúng thì bán, sai thì vạch mặt. Tin nhầm kẻ gian là mất hàng và đền tiền.' : null;
                    return tip && <p data-prose className="text-[15px] font-medium leading-snug">{tip}</p>;
                })()}

                {/* The customer at the counter */}
                {order && (
                    <motion.section key={customerKey} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.3 }} data-testid="market-order" data-kind={order.kind} className="mt-auto flex items-end gap-2">
                        <span className="-mb-3.5 block w-[96px] shrink-0"><Person who={face} mood={mood} className="block w-full" /></span>
                        <div className={`${PLATE} mb-3 min-w-0 flex-1 rounded-bl-[5px] p-3`}>
                            <p data-prose className="text-[13px] font-bold leading-snug">{label}</p>
                            <p data-prose className="mt-0.5 text-[17px] font-semibold leading-snug">“{order.text}”</p>
                            {raining && (
                                <div className="mt-2 h-3 overflow-hidden rounded-full border-2 border-[var(--on-block)] bg-white" role="img" aria-label={`Còn ${left} giây`}>
                                    <div className="h-full bg-[#5B8DEF] transition-[width] duration-200" style={{ width: `${(left / RAIN_SECONDS) * 100}%` }} />
                                </div>
                            )}
                        </div>
                    </motion.section>
                )}
                {/* The counter */}
                <div className="relative -mx-4 -mb-4 flex flex-1 flex-col gap-3 border-t-[3px] border-[var(--on-block)] bg-[#C98B4B] px-4 pb-5 pt-5">
                    <span aria-hidden className="absolute inset-x-0 top-0 h-2.5 border-b-2 border-[var(--on-block)] bg-[#E3AE72]" />
                    {/* Haggling */}
                    {haggling && (
                        <section data-testid="market-haggle" className="space-y-2.5">
                            <p data-prose className={`${PLATE} p-3.5 font-semibold leading-snug`}>{haggling.prompt}</p>
                            <Answers options={haggling.options} answer={haggling.answer} picked={haggling.picked} onPick={answerHaggle} testId="market-haggle" />
                        </section>
                    )}

                    {order?.kind === 'quiz' && <GuestQuestion key={order.cardId} mode={order.mode} round={order.round} picked={quizPick} onPick={answerQuiz} />}

                    {/* Proving a card */}
                    {p && proving && (
                        <section data-testid="market-proof" className={`${PLATE} lx-hard p-4`}>
                            {proof === 'pick' ? (
                                <PickProof g={p} bank={bank} picked={proving.picked} onPick={(i, right) => answer(right, { picked: i })} />
                            ) : (
                                <TypeProof g={p} mirror={night.charms.includes('mirror')} shown={proving.shown} right={proving.results[proving.at]?.right} onSubmit={(t) => answer(typedOk(t, p.word), { typed: t })} />
                            )}
                        </section>
                    )}

                    {/* The hand (not during a swindle: a card turned Vietnamese-side up would give the answer away) */}
                    {!proving && !haggling && !boss && order?.kind !== 'swindle' && (
                        <div data-testid="market-hand" className="flex flex-wrap justify-center gap-2.5 pt-1">
                            {night.hand.map((id, i) => {
                                const g = night.goods[id];
                                const target = order?.kind === 'haggle' && order.cardId === id;
                                const on = picked.includes(id) || !!target;
                                const fresh = freshness(g.r);
                                const down = blackout && (peek[id] ?? 0) < tick;
                                const locked = order?.kind === 'haggle';
                                return (
                                    <button
                                        key={id}
                                        data-testid={`market-card-${id}`}
                                        disabled={locked}
                                        aria-pressed={on}
                                        onClick={() => setPicked(on ? picked.filter((x) => x !== id) : order?.kind === 'ask' ? [id] : [...picked, id])}
                                        style={{ transform: `rotate(${on ? 0 : TILTS[i % TILTS.length] / 2}deg) translateY(${on ? -8 : 0}px)`, background: down ? '#FFFFFF' : TOPIC_BLOCK[g.topic] }}
                                        className={`relative flex h-32 w-[30%] min-w-[92px] max-w-[124px] flex-col justify-between rounded-[14px] border-2 border-[var(--on-block)] p-2 text-left transition-transform ${on ? 'shadow-[0_0_0_4px_var(--color-accent),4px_8px_0_4px_var(--on-block)]' : 'shadow-[3px_3px_0_var(--on-block)]'} ${locked && !on ? 'opacity-50' : ''}`}
                                    >
                                        <span className="truncate text-xs font-medium leading-tight">{TOPIC_LABEL[g.topic]}</span>
                                        {down ? (
                                            <span className="block text-center text-4xl font-extrabold" aria-label="Thẻ úp">?</span>
                                        ) : (
                                            <CardFace text={g.face === 'en' ? g.word : g.meaning} en={g.face === 'en'} />
                                        )}
                                        <span className="h-5">
                                            {!down && fresh >= 1.5 && <span className="whitespace-nowrap rounded-full bg-[var(--on-block)] px-1.5 py-0.5 text-xs font-bold text-white">giá ×{fresh.toFixed(1).replace('.', ',')}</span>}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>
                    )}

                    {!proving && !haggling && order && order.kind === 'swindle' && (
                        <div className="mt-auto grid grid-cols-2 gap-2.5">
                            <button data-testid="market-swindle-true" onClick={() => answerSwindle(true)} className={NEXT}>Đúng, bán</button>
                            <button data-testid="market-swindle-false" onClick={() => answerSwindle(false)} className={`${OPTION} text-[17px] font-extrabold`}>Sai, vạch mặt</button>
                        </div>
                    )}

                    {!proving && !haggling && order && order.kind !== 'swindle' && order.kind !== 'quiz' && (
                        <div className="mt-auto grid grid-cols-2 gap-2.5">
                            {order.kind === 'haggle' && !order.won ? (
                                <>
                                    <button data-testid="market-sell" onClick={() => startProof([order.cardId])} className={OPTION}>Bán {Math.round(HAGGLE_OFFER * 100)}%</button>
                                    <button data-testid="market-haggle-start" onClick={startHaggle} className={NEXT}>Mặc cả</button>
                                </>
                            ) : (
                                <button
                                    data-testid="market-sell"
                                    disabled={!sellable}
                                    onClick={() => startProof(fromMemory && order.kind === 'ask' ? [order.cardId] : order.kind === 'haggle' ? [order.cardId] : picked)}
                                    className={`${NEXT} col-span-2 disabled:!bg-[#F4EEE0] disabled:!opacity-100`}
                                >
                                    {fromMemory ? (boss ? 'Trả lời' : 'Nói thẳng (×2)') : askLike ? 'Bán' : picked.length ? `Bán ${picked.length} món` : blackout ? 'Chọn thẻ theo trí nhớ' : 'Chọn món trên quầy'}
                                </button>
                            )}
                            {!boss && <button data-testid="market-pass" onClick={() => { setPicked([]); setNight(pass(night, randFor(night))); }} className={`${SMALL} ${broom ? '' : 'col-span-2'}`}>Mời khách khác</button>}
                            {broom && (
                                <button onClick={() => { setPicked([]); setNight(sweep(night, randFor(night, 1))); }} className={SMALL}>Chổi rơm: đổi tay</button>
                            )}
                        </div>
                    )}
                </div>
            </Stage>
        </div>
    );
}

/** The words of a card, sized so the longest one stays whole on it. */
function CardFace({ text, en }: { text: string; en: boolean }) {
    const shown = text === text.toUpperCase() ? text.toLowerCase() : text;
    const longest = Math.max(...shown.split(/\s+/).map((w) => w.length));
    const size = longest > 11 ? 'text-[11px]' : longest > 10 ? 'text-xs' : longest > 8 || shown.length > 28 ? 'text-[13px]' : 'text-[15px]';
    return <span lang={en ? 'en' : 'vi'} data-prose className={`block break-words font-extrabold leading-[1.1] ${size}`}>{shown}</span>;
}

/** What this session has made against what it must make, and the good name left. */
function Takings({ made, target, reputation }: { made: number; target: number; reputation: number }) {
    return (
        <div className="flex items-center justify-between gap-3">
            <div className="relative h-7 min-w-0 flex-1 overflow-hidden rounded-full border-2 border-[var(--on-block)] bg-white">
                <motion.div className="h-full bg-[#F2C230]" initial={false} animate={{ width: `${Math.min(1, target ? made / target : 0) * 100}%` }} />
                <span className="absolute inset-0 flex items-center justify-center text-[13px] font-bold tabular-nums">Doanh thu {money(made)}/{money(target)}</span>
            </div>
            <Lanterns n={reputation} />
        </div>
    );
}

/** Uy tín: the lanterns still lit. */
function Lanterns({ n }: { n: number }) {
    return (
        <span role="img" aria-label={`Uy tín ${n}`} title="Uy tín" className="inline-flex shrink-0 gap-1">
            {Array.from({ length: Math.max(REPUTATION, n) }, (_, i) => (
                <svg key={i} viewBox="0 0 20 28" aria-hidden className="h-7 w-5">
                    <g stroke="#16150F" strokeWidth="2.5" strokeLinecap="round"><path d="M10 1v4M10 22v5" /><ellipse cx="10" cy="13.5" rx="8" ry="8.5" fill={i < n ? '#FF6B57' : '#FFFFFF'} fillOpacity={i < n ? 1 : 0.4} /><path d="M10 6v15" strokeWidth="1.5" /></g>
                </svg>
            ))}
        </span>
    );
}

function PickProof({ g, bank, picked, onPick }: { g: Goods; bank: MarketSource[]; picked: number | null; onPick: (i: number, right: boolean) => void }) {
    const [q] = useState(() => meaningChoices(g, bank));
    return (
        <div>
            <p className="text-sm font-bold">Chứng minh: nghĩa của</p>
            <p className="mb-3 mt-0.5 text-[26px] font-extrabold leading-tight tracking-[-0.03em]">{g.word}</p>
            <Answers options={q.options} answer={q.answer} picked={picked} onPick={(i) => onPick(i, i === q.answer)} testId="market-meaning" />
        </div>
    );
}

function TypeProof({ g, mirror, shown, right, onSubmit }: { g: Goods; mirror: boolean; shown: boolean; right?: boolean; onSubmit: (typed: string) => void }) {
    const [typed, setTyped] = useState('');
    return (
        <form onSubmit={(e) => { e.preventDefault(); if (!shown && typed.trim()) onSubmit(typed); }}>
            <p className="text-sm font-bold">Chứng minh: gõ tiếng Anh của</p>
            <p data-prose className="mt-0.5 text-[22px] font-extrabold leading-tight tracking-[-0.02em]">{g.meaning}</p>
            {mirror && <p className="mt-1 text-[15px] font-medium">Bắt đầu bằng “{g.word[0]}”</p>}
            <input
                data-testid="market-type"
                autoFocus
                value={typed}
                disabled={shown}
                onChange={(e) => setTyped(fromTelex(e.target.value))}
                autoCapitalize="off"
                autoCorrect="off"
                spellCheck={false}
                aria-label="Gõ tiếng Anh"
                className={`${FIELD} mt-3 h-14 w-full px-4 text-lg font-bold`}
                placeholder="Gõ từ hoặc cụm"
            />
            {shown ? (
                <p role="status" data-prose className={`mt-2.5 rounded-2xl border-2 border-[var(--on-block)] px-3.5 py-2.5 text-center text-lg font-extrabold ${right ? 'bg-accent' : 'bg-[#FFD3CC]'}`}>{right ? 'Đúng rồi!' : `Là “${g.word}”`}</p>
            ) : (
                <button type="submit" data-testid="market-type-ok" disabled={!typed.trim()} className={`${NEXT} mt-2.5`}>Xong</button>
            )}
        </form>
    );
}

function Intro({ memory, day, onOpen }: { memory: MarketMemory; day: string; onOpen: (daily: boolean) => void }) {
    const events = dailyEvents(daySeed(day)).filter((e): e is EventId => !!e);
    const played = memory.daily[day];
    const known = REGULAR_IDS.filter((id) => memory.regulars[id]);
    const stall = stallAt(memory.fame);
    const bigger = STALLS[stall + 1];
    const opened = ruleOpening(memory.nights);
    const next = RULES.find((r) => r.nights > memory.nights);
    const dailyOpen = memory.nights >= DAILY_AFTER;
    const from = STALLS[stall].fame;
    return (
        <div className="space-y-5">
            <Bar game="market" title="Chợ Đêm" score={0} />
            <section data-testid="market-stall" className="lx-hard relative overflow-hidden rounded-[28px] p-5 text-[var(--on-block)]" style={{ background: TOPIC_BLOCK.study }}>
                <p className="text-sm font-bold">Đêm thứ {memory.nights + 1}</p>
                <h2 className="text-[32px] font-extrabold leading-[1.05] tracking-[-0.04em]">{STALLS[stall].name}</h2>
                <Stall size={stall} className="mx-auto mt-1 h-40 w-full" />
                {bigger ? (
                    <>
                        <div className="h-4 overflow-hidden rounded-full border-2 border-[var(--on-block)] bg-white" role="progressbar" aria-label="Tiếng thơm của sạp" aria-valuenow={memory.fame - from} aria-valuemin={0} aria-valuemax={bigger.fame - from}>
                            <div className="h-full bg-[#F2C230]" style={{ width: `${((memory.fame - from) / (bigger.fame - from)) * 100}%` }} />
                        </div>
                        <p className="mt-2 text-[15px] font-bold">Qua {bigger.fame - memory.fame} phiên nữa là lên {bigger.name}</p>
                    </>
                ) : (
                    <p className="text-[15px] font-bold">Tiệm lớn nhất chợ rồi đó.</p>
                )}
            </section>

            {opened && (
                <section data-testid="market-new-rule" className="lx-hard rounded-[20px] bg-surface p-4">
                    <p className="text-sm font-bold text-muted">Đêm nay có luật mới</p>
                    <p className="text-lg font-extrabold text-ink">{opened.name}</p>
                    <p className="text-[15px] text-ink-2">{opened.text}</p>
                </section>
            )}
            {memory.nights === 0 && (
                <ul className="lx-soft list-disc space-y-1.5 rounded-[20px] bg-surface p-4 pl-8 text-[15px] text-ink-2">
                    <li>Hàng trên sạp là các từ bạn đã học. Khách hỏi, bạn chọn đúng món rồi chứng minh mình nhớ nó.</li>
                    <li><b className="text-ink">Từ sắp quên bán giá cao nhất.</b></li>
                    <li>Mỗi phiên có một mức doanh thu. Không đạt thì mất một Uy tín.</li>
                </ul>
            )}

            <button data-testid="market-open" onClick={() => onOpen(false)} className="lx-hard lx-press h-14 w-full rounded-2xl bg-accent text-lg font-extrabold text-on-accent">
                Mở sạp
            </button>

            <section className="lx-soft rounded-[20px] bg-surface p-4">
                <p className="flex items-center gap-2 font-extrabold text-ink"><Store className="h-4 w-4" /> Phiên chợ chung hôm nay</p>
                {dailyOpen ? (
                    <>
                        <p className="mt-1 text-sm text-ink-2">Ai cũng gặp cùng khách, cùng biến cố, đủ mọi luật. Lần chơi đầu trong ngày được đem so với bạn học.</p>
                        <p className="mt-2 text-sm font-semibold text-ink">{events.length ? events.map((e) => EVENTS[e].name).join(' · ') : 'Đêm yên ả, không biến cố'}</p>
                        {played && <p className="mt-1 text-sm text-muted">Hôm nay bạn được {money(played.score)} điểm. Chơi lại không tính.</p>}
                        <button data-testid="market-open-daily" onClick={() => onOpen(true)} className="lx-soft lx-press mt-3 h-12 w-full rounded-2xl bg-surface font-bold text-ink">
                            {played ? 'Chơi lại phiên chung' : 'Vào phiên chung'}
                        </button>
                    </>
                ) : (
                    <p className="mt-1 text-sm text-ink-2">Bán thêm {DAILY_AFTER - memory.nights} đêm cho quen tay rồi vào so điểm với bạn học.</p>
                )}
            </section>

            {known.length > 0 && (
                <section className="lx-soft rounded-[20px] bg-surface p-4">
                    <p className="font-extrabold text-ink">Khách quen</p>
                    <ul className="mt-1 divide-y divide-line">
                        {known.map((id) => {
                            const r = memory.regulars[id]!;
                            const open = STORIES[id].slice(0, chaptersOpen(r.affinity));
                            return (
                                <li key={id}>
                                    <details>
                                        <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 py-2 text-[15px]">
                                            <span className="text-ink"><b>{REGULARS[id].name}</b> <span className="text-muted">· {affinityName(r.affinity)}</span></span>
                                            <span className="shrink-0 text-sm text-muted">{r.owed.length > 0 ? `chờ hỏi lại ${r.owed.length} từ` : `chuyện ${open.length}/${STORIES[id].length}`}</span>
                                        </summary>
                                        <div className="space-y-2 pb-3">
                                            {open.map((c) => <ChapterCard key={c.title} chapter={c} />)}
                                            {open.length < STORIES[id].length && <p className="text-sm text-muted">Bán đúng cho {REGULARS[id].name} thêm vài lần để nghe {open.length ? 'tiếp' : 'chuyện'}.</p>}
                                        </div>
                                    </details>
                                </li>
                            );
                        })}
                    </ul>
                </section>
            )}
            {next && <p className="text-center text-sm text-muted">Đêm thứ {next.nights + 1} mở: {next.name}</p>}
        </div>
    );
}

function ChapterCard({ chapter }: { chapter: Chapter }) {
    return (
        <div className="lx-soft rounded-[16px] bg-surface p-3.5 text-left">
            <p className="font-extrabold text-ink">{chapter.title}</p>
            <p className="mt-1 text-[15px] leading-snug text-ink-2">{chapter.text}</p>
            <p lang="en" className="mt-2 text-[17px] font-extrabold leading-snug text-ink">{chapter.en}</p>
            <p className="text-sm text-muted">{chapter.vi}</p>
        </div>
    );
}

/** The question a guest brings at the end of the night (lib/games/marketGuests.ts). */
function GuestQuestion({ mode, round, picked, onPick }: { mode: GuestMode; round: Choice; picked: number | null; onPick: (i: number) => void }) {
    const done = picked !== null;
    useEffect(() => {
        if (mode === 'listen') void AudioService.play(round.cardId, 'word');
    }, [mode, round.cardId]);
    return (
        <section data-testid="market-quiz" data-mode={mode} className="space-y-2.5">
            {mode === 'listen' ? (
                <button onClick={() => void AudioService.play(round.cardId, 'word')} className={`${NEXT} flex items-center justify-center gap-2`}><Volume2 className="h-6 w-6" /> Nghe lại</button>
            ) : (
                <div className={`${PLATE} p-3.5`}>
                    {mode === 'upgrade' ? <UpgradePrompt text={round.prompt} /> : mode === 'cloze' ? <Sentence text={round.prompt} fill={done ? round.options[round.answer] : null} /> : <p data-prose className="text-[17px] font-extrabold leading-snug">{round.prompt}</p>}
                </div>
            )}
            <Answers options={round.options} answer={round.answer} picked={picked} onPick={onPick} testId="market-quiz" />
        </section>
    );
}

function Summary({ night, daily, day, board, onAgain }: { night: Night; daily: boolean; day: string; board: Board; onAgain: () => void }) {
    const score = nightScore(night);
    const spoiled = night.spoiled.map((id) => night.goods[id]);
    const beat = night.results.length > SESSIONS && night.results[SESSIONS];
    const [shared, setShared] = useState<string | null>(null);
    const grew = grewTo(night);
    const chapters = newChapters(night);
    const rule = ruleOpening(night.nights + 1);
    const visits = night.visits.filter((v) => v.cardIds.length);
    const share = async () => {
        const text = shareText(night, day);
        try {
            if (navigator.share) { await navigator.share({ text }); setShared('Đã chia sẻ'); }
            else { await navigator.clipboard.writeText(text); setShared('Đã chép, dán gửi bạn bè nhé'); }
            capture('market_share', { score });
        } catch {
            setShared(null);
        }
    };
    return (
        <div data-testid="game-over" className="space-y-4">
            <section className="lx-hard relative overflow-hidden rounded-[28px] p-5 pt-12 text-center text-[var(--on-block)]" style={{ background: TOPIC_BLOCK.money }}>
                <Awning className="absolute inset-x-0 top-0 h-9 w-full" />
                <Emblem pose={night.reputation > 0 ? 'dung' : 'sai'} className="mx-auto h-28 w-28" />
                <p className="mt-1 font-bold">{daily ? 'Phiên chợ chung' : 'Đóng sạp'}</p>
                <p className="text-6xl font-extrabold leading-none tracking-[-0.05em] tabular-nums">{money(score)}</p>
                <p data-prose className="mt-2 text-[15px] font-medium">
                    {night.reputation > 0 ? (beat ? 'Qua cả khách khó tính.' : 'Trụ hết đêm.') : 'Hết Uy tín, chợ tan sớm.'} Bán {night.sold.length} món, ôn {night.answers.length} lượt.
                </p>
                <div className="mt-3 flex flex-wrap justify-center gap-1.5">
                    {night.results.map((ok, i) => (
                        <span key={i} className={`rounded-full border-2 border-[var(--on-block)] px-2.5 py-0.5 text-[13px] font-bold ${ok ? 'bg-accent' : 'bg-white line-through'}`}>{sessionName(i)}</span>
                    ))}
                </div>
                {(night.haggles.won + night.haggles.lost + night.swindles.caught + night.swindles.fooled > 0) && (
                    <p data-prose className="mt-3 text-[15px] font-medium">
                        Mặc cả thắng {night.haggles.won}/{night.haggles.won + night.haggles.lost} · Bắt kẻ gian {night.swindles.caught}/{night.swindles.caught + night.swindles.fooled}
                    </p>
                )}
            </section>

            {grew !== null && (
                <section data-testid="market-grew" className="lx-hard rounded-[22px] p-5 text-center text-[var(--on-block)]" style={{ background: TOPIC_BLOCK.study }}>
                    <Stall size={grew} className="mx-auto h-36 w-full" />
                    <p className="mt-2 text-2xl font-extrabold tracking-[-0.03em]">Lên {STALLS[grew].name}!</p>
                    <p className="text-[15px] font-medium">{grew >= CHARM_FROM_STALL ? 'Từ giờ mỗi đêm mở sạp có sẵn một lá bùa.' : 'Sạp lớn hơn, khách đông hơn, mức doanh thu cũng cao hơn chút.'}</p>
                </section>
            )}

            {chapters.map(({ id, chapter }) => (
                <section key={chapter.title} data-testid="market-chapter">
                    <p className="mb-2 text-[15px] font-bold text-ink">{REGULARS[id].name} ngồi lại kể chuyện</p>
                    <ChapterCard chapter={chapter} />
                </section>
            ))}

            {rule && (
                <section data-testid="market-next-rule" className="lx-soft rounded-[18px] bg-surface p-4">
                    <p className="text-sm font-bold text-muted">Đêm sau mở thêm</p>
                    <p className="text-lg font-extrabold text-ink">{rule.name}</p>
                    <p className="text-[15px] text-ink-2">{rule.text}</p>
                </section>
            )}

            {daily && (
                <section data-testid="market-board" className="lx-soft rounded-[18px] bg-surface p-4">
                    <div className="flex items-center justify-between">
                        <p className="font-semibold text-ink">Bạn học hôm nay</p>
                        <button data-testid="market-share" onClick={share} className="lx-press flex items-center gap-1.5 text-sm font-semibold text-ink"><Share2 className="h-4 w-4" /> Khoe</button>
                    </div>
                    {shared && <p className="mt-1 text-xs text-muted">{shared}</p>}
                    {board.state === 'loading' && <p className="mt-2 text-sm text-muted">Đang lấy bảng…</p>}
                    {board.state === 'offline' && <p className="mt-2 text-sm text-muted">Đăng nhập và có mạng để so điểm với bạn học. Vẫn khoe được bằng nút trên.</p>}
                    {board.state === 'ok' && (board.rows.length <= 1
                        ? <p className="mt-2 text-sm text-muted">Chưa bạn học nào chơi phiên hôm nay. Khoe để rủ họ.</p>
                        : (
                            <ol className="mt-2 space-y-1 text-sm">
                                {board.rows.map((r, i) => (
                                    <li key={r.id ?? 'me'} className={`flex justify-between ${r.me ? 'font-bold text-ink' : 'text-ink-2'}`}>
                                        <span>{i + 1}. {r.name}</span>
                                        <span className="font-mono">{money(r.score)}</span>
                                    </li>
                                ))}
                            </ol>
                        ))}
                </section>
            )}

            {visits.length > 0 && (
                <section className="lx-soft rounded-[18px] bg-surface p-4">
                    <p className="font-semibold text-ink">Khách quen</p>
                    <ul className="mt-2 space-y-1 text-sm text-ink-2">
                        {visits.map((v, i) => {
                            const w = night.goods[v.cardIds[0]];
                            const name = REGULARS[v.id].name;
                            return (
                                <li key={i}>
                                    <span className="font-semibold text-ink">{name}</span>{' '}
                                    {v.right ? (v.owed ? `nghe bạn nói lại đúng “${w.word}”, quý bạn hơn hẳn.` : 'mua xong vui vẻ.') : `nhớ bạn bán sai “${w.word}”. Lần sau sẽ hỏi lại.`}
                                </li>
                            );
                        })}
                    </ul>
                </section>
            )}

            {spoiled.length > 0 && (
                <section className="lx-soft rounded-[18px] bg-surface p-4">
                    <p className="font-semibold text-ink">Hàng ế, đã đưa lại vào ôn</p>
                    <ul className="mt-2 space-y-1 text-sm">
                        {spoiled.map((g) => <li key={g.id}><span className="font-semibold text-ink">{g.word}</span> <span className="text-muted">· {g.meaning}</span></li>)}
                    </ul>
                </section>
            )}
            <div className="grid grid-cols-2 gap-2.5">
                <button onClick={onAgain} className="lx-hard lx-press flex h-12 items-center justify-center gap-2 rounded-2xl bg-accent font-extrabold text-on-accent">
                    <RotateCcw className="h-4 w-4" /> Đêm mới
                </button>
                <Link href="/play" className="lx-soft flex h-12 items-center justify-center rounded-[18px] bg-surface font-medium text-ink">Game khác</Link>
            </div>
        </div>
    );
}
