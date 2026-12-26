'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { airClip, type AirTrip } from '../../data/listenScenes';
import type { SceneResult } from '../../lib/games/scenes';
import { TOPIC_BLOCK } from '../../lib/brand';
import { SPRING } from '../../lib/motion';
import { useSoundEffects } from '../../hooks/useSoundEffects';
import { ClipBar, NEXT, NoSound, OPTION, Said, Stage } from './parts';
import { useClip } from './useClip';

type Pick = 0 | 1 | 2 | 'other';

function Field({ label, value, old }: { label: string; value: string; old?: string }) {
    return (
        <div className="px-3.5 py-2.5">
            <p className="text-[13px] font-medium">{label}</p>
            <p className="flex items-baseline gap-1.5 font-extrabold tracking-[-0.04em]">
                {old && <s className="text-lg opacity-50">{old}</s>}
                <motion.b key={value} initial={old ? { scale: 1.3 } : false} animate={{ scale: 1 }} transition={SPRING.pop} className={`text-[34px] leading-tight ${old ? 'rounded-lg bg-accent px-2' : ''}`}>
                    {value}
                </motion.b>
            </p>
        </div>
    );
}

/** Announcements at the airport: fix the boarding pass, act, or notice that the call is for someone else. */
export default function AirportScene({ trip, onFinish }: { trip: AirTrip; onFinish: (r: SceneResult) => void }) {
    const clip = useClip();
    const { quizCorrect, quizWrong } = useSoundEffects();
    const [i, setI] = useState(0);
    const [tried, setTried] = useState<Pick[]>([]);
    const [done, setDone] = useState(false);
    const [first, setFirst] = useState<boolean[]>([]);
    const call = trip.calls[i];
    const id = airClip(trip.id, i);
    const heard = clip.heard.has(id);
    const last = i + 1 >= trip.calls.length;

    // The pass as the calls so far have changed it; the newest change shows the old value struck out.
    const at = (upTo: number, key: 'gate' | 'time') => trip.calls.slice(0, upTo).reduce((v, c) => c.set?.[key] ?? v, trip[key]);
    const field = (key: 'gate' | 'time') => ({ value: at(done ? i + 1 : i, key), old: done && call.set?.[key] ? at(i, key) : undefined });

    const choose = (p: Pick) => {
        if (p !== call.answer) {
            quizWrong();
            setTried((t) => [...t, p]);
            return;
        }
        clip.stop();
        quizCorrect();
        setFirst((f) => [...f, tried.length === 0]);
        setDone(true);
    };
    const next = () => {
        if (last) {
            clip.stop();
            const phrases = trip.calls.flatMap((c) => (c.phrase ? [c.phrase] : []));
            const answers = trip.calls.flatMap((c, k) => (c.phrase?.card ? [{ cardId: c.phrase.card, correct: first[k] }] : []));
            onFinish({ first: first.filter(Boolean).length, total: trip.calls.length, answers, phrases });
            return;
        }
        setI(i + 1);
        setTried([]);
        setDone(false);
        clip.play(airClip(trip.id, i + 1));
    };

    return (
        <Stage color={TOPIC_BLOCK.life}>
            <div className="flex items-baseline justify-between gap-2">
                <p className="text-lg font-extrabold leading-tight">Loa gọi có phải bạn?</p>
                <p className="whitespace-nowrap text-sm font-bold">Lần {i + 1}/{trip.calls.length}</p>
            </div>
            <div className="rounded-[18px] bg-[var(--on-block)] p-3 text-white">
                <ClipBar id={id} clip={clip} dark />
            </div>
            <div aria-live="polite">
                {done ? (
                    <div className="lx-hard rounded-2xl bg-white p-2.5"><Said text={call.say} marks={call.marks} note={call.why} /></div>
                ) : (
                    <p className="text-center text-sm font-bold">{!heard ? 'Nghe loa rồi mới chọn được nhé' : tried.length > 0 ? 'Chưa đúng. Nghe lại loa lần nữa nhé.' : 'Bạn làm gì với chiếc vé này?'}</p>
                )}
            </div>
            <div className="lx-hard relative rounded-[20px] bg-white" data-testid="boarding-pass">
                <p className="flex justify-between gap-2 rounded-t-[17px] bg-[var(--on-block)] px-3.5 py-2 font-extrabold text-white"><span>Thẻ lên máy bay</span><span className="whitespace-nowrap">Chuyến {trip.flight}</span></p>
                <div className="flex items-center justify-between gap-2 px-3.5 py-3 leading-tight">
                    <p className="whitespace-nowrap text-2xl font-extrabold tracking-[-0.04em]">{trip.from}</p>
                    <svg viewBox="0 0 48 32" aria-hidden className="w-10 shrink-0"><path d="M3 17l5-1 5 4 11-3L13 4l5-1 15 12 9-2q4 0 4 3t-4 4L14 27q-4 1-6-2z" fill="var(--color-accent)" stroke="#16150F" strokeWidth="2.5" strokeLinejoin="round" /></svg>
                    <p className="whitespace-nowrap text-2xl font-extrabold tracking-[-0.04em]">{trip.to}</p>
                </div>
                <div className="grid grid-cols-[auto_1fr_auto] divide-x-2 divide-dashed divide-[var(--on-block)] border-t-2 border-dashed border-[var(--on-block)]">
                    <Field label="Cổng" {...field('gate')} />
                    <Field label="Giờ lên" {...field('time')} />
                    <div className="px-3.5 py-2.5"><p className="text-[13px] font-medium">Ghế</p><p className="text-xl font-extrabold leading-[2.1]">{trip.seat}</p></div>
                </div>
                {last && done && (
                    <motion.p initial={{ scale: 2, opacity: 0, rotate: -10 }} animate={{ scale: 1, opacity: 1, rotate: -10 }} transition={SPRING.pop} className="absolute -bottom-5 right-3 rounded-[10px] border-4 border-[#C83524] bg-white px-3 py-0.5 text-xl font-extrabold text-[#C83524]">
                        ĐÃ LÊN
                    </motion.p>
                )}
            </div>
            <NoSound clip={clip} />
            <div className="mt-auto pt-3">
                {done ? (
                    <button data-testid="scene-next" onClick={next} className={NEXT}>{last ? 'Vào chỗ ngồi' : 'Nghe loa tiếp'}</button>
                ) : (
                    <div className="grid grid-cols-2 gap-2">
                        {([0, 1, 2, 'other'] as Pick[]).map((p) => (
                            <button key={p} data-testid="scene-option" onClick={() => choose(p)} disabled={!heard || tried.includes(p)} className={`${OPTION} text-[15px] leading-tight`}>
                                {p === 'other' ? 'Không phải chuyến của tôi' : call.options[p]}
                            </button>
                        ))}
                    </div>
                )}
            </div>
        </Stage>
    );
}
