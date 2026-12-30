'use client';

import { Pause, Play, Turtle } from 'lucide-react';
import type { CustomerId, FriendId } from '../../data/listenScenes';
import { highlight } from '../../lib/games/scenes';
import { clipInfo, type Clip } from './useClip';

const INK = '#16150F';

interface Look { hair: 'long' | 'short' | 'cap' | 'bun'; hairColor: string; skin: string; shirt: string }
/** Who comes to the night market (MarketGame.tsx): the five regulars and the hard customers. */
export type MarketFace = 'tu' | 'kevin' | 'na' | 'ba' | 'linh' | 'dealer' | 'reporter' | 'boss' | 'caller' | 'picky' | 'stranger';
export type Who = FriendId | CustomerId | MarketFace;
const LOOK: Record<Who, Look> = {
    tu: { hair: 'bun', hairColor: '#8A8578', skin: '#EDB68B', shirt: '#FF8A4C' },
    kevin: { hair: 'short', hairColor: '#D9862B', skin: '#F6C9A4', shirt: '#3FD0C9' },
    na: { hair: 'long', hairColor: '#2B2118', skin: '#FBD9BD', shirt: '#FF7BA0' },
    ba: { hair: 'cap', hairColor: '#5B8DEF', skin: '#B9794F', shirt: '#7BD389' },
    linh: { hair: 'long', hairColor: '#7A3E1D', skin: '#F6C9A4', shirt: '#5B8DEF' },
    dealer: { hair: 'cap', hairColor: '#2B2118', skin: '#EDB68B', shirt: '#FF6B57' },
    reporter: { hair: 'bun', hairColor: '#2B2118', skin: '#F6C9A4', shirt: '#F2C230' },
    boss: { hair: 'short', hairColor: '#8A8578', skin: '#FBD9BD', shirt: '#2B2118' },
    caller: { hair: 'long', hairColor: '#D9862B', skin: '#8D5A3B', shirt: '#7BD389' },
    picky: { hair: 'bun', hairColor: '#A98BFF', skin: '#FBD9BD', shirt: '#2B2118' },
    stranger: { hair: 'cap', hairColor: '#8A8578', skin: '#F6C9A4', shirt: '#2B2118' },
    mia: { hair: 'long', hairColor: '#7A3E1D', skin: '#F6C9A4', shirt: '#F2C230' },
    leo: { hair: 'short', hairColor: '#2B2118', skin: '#B9794F', shirt: '#5B8DEF' },
    emma: { hair: 'bun', hairColor: '#D9862B', skin: '#FBD9BD', shirt: '#A98BFF' },
    jake: { hair: 'cap', hairColor: '#C6F432', skin: '#EDB68B', shirt: '#FF7BA0' },
    c1: { hair: 'long', hairColor: '#2B2118', skin: '#EDB68B', shirt: '#A98BFF' },
    c2: { hair: 'short', hairColor: '#8A8578', skin: '#F6C9A4', shirt: '#5B8DEF' },
    c3: { hair: 'cap', hairColor: '#FF7BA0', skin: '#B9794F', shirt: '#7BD389' },
    c4: { hair: 'bun', hairColor: '#7A3E1D', skin: '#8D5A3B', shirt: '#F2C230' },
};
export type Mood = 'wait' | 'happy' | 'sad';
const MOUTH: Record<Mood, string> = { wait: 'M46 64H58', happy: 'M43 62Q52 71 61 62', sad: 'M44 67Q52 59 60 67' };
const FRINGE = 'M28 48Q30 22 52 22Q74 22 76 48Q62 44 54 32Q46 44 28 48z';

/** A friend or a customer, drawn like Emblem: thick ink lines, flat colours. */
export function Person({ who, mood = 'wait', className }: { who: Who; mood?: Mood; className?: string }) {
    const { hair, hairColor, skin, shirt } = LOOK[who];
    const line = { stroke: INK, strokeWidth: 3.5, strokeLinejoin: 'round' as const };
    return (
        <svg viewBox="0 0 104 112" aria-hidden className={className} data-mood={mood}>
            <path d="M8 112Q10 84 38 82H66Q94 84 96 112z" fill={shirt} {...line} />
            <path d="M43 70h18v16q-9 8-18 0z" fill={skin} {...line} />
            {hair === 'long' && <path d="M26 52Q22 16 52 16Q82 16 78 52L82 84H70L70 46Q56 42 48 34Q42 44 34 46L34 84H22z" fill={hairColor} {...line} />}
            {hair === 'bun' && <circle cx="52" cy="14" r="11" fill={hairColor} {...line} />}
            <ellipse cx="52" cy="50" rx="23" ry="26" fill={skin} {...line} />
            {(hair === 'long' || hair === 'bun') && <path d={FRINGE} fill={hairColor} {...line} />}
            {hair === 'short' && <path d="M30 46Q26 17 54 17Q80 18 75 46Q68 33 54 34Q38 35 30 46z" fill={hairColor} {...line} />}
            {hair === 'cap' && <path d="M29 40Q30 15 52 15Q75 15 76 40L92 43Q92 48 84 47L29 44z" fill={hairColor} {...line} />}
            <circle cx="43" cy="52" r="3.4" fill={INK} />
            <circle cx="61" cy="52" r="3.4" fill={INK} />
            <path d={MOUTH[mood]} fill="none" stroke={INK} strokeWidth="3.6" strokeLinecap="round" />
        </svg>
    );
}

/** Play button, waveform and length of one clip, with a slow replay once it was heard. */
export function ClipBar({ id, clip, dark = false }: { id: string; clip: Clip; dark?: boolean }) {
    const { wave, seconds } = clipInfo(id);
    const on = clip.current === id;
    const going = on && clip.playing;
    const share = on ? clip.at : 0;
    return (
        <div className="flex items-center gap-2.5">
            <button
                data-testid={`clip-${id}`}
                onClick={() => clip.toggle(id)}
                aria-label={going ? 'Dừng' : 'Nghe'}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-[var(--on-block)] bg-accent text-[var(--on-block)]"
            >
                {going ? <Pause className="h-5 w-5" fill="currentColor" /> : <Play className="ml-0.5 h-5 w-5" fill="currentColor" />}
            </button>
            <span aria-hidden className="flex h-9 min-w-0 flex-1 items-center gap-[2px]">
                {wave.map((h, i) => (
                    <i
                        key={i}
                        className="min-w-0 flex-1 rounded-full"
                        style={{ height: `${Math.max(9, h)}%`, background: i / wave.length < share ? (dark ? 'var(--color-accent)' : INK) : dark ? '#5C5A50' : '#C9C5B8' }}
                    />
                ))}
            </span>
            {clip.heard.has(id) ? (
                <button onClick={() => clip.toggle(id, true)} aria-label="Nghe chậm" className="flex h-11 w-9 shrink-0 items-center justify-center">
                    <Turtle className="h-5 w-5" />
                </button>
            ) : (
                <span className="w-9 shrink-0 text-center text-[13px] tabular-nums">0:{String(Math.round(seconds)).padStart(2, '0')}</span>
            )}
        </div>
    );
}

/** What was said, with the pieces that mattered marked, and what it means. */
export function Said({ text, marks = [], note }: { text: string; marks?: readonly string[]; note?: string }) {
    return (
        <div className="text-[15px] leading-snug">
            <p lang="en" data-prose className="font-medium">
                {highlight(text, marks).map((p, i) => (p.on ? <mark key={i} className="rounded bg-accent px-0.5 text-[var(--on-block)]">{p.text}</mark> : <span key={i}>{p.text}</span>))}
            </p>
            {note && <p data-prose className="mt-1 text-sm text-[#4d4a40]">{note}</p>}
        </div>
    );
}

/** The coloured block a scene is played on. */
export function Stage({ color, className = '', children }: { color: string; className?: string; children: React.ReactNode }) {
    return (
        <section data-testid="stage" className={`relative flex min-h-[560px] flex-col gap-3 overflow-x-clip rounded-[28px] border-2 border-[var(--outline)] p-4 text-[var(--on-block)] shadow-[4px_4px_0_var(--outline)] ${className}`} style={{ background: color }}>
            {children}
        </section>
    );
}

export const NoSound = ({ clip }: { clip: Clip }) =>
    clip.failed ? (
        <p role="alert" className="rounded-xl border-2 border-[var(--on-block)] bg-white px-3 py-2 text-sm font-medium">
            Máy chưa phát được giọng đọc. Kiểm tra mạng rồi bấm nghe lại, hoặc cứ đoán để đi tiếp.
        </p>
    ) : null;

export const NEXT = 'lx-hard lx-press min-h-[52px] w-full rounded-2xl bg-accent px-4 text-[17px] font-extrabold text-[var(--on-block)] disabled:opacity-45';
export const OPTION = 'lx-hard lx-press min-h-12 rounded-2xl bg-white px-3.5 py-2 font-bold disabled:opacity-45';
