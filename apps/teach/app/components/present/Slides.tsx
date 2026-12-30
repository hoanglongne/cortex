'use client';

import { useCallback, useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Eye, EyeOff, Turtle, Volume2 } from 'lucide-react';
import type { IndexCard } from '../../modules/lexica/words';
import { hush, say } from '../../lib/voice';
import { STAGE_MAIN, STAGE_SIDE } from '../ui';

/** Lexica's card sentence with the English word in capitals: the word, and the sentence split around it. */
function splitScenario(scenario: string | undefined): { before: string; word: string; after: string } | null {
    if (!scenario) return null;
    const m = /\b[A-Z][A-Z'-]{2,}(?:\s+[A-Z][A-Z'-]+)*\b/.exec(scenario);
    if (!m) return null;
    return { before: scenario.slice(0, m.index), word: m[0], after: scenario.slice(m.index + m[0].length) };
}

/**
 * The lesson's words on the projector, one at a time: the word, its sound,
 * the meaning hidden until the class has guessed, the card's sentence and
 * phrases, and how many in the class already remember it.
 * Keys: ← → move, Space shows the meaning, S says it (Shift+S slowly),
 * G switches "Đoán từ" (the sentence with the word blanked).
 */
export default function Slides({ cards, remembered, students }: { cards: IndexCard[]; remembered: (cardId: string) => number; students: number }) {
    const [at, setAt] = useState(0);
    const [shown, setShown] = useState(false);
    const [guess, setGuess] = useState(false);
    const card = cards[Math.min(at, cards.length - 1)];

    const go = useCallback(
        (d: number) => {
            hush();
            setAt((i) => Math.max(0, Math.min(cards.length - 1, i + d)));
            setShown(false);
        },
        [cards.length],
    );

    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
            if (e.key === 'ArrowRight' || e.key === 'PageDown') go(1);
            else if (e.key === 'ArrowLeft' || e.key === 'PageUp') go(-1);
            else if (e.key === ' ') {
                e.preventDefault();
                setShown((s) => !s);
            } else if (e.key.toLowerCase() === 's' && card) void say(card.word, e.shiftKey);
            else if (e.key.toLowerCase() === 'g') {
                setGuess((g) => !g);
                setShown(false);
            } else return;
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [go, card]);

    useEffect(() => () => hush(), []);

    if (!card) return <p className="text-center text-muted">Bài này chưa có từ nào trong danh sách của Lexica.</p>;
    const sentence = splitScenario(card.scenario);
    const word = card.word.toLowerCase();
    const known = remembered(card.id);
    // In "Đoán từ" the word itself is the answer to reveal.
    const hideWord = guess && !shown;

    return (
        <div className="flex h-full flex-col">
            <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-4 py-5 sm:px-8 sm:py-7">
                <div key={card.id} className="stage-card pop m-auto flex w-full max-w-6xl flex-col items-center gap-6 rounded-[32px] border-[3px] border-[var(--outline)] bg-surface px-5 py-8 text-center shadow-[8px_8px_0_var(--outline)] sm:px-10 sm:py-12">
                    <div className="flex min-h-[7rem] flex-col items-center justify-center">
                        {hideWord ? (
                            <p className="font-mono text-4xl tracking-[0.3em] text-subtle md:text-7xl">{'_'.repeat(Math.min(12, word.length))}</p>
                        ) : (
                            <p className={`font-display leading-none text-ink ${word.length > 14 ? 'text-5xl md:text-7xl xl:text-8xl' : 'text-6xl md:text-8xl xl:text-9xl'}`}>{word}</p>
                        )}
                        {card.ipa && !hideWord && <p className="mt-4 font-mono text-xl text-muted md:text-3xl">/{card.ipa.replace(/^\/|\/$/g, '')}/</p>}
                    </div>

                    <div className="flex flex-wrap justify-center gap-3">
                        <button onClick={() => void say(card.word)} className={STAGE_SIDE} aria-label="Nghe">
                            <Volume2 className="h-6 w-6" /> Nghe
                        </button>
                        <button onClick={() => void say(card.word, true)} className={STAGE_SIDE} aria-label="Nghe chậm">
                            <Turtle className="h-6 w-6" /> Chậm
                        </button>
                        <button onClick={() => setShown((s) => !s)} className={STAGE_MAIN}>
                            {shown ? <EyeOff className="h-6 w-6" /> : <Eye className="h-6 w-6" />} {shown ? 'Ẩn' : guess ? 'Mở đáp án' : 'Hiện nghĩa'}
                        </button>
                    </div>

                    {shown || hideWord ? (
                        <p className="pop max-w-4xl rounded-[18px] bg-lime px-5 py-2 text-3xl font-bold leading-snug text-on-block md:text-5xl">{card.meaning}</p>
                    ) : (
                        <p className="text-xl font-medium text-muted md:text-2xl">Từ này nghĩa là gì?</p>
                    )}

                    {sentence && (
                        <p className="max-w-4xl text-xl leading-relaxed text-ink-2 md:text-3xl md:leading-relaxed">
                            {sentence.before}
                            <span className={`rounded px-1 font-bold ${hideWord ? 'bg-surface-2 text-transparent' : 'text-ink'}`}>{hideWord ? '____' : sentence.word.toLowerCase()}</span>
                            {sentence.after}
                        </p>
                    )}
                    {card.collocations && card.collocations.length > 0 && !hideWord && (
                        <div className="flex flex-wrap justify-center gap-2">
                            {card.collocations.map((c) => (
                                <button key={c} onClick={() => void say(c)} className="min-h-11 rounded-full border-2 border-[var(--outline)] bg-surface px-4 py-1.5 text-lg font-medium text-ink">
                                    {c}
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            <div className="flex items-center justify-between gap-4 border-t-2 border-[var(--outline)] bg-surface px-3 py-2 text-[15px] text-ink">
                <button onClick={() => go(-1)} disabled={at === 0} className="flex h-11 items-center gap-1 rounded-xl px-3 font-semibold hover:bg-surface-2 disabled:opacity-30">
                    <ChevronLeft className="h-5 w-5" /> Trước
                </button>
                <div className="flex flex-col items-center gap-0.5">
                    <span className="font-bold tabular text-ink">
                        Từ {at + 1}/{cards.length}
                    </span>
                    {students > 0 && (
                        <span>
                            {known}/{students} em đã nhớ từ này
                        </span>
                    )}
                </div>
                <div className="flex items-center gap-2">
                    <button onClick={() => { setGuess((g) => !g); setShown(false); }} aria-pressed={guess} className={`h-11 whitespace-nowrap rounded-xl px-3 font-semibold ${guess ? 'bg-ink text-white' : 'hover:bg-surface-2'}`}>
                        Đoán từ
                    </button>
                    <button onClick={() => go(1)} disabled={at === cards.length - 1} className="flex h-11 items-center gap-1 rounded-xl px-3 font-semibold hover:bg-surface-2 disabled:opacity-30">
                        Tiếp <ChevronRight className="h-5 w-5" />
                    </button>
                </div>
            </div>
        </div>
    );
}
