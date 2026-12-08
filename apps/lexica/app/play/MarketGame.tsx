'use client';

import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, RotateCcw, Sparkles, X } from 'lucide-react';
import { useLexicaStore } from '../store/lexicaStore';
import { capture } from '../lib/productAnalytics';
import { finishGame } from '../lib/games/session';
import { TOPICS } from '../lib/engagement/collection';
import { TILTS, TOPIC_BLOCK } from '../lib/brand';
import {
    buildStock, canSell, CHARMS, CUSTOMERS, freshness, meaningChoices, newNight, nightScore, OFFER_TEXT, offers, pass, proofFor,
    REPUTATION, sell, sessionName, sessionTarget, SESSIONS, BOSS_ASKS, sweep, take, toGoods, typedOk,
    type Goods, type MarketSource, type Night, type Offer, type Proof,
} from '../lib/games/market';
import { Bar } from './Shell';

const TOPIC_LABEL = Object.fromEntries(TOPICS.map((t) => [t.id, t.label]));
const money = (x: number) => Math.round(x).toLocaleString('vi-VN');

/** A card being proved: which one, how, and (once answered) whether it was right. */
interface Proving { queue: string[]; at: number; results: { id: string; proof: Proof; right: boolean }[]; picked: number | null; typed: string; shown: boolean }

/**
 * Chợ Đêm, P1 "Đêm thử" (docs/LEXICA_GAMES_DESIGN.md). The rules are in
 * lib/games/market.ts; this screen draws a night and sends each answer to
 * review as soon as it is given (not at the end, so leaving early keeps them).
 */
export default function MarketGame({ cards, bank, onAgain }: { cards: MarketSource[]; bank: MarketSource[]; onAgain: () => void }) {
    const progress = useLexicaStore((s) => s.cardProgress);
    const submit = useLexicaStore((s) => s.submitReviewAnswer);
    const applyGame = useLexicaStore((s) => s.applyGame);
    const [now] = useState(() => Date.now());
    const goods = useMemo(() => cards.map((c) => toGoods(c, progress[c.id], now)), [cards]); // eslint-disable-line react-hooks/exhaustive-deps
    const [night, setNight] = useState<Night | null>(null);
    const [picked, setPicked] = useState<string[]>([]);
    const [proving, setProving] = useState<Proving | null>(null);
    const [toast, setToast] = useState<string | null>(null);
    const ended = useRef(false);
    // Offers are drawn once when a session ends, however it ended (a sale or letting the last customer go).
    const shopKey = night?.stage === 'shop' ? night.session : -1;
    const shop = useMemo<Offer[]>(() => (night && night.stage === 'shop' ? offers(night) : []), [shopKey]); // eslint-disable-line react-hooks/exhaustive-deps
    useEffect(() => {
        if (!night || shopKey < 0) return;
        capture('market_session_end', { session: night.session, revenue: night.revenue[night.session], target: sessionTarget(night, night.session), made: night.results[night.results.length - 1], reputation: night.reputation });
    }, [shopKey]); // eslint-disable-line react-hooks/exhaustive-deps

    const open = () => {
        const n = newNight(buildStock(goods));
        setNight(n);
        capture('market_night_start', { stock: n.pile.length + n.hand.length });
    };

    // End of night: count the round for the daily goal (answers already went to review) and measure.
    useEffect(() => {
        if (!night || night.stage !== 'over' || ended.current) return;
        ended.current = true;
        const score = nightScore(night);
        applyGame([], score);
        const branch = useLexicaStore.getState().path?.branch ?? 'none';
        const right = night.answers.filter((a) => a.correct).length;
        capture('game_finish', { game: 'market', score, right, total: night.answers.length, branch, ms: finishGame() });
        capture('market_night_end', { sessions: night.results.filter(Boolean).length, reached: night.results.length, reputation: night.reputation, score, sold: night.sold.length, spoiled: night.spoiled.length });
    }, [night, applyGame]);

    if (!night) return <Intro onOpen={open} />;
    const total = night.revenue.reduce((s, x) => s + x, 0);
    if (night.stage === 'over') return <Summary night={night} onAgain={onAgain} />;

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
            const { night: next, gained } = sell(night, results);
            setProving(null);
            setPicked([]);
            setToast(gained > 0 ? `+${money(gained)}${results.length > 1 && results.every((r) => r.right) ? ' · combo' : ''}` : 'Hàng ế');
            setTimeout(() => setToast(null), 1300);
            setNight(next);
        }, right ? 750 : 1700);
    };

    if (night.stage === 'shop') {
        const ok = night.results[night.results.length - 1];
        return (
            <div className="space-y-5">
                <Bar game="market" title="Chợ Đêm" score={Math.round(total)} />
                <section className="lx-soft rounded-[20px] bg-surface p-5">
                    <p className="font-mono text-[11px] uppercase tracking-wide text-muted">Hết phiên {sessionName(night.session)}</p>
                    <p className="mt-1 text-xl font-extrabold text-ink">{ok ? 'Đạt doanh thu' : 'Chưa đạt doanh thu, mất 1 Uy tín'}</p>
                    <p className="mt-1 text-sm text-ink-2">{money(made)} / {money(target)} · Uy tín <Lanterns n={night.reputation} /></p>
                </section>
                <div>
                    <p className="mb-2 font-semibold text-ink">Nhập hàng: chọn 1</p>
                    <div className="grid gap-3">
                        {shop.map((o, i) => {
                            const t = o.kind === 'charm' ? CHARMS[o.charm] : OFFER_TEXT[o.kind];
                            return (
                                <button
                                    key={i}
                                    data-testid={`market-offer-${i}`}
                                    onClick={() => {
                                        capture('market_pick', { kind: o.kind, charm: o.kind === 'charm' ? o.charm : undefined, session: night.session });
                                        // From the latest state, so a quick second tap cannot take twice.
                                        setNight((cur) => (cur && cur.stage === 'shop' && cur.session === night.session ? take(cur, o, goods) : cur));
                                    }}
                                    className="lx-hard lx-press rounded-[18px] bg-surface p-4 text-left"
                                >
                                    <span className="flex items-center gap-2 font-extrabold text-ink">
                                        {o.kind === 'charm' && <Sparkles className="h-4 w-4 text-warning" />}
                                        {t.name}
                                    </span>
                                    <span className="mt-1 block text-sm text-ink-2">{t.text}</span>
                                </button>
                            );
                        })}
                    </div>
                </div>
            </div>
        );
    }

    const fromMemory = order?.kind === 'ask' && !order.inHand;
    const sellable = fromMemory || canSell(night, picked);
    const p = proving ? night.goods[proving.queue[proving.at]] : null;
    const proof = p ? proofFor(night, p.id) : null;

    return (
        <div className="space-y-4">
            <Bar game="market" title="Chợ Đêm" score={Math.round(total)} progress={night.served / (boss ? BOSS_ASKS : CUSTOMERS)} />
            <div className="flex items-center justify-between gap-2 text-sm">
                <span className="font-semibold text-ink">{sessionName(night.session)}</span>
                <span className="text-muted">
                    Doanh thu <span className="font-mono text-ink">{money(made)}</span>/{money(target)} · <Lanterns n={night.reputation} />
                </span>
            </div>
            {night.charms.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                    {night.charms.map((c) => <span key={c} title={CHARMS[c].text} className="lx-sticker bg-surface px-2 py-0.5 text-xs text-ink">{CHARMS[c].name}</span>)}
                </div>
            )}

            {/* The customer */}
            {order && (
                <section data-testid="market-order" className="lx-soft relative rounded-[20px] bg-surface p-4">
                    <p className="font-mono text-[11px] uppercase tracking-wide text-muted">{boss ? 'Khách khó tính' : order.kind === 'kind' ? `Khách cần: ${TOPIC_LABEL[order.topic]}${order.count === 2 ? ' ×2' : ''}` : 'Khách hỏi'}</p>
                    <p className="mt-1 text-[17px] leading-snug text-ink">“{order.text}”</p>
                    {fromMemory && !proving && <p className="mt-2 text-xs text-warning">{boss ? 'Gõ từ trí nhớ, không cần thẻ.' : 'Không có trên tay: nói thẳng từ trí nhớ, giá ×2.'}</p>}
                </section>
            )}

            {/* Proving a card */}
            {p && proving && (
                <section data-testid="market-proof" className="lx-hard rounded-[20px] bg-surface p-4">
                    {proof === 'pick' ? (
                        <PickProof g={p} bank={bank} picked={proving.picked} onPick={(i, right) => answer(right, { picked: i })} />
                    ) : (
                        <TypeProof g={p} mirror={night.charms.includes('mirror')} shown={proving.shown} right={proving.results[proving.at]?.right} onSubmit={(t) => answer(typedOk(t, p.word), { typed: t })} />
                    )}
                </section>
            )}

            {/* The hand */}
            {!proving && !boss && (
                <div data-testid="market-hand" className="flex flex-wrap justify-center gap-2.5 pt-1">
                    {night.hand.map((id, i) => {
                        const g = night.goods[id];
                        const on = picked.includes(id);
                        const fresh = freshness(g.r);
                        return (
                            <button
                                key={id}
                                data-testid={`market-card-${id}`}
                                onClick={() => setPicked(on ? picked.filter((x) => x !== id) : order?.kind === 'ask' ? [id] : [...picked, id])}
                                style={{ transform: `rotate(${on ? 0 : TILTS[i % TILTS.length] / 2}deg) translateY(${on ? -8 : 0}px)` }}
                                className={`lx-press relative flex h-32 w-[30%] min-w-[96px] max-w-[120px] flex-col justify-between rounded-[14px] p-2 text-left transition-transform ${on ? 'lx-hard' : 'lx-soft'} bg-surface`}
                            >
                                <span className="h-2 w-full rounded-full" style={{ background: TOPIC_BLOCK[g.topic] }} aria-hidden />
                                <span className={`block text-[13px] font-bold leading-tight text-ink ${g.face === 'en' ? '' : 'italic'}`}>{g.face === 'en' ? g.word : g.meaning}</span>
                                <span className="flex items-center justify-between font-mono text-[10px] text-muted">
                                    <span className="truncate">{TOPIC_LABEL[g.topic]}</span>
                                    {fresh >= 1.5 && <span className="text-warning">non ×{fresh.toFixed(1)}</span>}
                                </span>
                            </button>
                        );
                    })}
                </div>
            )}

            {!proving && order && (
                <div className="grid grid-cols-2 gap-2.5">
                    <button
                        data-testid="market-sell"
                        disabled={!sellable}
                        onClick={() => startProof(fromMemory ? [order.kind === 'ask' ? order.cardId : ''] : picked)}
                        className="lx-hard lx-press col-span-2 h-12 rounded-2xl bg-accent font-extrabold text-on-accent disabled:opacity-40"
                    >
                        {fromMemory ? (boss ? 'Trả lời' : 'Nói thẳng (×2)') : picked.length ? `Bán ${picked.length} món` : 'Chọn món trên tay'}
                    </button>
                    {!boss && (
                        <button data-testid="market-pass" onClick={() => { setPicked([]); setNight(pass(night)); }} className="lx-soft lx-press h-11 rounded-2xl bg-surface text-sm text-ink">
                            Mời khách khác
                        </button>
                    )}
                    {night.charms.includes('broom') && !night.broomUsed && !boss && (
                        <button onClick={() => { setPicked([]); setNight(sweep(night)); }} className="lx-soft lx-press h-11 rounded-2xl bg-surface text-sm text-ink">
                            Chổi rơm: đổi tay
                        </button>
                    )}
                </div>
            )}

            <AnimatePresence>
                {toast && (
                    <motion.p initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="text-center font-mono text-lg font-bold text-warning">
                        {toast}
                    </motion.p>
                )}
            </AnimatePresence>
        </div>
    );
}

function Lanterns({ n }: { n: number }) {
    return (
        <span aria-label={`Uy tín ${n}`} className="inline-flex gap-0.5 align-middle">
            {Array.from({ length: Math.max(REPUTATION, n) }, (_, i) => (
                <span key={i} className={`inline-block h-2.5 w-2.5 rounded-full border border-[var(--outline)] ${i < n ? 'bg-warning' : 'bg-transparent'}`} />
            ))}
        </span>
    );
}

function PickProof({ g, bank, picked, onPick }: { g: Goods; bank: MarketSource[]; picked: number | null; onPick: (i: number, right: boolean) => void }) {
    const [q] = useState(() => meaningChoices(g, bank));
    return (
        <div>
            <p className="font-mono text-[11px] uppercase tracking-wide text-muted">Chứng minh: nghĩa của</p>
            <p className="mt-1 text-2xl font-extrabold text-ink">{g.word}</p>
            <div className="mt-3 grid gap-2">
                {q.options.map((o, i) => {
                    const done = picked !== null;
                    const isRight = i === q.answer;
                    const cls = !done ? 'lx-soft bg-surface text-ink' : isRight ? 'lx-hard bg-accent text-on-accent' : i === picked ? 'border-2 border-danger bg-surface text-ink line-through' : 'lx-soft bg-surface text-muted';
                    return (
                        <button key={i} data-testid={`market-meaning-${i}`} disabled={done} onClick={() => onPick(i, isRight)} className={`lx-press min-h-11 rounded-xl px-3 py-2 text-left text-sm ${cls}`}>
                            {o}
                        </button>
                    );
                })}
            </div>
        </div>
    );
}

function TypeProof({ g, mirror, shown, right, onSubmit }: { g: Goods; mirror: boolean; shown: boolean; right?: boolean; onSubmit: (typed: string) => void }) {
    const [typed, setTyped] = useState('');
    return (
        <form onSubmit={(e) => { e.preventDefault(); if (!shown && typed.trim()) onSubmit(typed); }}>
            <p className="font-mono text-[11px] uppercase tracking-wide text-muted">Chứng minh: gõ tiếng Anh của</p>
            <p className="mt-1 text-xl font-extrabold text-ink">{g.meaning}</p>
            {mirror && <p className="mt-1 font-mono text-sm text-muted">Bắt đầu bằng “{g.word[0]}”</p>}
            <input
                data-testid="market-type"
                autoFocus
                value={typed}
                disabled={shown}
                onChange={(e) => setTyped(e.target.value)}
                autoCapitalize="off"
                autoCorrect="off"
                spellCheck={false}
                className="lx-soft mt-3 h-12 w-full rounded-xl bg-surface px-3 text-lg text-ink outline-none"
                placeholder="Gõ từ hoặc cụm"
            />
            {shown ? (
                <p className={`mt-2 flex items-center gap-1.5 text-sm font-semibold ${right ? 'text-accent' : 'text-danger'}`}>
                    {right ? <Check className="h-4 w-4" /> : <X className="h-4 w-4" />} {right ? 'Đúng' : `Là “${g.word}”`}
                </p>
            ) : (
                <button type="submit" data-testid="market-type-ok" className="lx-soft lx-press mt-2 h-11 w-full rounded-xl bg-surface font-semibold text-ink">Xong</button>
            )}
        </form>
    );
}

function Intro({ onOpen }: { onOpen: () => void }) {
    return (
        <div className="space-y-5">
            <Bar game="market" title="Chợ Đêm" score={0} />
            <section className="lx-hard rounded-[22px] bg-surface p-5">
                <p className="font-mono text-[11px] uppercase tracking-wide text-muted">Bản thử</p>
                <h2 className="mt-1 text-2xl font-extrabold text-ink">Sạp của bạn đêm nay</h2>
                <ul className="mt-3 space-y-2 text-sm text-ink-2">
                    <li>Hàng trên sạp là chính các từ bạn đã học. Khách hỏi mua, bạn chọn món để bán.</li>
                    <li>Bán món nào phải chứng minh món đó: chọn đúng nghĩa, hoặc gõ ra tiếng Anh khi thẻ lật mặt Việt.</li>
                    <li><span className="text-warning">Từ sắp quên bán giá cao nhất.</span> Bán nhiều món cùng chủ đề một lúc được combo.</li>
                    <li>Ba phiên, mỗi phiên một mức doanh thu. Không đạt thì mất một Uy tín. Cuối đêm là khách khó tính.</li>
                </ul>
            </section>
            <button data-testid="market-open" onClick={onOpen} className="lx-hard lx-press h-12 w-full rounded-2xl bg-accent font-extrabold text-on-accent">
                Mở sạp
            </button>
        </div>
    );
}

function Summary({ night, onAgain }: { night: Night; onAgain: () => void }) {
    const score = nightScore(night);
    const spoiled = night.spoiled.map((id) => night.goods[id]);
    const beat = night.results.length > SESSIONS && night.results[SESSIONS];
    return (
        <div data-testid="game-over" className="space-y-4">
            <section className="lx-hard rounded-[22px] bg-surface p-5 text-center">
                <p className="font-mono text-[11px] uppercase tracking-wide text-muted">Đóng sạp</p>
                <p className="mt-1 text-5xl font-extrabold tabular-nums text-ink">{money(score)}</p>
                <p className="mt-2 text-sm text-ink-2">
                    {night.reputation > 0 ? (beat ? 'Qua cả khách khó tính.' : 'Trụ hết đêm.') : 'Hết Uy tín, chợ tan sớm.'} Bán {night.sold.length} món, ôn {night.answers.length} lượt.
                </p>
                <div className="mt-3 flex justify-center gap-1.5">
                    {night.results.map((ok, i) => (
                        <span key={i} className={`lx-sticker px-2 py-0.5 text-xs ${ok ? 'bg-surface text-ink' : 'bg-surface text-muted line-through'}`}>{sessionName(i)}</span>
                    ))}
                </div>
            </section>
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
