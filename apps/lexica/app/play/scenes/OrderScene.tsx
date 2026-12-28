'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Minus, Plus } from 'lucide-react';
import { CUSTOMER_SAYS, customerClip, EXTRAS, MENU, orderClip, type Extra, type MenuItem, type Order } from '../../data/listenScenes';
import { checkOrder, type SceneResult } from '../../lib/games/scenes';
import { TOPIC_BLOCK } from '../../lib/brand';
import { ClipBar, NEXT, NoSound, Person, Said, Stage, type Mood } from './parts';
import { useClip } from './useClip';

const PAPER = '#FFFDF6';
const MAX = 5;

/** The learner takes orders at a café: what customers say, changes of mind included, goes on the slip. */
export default function OrderScene({ orders, onFinish }: { orders: Order[]; onFinish: (r: SceneResult) => void }) {
    const clip = useClip();
    const [i, setI] = useState(0);
    const [counts, setCounts] = useState<Partial<Record<MenuItem, number>>>({});
    const [extras, setExtras] = useState<ReadonlySet<Extra>>(new Set());
    const [wrong, setWrong] = useState<{ items: MenuItem[]; extras: Extra[] } | null>(null);
    const [missed, setMissed] = useState(0);
    const [right, setRight] = useState(false);
    const [first, setFirst] = useState(0);
    const o = orders[i];
    const mood: Mood = right ? 'happy' : wrong ? 'sad' : 'wait';
    const empty = !Object.values(counts).some(Boolean);

    const change = (item: MenuItem, by: number) => {
        setCounts((c) => ({ ...c, [item]: Math.max(0, Math.min(MAX, (c[item] ?? 0) + by)) }));
        setWrong((w) => w && { ...w, items: w.items.filter((x) => x !== item) });
    };
    const flip = (e: Extra) => {
        setExtras((s) => {
            const n = new Set(s);
            if (!n.delete(e)) n.add(e);
            return n;
        });
        setWrong((w) => w && { ...w, extras: w.extras.filter((x) => x !== e) });
    };

    const serve = () => {
        const bad = checkOrder(o, counts, extras);
        if (bad.items.length + bad.extras.length > 0) {
            setWrong(bad);
            setMissed((m) => m + 1);
            clip.play(customerClip(o.who, false));
            return;
        }
        setWrong(null);
        setRight(true);
        if (missed === 0) setFirst((f) => f + 1);
        clip.play(customerClip(o.who, true));
    };

    const next = () => {
        if (i + 1 >= orders.length) {
            clip.stop();
            onFinish({ first, total: orders.length, answers: [], phrases: orders.map((x) => x.phrase) });
            return;
        }
        setI(i + 1);
        setCounts({});
        setExtras(new Set());
        setWrong(null);
        setMissed(0);
        setRight(false);
        clip.play(orderClip(orders[i + 1].id));
    };

    return (
        <Stage color={TOPIC_BLOCK.food}>
            <div className="flex items-baseline justify-between gap-2">
                <p className="text-lg font-extrabold leading-tight">Bạn đứng quầy hôm nay</p>
                <p className="whitespace-nowrap text-sm font-bold">Khách {i + 1}/{orders.length}</p>
            </div>
            <div className="flex items-end gap-2">
                <motion.span key={`${o.id}-${mood}`} initial={{ y: 6 }} animate={{ y: 0 }} className="block w-[88px] shrink-0">
                    <Person who={o.who} mood={mood} className="w-full" />
                </motion.span>
                <div className="lx-hard min-w-0 flex-1 space-y-2 rounded-[18px] bg-white p-2.5" aria-live="polite">
                    <ClipBar id={orderClip(o.id)} clip={clip} />
                    {right ? (
                        <Said text={o.say} marks={o.marks} note={`${o.phrase.text}: ${o.phrase.vi}`} />
                    ) : missed > 0 ? (
                        <Said text={CUSTOMER_SAYS[o.who].no} note="Chỗ tô đỏ chưa đúng. Nghe lại nhé." />
                    ) : null}
                </div>
            </div>
            <motion.div key={missed} animate={missed > 0 ? { x: [0, -7, 7, 0] } : undefined} transition={{ duration: 0.3 }} className="relative mx-1 mb-3">
                <div className="border-2 border-b-0 border-[var(--on-block)] px-3.5 pb-4 pt-3" style={{ background: PAPER }}>
                    <p className="flex justify-between text-[17px] font-extrabold"><span>Phiếu order</span><span>Số {i + 1}</span></p>
                    {o.menu.map((item) => {
                        const bad = wrong?.items.includes(item);
                        return (
                            <div key={item} data-testid={`row-${item}`} data-wrong={bad || undefined} className={`flex min-h-[50px] items-center gap-2 border-t-2 border-dashed border-[#cfcab9] font-semibold ${bad ? '-mx-2 bg-[#FFE1DC] px-2' : ''}`}>
                                <span className="min-w-0 flex-1">{MENU[item]}</span>
                                <button onClick={() => change(item, -1)} disabled={right} aria-label={`Bớt ${MENU[item]}`} className="flex h-10 w-11 items-center justify-center rounded-xl border-2 border-[var(--on-block)] bg-white"><Minus className="h-4 w-4" strokeWidth={3} /></button>
                                <output className="w-6 text-center text-lg font-extrabold tabular-nums">{counts[item] ?? 0}</output>
                                <button onClick={() => change(item, 1)} disabled={right} aria-label={`Thêm ${MENU[item]}`} className="flex h-10 w-11 items-center justify-center rounded-xl border-2 border-[var(--on-block)] bg-white"><Plus className="h-4 w-4" strokeWidth={3} /></button>
                            </div>
                        );
                    })}
                    <div className="flex flex-wrap gap-1.5 border-t-2 border-dashed border-[#cfcab9] pt-2.5">
                        {o.extras.map((e) => {
                            const bad = wrong?.extras.includes(e);
                            return (
                                <button key={e} onClick={() => flip(e)} disabled={right} aria-pressed={extras.has(e)} data-wrong={bad || undefined} className={`min-h-11 whitespace-nowrap rounded-full border-2 px-2.5 text-sm font-bold ${extras.has(e) ? 'bg-[var(--on-block)] text-white' : 'bg-white'} ${bad ? 'border-[#C83524] shadow-[0_0_0_3px_#FFB8AD]' : 'border-[var(--on-block)]'}`}>
                                    {EXTRAS[e]}
                                </button>
                            );
                        })}
                    </div>
                </div>
                {/* The torn edge of the slip */}
                <svg aria-hidden className="block h-2.5 w-full" preserveAspectRatio="none" viewBox="0 0 200 10">
                    <path d={`M0 0${Array.from({ length: 20 }, (_, k) => `L${k * 10 + 5} 9L${(k + 1) * 10} 0`).join('')}`} fill={PAPER} stroke="#16150F" strokeWidth="2" vectorEffect="non-scaling-stroke" />
                </svg>
            </motion.div>
            <NoSound clip={clip} />
            {right ? (
                <button data-testid="scene-next" onClick={next} className={`${NEXT} mt-auto`}>{i + 1 < orders.length ? 'Khách tiếp theo' : 'Xong ca'}</button>
            ) : (
                <button data-testid="serve" onClick={serve} disabled={empty || !clip.heard.has(orderClip(o.id))} className={`${NEXT} mt-auto`}>
                    {!clip.heard.has(orderClip(o.id)) ? 'Nghe khách gọi món đã' : missed > 0 ? 'Đưa lại món' : 'Đưa món cho khách'}
                </button>
            )}
        </Stage>
    );
}
