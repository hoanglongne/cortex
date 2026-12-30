'use client';

import { useEffect, useRef, useState } from 'react';
import { Shuffle } from 'lucide-react';
import { STAGE_MAIN, STAGE_SIDE } from '../ui';
import { pickOne, weekKey, type Person } from '../../lib/classroom/tools';

/** Who was called this week in this class, on this device (localStorage). */
function useCalled(classId: string) {
    const key = `teach-called-${classId}-${weekKey(new Date())}`;
    const [called, setCalled] = useState<Record<string, number>>(() => {
        try {
            return JSON.parse(localStorage.getItem(key) ?? '{}') as Record<string, number>;
        } catch {
            return {};
        }
    });
    const add = (id: string) =>
        setCalled((c) => {
            const next = { ...c, [id]: (c[id] ?? 0) + 1 };
            try {
                localStorage.setItem(key, JSON.stringify(next));
            } catch {
                // private mode: counts last for this visit
            }
            return next;
        });
    return { called, add };
}

/**
 * "Gọi tên": a short spin through the names present, landing on one; by
 * default those called less this week come up more. "Em này vắng" marks the
 * student absent for today and calls another, without counting.
 */
export default function Picker({ classId, people, onAbsent }: { classId: string; people: Person[]; onAbsent: (id: string) => void }) {
    const { called, add } = useCalled(classId);
    const [fair, setFair] = useState(true);
    const [shown, setShown] = useState<Person | null>(null);
    const [spinning, setSpinning] = useState(false);
    const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

    useEffect(() => () => {
        if (timer.current) clearTimeout(timer.current);
    }, []);

    const spin = (count = true, without?: string) => {
        const pool = without ? people.filter((p) => p.id !== without) : people;
        if (pool.length === 0 || spinning) return;
        const pick = pickOne(pool, called, Math.random, fair)!;
        setSpinning(true);
        // A few quick names, slowing down, then the pick.
        let step = 0;
        const steps = 12;
        const tick = () => {
            step++;
            if (step >= steps) {
                setShown(pick);
                setSpinning(false);
                if (count) add(pick.id);
                return;
            }
            setShown(pool[Math.floor(Math.random() * pool.length)]);
            timer.current = setTimeout(tick, 40 + step * step * 3);
        };
        tick();
    };

    return (
        <div className="flex h-full flex-col items-center justify-center gap-8 overflow-y-auto px-4 py-6 text-center">
            <div className={`flex min-h-[15rem] w-full max-w-5xl flex-col items-center justify-center rounded-[36px] border-[3px] border-[var(--outline)] px-6 py-10 shadow-[8px_8px_0_var(--outline)] md:min-h-[22rem] ${shown && !spinning ? 'bg-lime' : 'bg-surface'}`}>
                <p key={spinning ? 'spin' : (shown?.id ?? 'none')} aria-live="polite" className={`font-display leading-[1.05] text-ink ${spinning ? '' : 'pop'} ${(shown?.name.length ?? 0) > 16 ? 'text-5xl md:text-7xl' : 'text-6xl md:text-9xl'}`}>{shown?.name ?? 'Ai sẽ trả lời?'}</p>
                {!spinning && shown && <p className="mt-4 text-lg font-semibold text-ink md:text-xl">Tuần này được gọi {called[shown.id] ?? 0} lần</p>}
            </div>
            <div className="flex flex-wrap justify-center gap-3">
                <button onClick={() => spin()} disabled={people.length === 0 || spinning} className={STAGE_MAIN}>
                    <Shuffle className="h-6 w-6" /> {shown ? 'Gọi em khác' : 'Gọi tên'}
                </button>
                {shown && !spinning && (
                    <button
                        onClick={() => {
                            onAbsent(shown.id);
                            spin(false, shown.id);
                        }}
                        className={STAGE_SIDE}
                    >
                        Em này vắng, đổi
                    </button>
                )}
            </div>
            <label className="flex min-h-11 items-center gap-2.5 text-[17px] font-medium text-ink">
                <input type="checkbox" checked={fair} onChange={(e) => setFair(e.target.checked)} className="h-5 w-5 accent-[var(--color-ink)]" />
                Ưu tiên em ít được gọi tuần này
            </label>
            {people.length === 0 && <p className="text-[17px] font-semibold text-ink">Cả lớp đang bị đánh dấu vắng. Mở “Điểm danh” để sửa.</p>}
        </div>
    );
}
