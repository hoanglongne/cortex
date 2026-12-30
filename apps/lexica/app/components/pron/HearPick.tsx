'use client';

import { Check, Volume2, X } from 'lucide-react';
import { WaveArt } from '../brand/PracticeArt';

/** Hear one word, then pick which of two it was: one big play button, two big answers. */
export default function HearPick({ options, answer, picked, played, onPlay, onPick }: {
    options: readonly string[];
    answer: string;
    picked: string | null;
    played: boolean;
    onPlay: () => void;
    onPick: (word: string) => void;
}) {
    const done = picked !== null;
    return (
        <>
            <button type="button" onClick={onPlay} className={`lx-hard lx-press mt-4 flex h-[72px] w-full items-center gap-4 rounded-[22px] px-5 text-lg font-extrabold ${played ? 'bg-white text-[var(--on-block)]' : 'bg-accent text-on-accent'}`}>
                <Volume2 className="h-7 w-7 shrink-0" />
                {played ? 'Nghe lại' : 'Nghe'}
                <span className="ml-auto"><WaveArt /></span>
            </button>
            <div className="mt-3 grid grid-cols-2 gap-3">
                {options.map((o) => {
                    const right = done && o === answer;
                    const wrong = done && o === picked && !right;
                    const look = right ? 'bg-accent text-on-accent' : wrong ? 'bg-[var(--topic-love)] text-[var(--on-block)]' : 'bg-surface text-ink';
                    return (
                        <button key={o} type="button" disabled={!played || done} onClick={() => onPick(o)} className={`lx-hard lx-press flex min-h-[76px] items-center justify-center gap-1.5 rounded-[22px] px-2 text-2xl font-extrabold lowercase tracking-[-0.03em] ${look} ${played ? '' : 'opacity-45'}`}>
                            {right && <Check className="h-5 w-5 shrink-0" strokeWidth={3} />}
                            {wrong && <X className="h-5 w-5 shrink-0" strokeWidth={3} />}
                            {o}
                        </button>
                    );
                })}
            </div>
        </>
    );
}
