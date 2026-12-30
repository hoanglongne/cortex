'use client';

import { useState } from 'react';
import { Users } from 'lucide-react';
import { STAGE_MAIN, stageChip } from '../ui';
import { makeGroups, type GroupMode, type Person } from '../../lib/classroom/tools';

const MODES: { id: GroupMode; label: string; hint: string }[] = [
    { id: 'mixed', label: 'Đồng đều', hint: 'Mỗi nhóm có em mạnh và em đang cố gắng' },
    { id: 'random', label: 'Ngẫu nhiên', hint: 'Bốc thăm' },
    { id: 'similar', label: 'Cùng trình độ', hint: 'Em cùng sức ngồi với nhau' },
];

/** Group headers, told apart from the back of the room. */
const WALL = ['bg-lime', 'bg-pink', 'bg-sky', 'bg-gold', 'bg-violet', 'bg-orange'];

/**
 * "Chia nhóm": groups of 2–6 from those present, three ways. The level
 * behind "Đồng đều" is the verified vocabulary score, else words
 * remembered; never shown on the projector.
 */
export default function Groups({ people }: { people: Person[] }) {
    const [size, setSize] = useState(4);
    const [mode, setMode] = useState<GroupMode>('mixed');
    const [groups, setGroups] = useState<Person[][] | null>(null);
    const make = () => setGroups(makeGroups(people, size, mode, Math.random));

    return (
        <div className="flex h-full flex-col gap-6 overflow-y-auto px-4 py-6 sm:px-8">
            <div className="stage-card mx-auto flex w-full max-w-6xl flex-wrap items-end gap-x-8 gap-y-4 rounded-[24px] border-2 border-[var(--outline)] bg-surface p-4 sm:p-5">
                <div>
                    <p className="mb-1.5 text-[15px] font-semibold text-ink">Mỗi nhóm</p>
                    <div className="flex gap-1.5">
                        {[2, 3, 4, 5, 6].map((n) => (
                            <button key={n} onClick={() => setSize(n)} aria-pressed={size === n} className={stageChip(size === n)}>
                                {n}
                            </button>
                        ))}
                    </div>
                </div>
                <div>
                    <p className="mb-1.5 text-[15px] font-semibold text-ink">Cách chia</p>
                    <div className="flex flex-wrap gap-1.5">
                        {MODES.map((m) => (
                            <button key={m.id} onClick={() => setMode(m.id)} aria-pressed={mode === m.id} title={m.hint} className={stageChip(mode === m.id)}>
                                {m.label}
                            </button>
                        ))}
                    </div>
                </div>
                <button onClick={make} disabled={people.length < 2} className={`${STAGE_MAIN} w-full sm:ml-auto sm:w-auto`}>
                    <Users className="h-5 w-5" /> {groups ? 'Chia lại' : 'Chia nhóm'}
                </button>
            </div>
            {groups && (
                <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {groups.map((g, i) => (
                        <section key={`${i}-${g.map((p) => p.id).join()}`} className="pop overflow-hidden rounded-[24px] border-[3px] border-[var(--outline)] bg-surface shadow-[5px_5px_0_var(--outline)]" style={{ animationDelay: `${i * 70}ms` }}>
                            <p className={`border-b-[3px] border-[var(--outline)] px-5 py-2 font-display text-2xl text-on-block ${WALL[i % WALL.length]}`}>Nhóm {i + 1}</p>
                            <ul className="space-y-1.5 px-5 py-4">
                                {g.map((p) => (
                                    <li key={p.id} className="text-2xl font-semibold leading-tight text-ink xl:text-3xl">
                                        {p.name}
                                    </li>
                                ))}
                            </ul>
                        </section>
                    ))}
                </div>
            )}
            {!groups && (
                <div className="m-auto max-w-xl text-center text-ink">
                    <p className="font-display text-5xl leading-none md:text-7xl">{people.length} em có mặt</p>
                    <p className="mt-4 text-xl font-medium">{MODES.find((m) => m.id === mode)!.hint}</p>
                </div>
            )}
        </div>
    );
}
