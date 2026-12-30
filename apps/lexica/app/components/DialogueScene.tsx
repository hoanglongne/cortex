'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Eye, Mic, Square, Languages, Volume2 } from 'lucide-react';
import { guessOptions, guessTurns, lineMatch, speakersOf, type Turn } from '../lib/content/dialogue';
import { AudioService, NATURAL_VOICES, speakNatural } from '../lib/audio/AudioService';
import { englishVoices, listenOnce, recognitionCtor, speakWith } from '../lib/pronunciation/speech';
import { CORTEX_API_URL } from '../lib/cortexConfig';
import { alignAttempt } from '../lib/pronunciation/align';
import AlignedLine from './pron/AlignedLine';
import { Emblem } from './brand/Emblem';
import { Button, Option } from './ui';

/** Each speaker keeps one voice through the scene. */
async function sayAs(text: string, speaker: number, slow = false): Promise<void> {
    if (await speakNatural(text, { slow, voice: NATURAL_VOICES[speaker % NATURAL_VOICES.length], wait: true })) return;
    const voices = englishVoices(2);
    // With one system voice, the second speaker gets a higher pitch so the two still sound apart.
    await speakWith(text, voices[speaker % Math.max(1, voices.length)] ?? null, slow ? 0.75 : 0.9, voices.length < 2 && speaker % 2 ? 1.2 : 1);
}

const LEVEL = { clear: 'Rõ', close: 'Gần đúng', unclear: 'Chưa rõ' } as const;

/** A line of a dialogue: the first speaker on the left, the other on the right. */
export const bubbleClass = (first: boolean) => `lx-soft rounded-[20px] px-4 py-3 ${first ? 'mr-8 rounded-bl-md bg-surface' : 'ml-8 rounded-br-md bg-surface-2'}`;

/** The speaker's name as a sticker; the first speaker has the passage's colour. */
export function SpeakerName({ name, color }: { name: string; color?: string }) {
    return (
        <span className={`mb-1.5 inline-block rounded-full border-[1.5px] border-[var(--outline)] px-2.5 py-0.5 text-[13px] font-extrabold leading-tight ${color ? 'text-[var(--on-block)]' : 'bg-ink text-bg'}`} style={color ? { background: color } : undefined}>
            {name}
        </span>
    );
}

/**
 * A dialogue as a scene (lib/content/dialogue.ts). "Từng lượt": the turns
 * appear one by one, each read in its speaker's voice, with a few "what
 * will they say?" guesses on the way. "Đóng vai": the learner takes one
 * character and says their lines from the Vietnamese meaning; the app
 * plays the other one. Words stay tappable (`renderLine`).
 */
export default function DialogueScene({
    turns,
    color,
    mode,
    renderLine,
    onComplete,
    onSaid,
}: {
    turns: Turn[];
    /** The passage's block colour (lib/content/passageColor.ts). */
    color: string;
    mode: 'scene' | 'roleplay';
    renderLine: (line: string) => React.ReactNode;
    onComplete: () => void;
    /** A line the learner said clearly in role-play (to count the words in it as said). */
    onSaid: (line: string) => void;
}) {
    const speakers = useMemo(() => speakersOf(turns), [turns]);
    const toggleMeaning = (i: number) => setMeaningOpen((s) => new Set(s.has(i) ? [...s].filter((x) => x !== i) : [...s, i]));
    const voiceOf = (speaker: string) => Math.max(0, speakers.indexOf(speaker));
    const [role, setRole] = useState<string | null>(null);
    const [shown, setShown] = useState(1);
    const [autoplay, setAutoplay] = useState(true);
    const [meaningOpen, setMeaningOpen] = useState<Set<number>>(new Set());
    const [seed] = useState(() => Math.floor(Math.random() * 1000));
    const guesses = useMemo(() => (mode === 'scene' ? guessTurns(turns).filter((i) => guessOptions(turns, i, seed)) : []), [mode, turns, seed]);
    const [guessed, setGuessed] = useState<Record<number, string>>({});
    const [said, setSaid] = useState<Record<number, { heard: string; level: keyof typeof LEVEL } | 'skipped'>>({});
    const endRef = useRef<HTMLDivElement>(null);
    const canListen = typeof window !== 'undefined' && (Boolean(recognitionCtor()) || Boolean(CORTEX_API_URL));

    const ready = mode === 'scene' || role !== null;
    const last = turns[shown - 1];
    const mine = (i: number) => mode === 'roleplay' && turns[i].speaker === role;
    // The learner's own turn waits for them; the rest plays as it appears.
    const waitingForMe = ready && mine(shown - 1) && !said[shown - 1];
    const done = shown >= turns.length && !waitingForMe;
    const next = shown < turns.length ? shown : null;
    const mustGuess = next !== null && guesses.includes(next) && !guessed[next];

    useEffect(() => {
        if (!ready || !last || !autoplay || mine(shown - 1)) return;
        void sayAs(last.line, voiceOf(last.speaker));
        // eslint-disable-next-line react-hooks/exhaustive-deps -- play each turn once, when it appears
    }, [shown, ready]);

    // The next lines' voice files start loading while this one plays, so each turn begins at once
    useEffect(() => {
        AudioService.preloadText(turns.slice(shown, shown + 3).map((t) => ({ text: t.line, voice: NATURAL_VOICES[voiceOf(t.speaker) % NATURAL_VOICES.length] })));
        // eslint-disable-next-line react-hooks/exhaustive-deps -- when the scene moves on
    }, [shown]);

    useEffect(() => {
        endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
        if (done) onComplete();
        // eslint-disable-next-line react-hooks/exhaustive-deps -- once per step
    }, [shown, done, said]);

    if (!ready) {
        return (
            <div className="lx-hard overflow-hidden rounded-[24px] bg-surface">
                <div className="flex items-center gap-3 border-b-2 border-[var(--outline)] p-4 text-[var(--on-block)]" style={{ background: color }}>
                    <Emblem pose="nghe" className="h-20 w-20 shrink-0" />
                    <p className="text-[22px] font-extrabold leading-tight tracking-[-0.03em]" data-prose>Bạn muốn đóng vai ai?</p>
                </div>
                <div className="space-y-4 p-4">
                    <p className="text-[15px] leading-snug text-muted">App đọc câu của người kia. Tới lượt bạn, app chỉ hiện ý tiếng Việt: bạn nói câu tiếng Anh, rồi xem câu gốc.</p>
                    <div className="grid grid-cols-2 gap-2.5">
                        {speakers.map((s) => (
                            <Button key={s} size="lg" tone="secondary" onClick={() => setRole(s)}>
                                {s}
                            </Button>
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-3">
            <label className="flex items-center gap-2 px-1 text-sm font-medium text-ink-2">
                <input type="checkbox" checked={autoplay} onChange={(e) => setAutoplay(e.target.checked)} className="h-4 w-4 accent-current" />
                Tự đọc từng câu
            </label>
            <AnimatePresence initial={false}>
                {turns.slice(0, shown).map((t, i) => {
                    const left = voiceOf(t.speaker) === 0;
                    const hidden = mine(i) && !said[i];
                    const result = said[i];
                    return (
                        <motion.div
                            key={i}
                            initial={{ opacity: 0, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            className={bubbleClass(left)}
                        >
                            <div className="flex items-center justify-between gap-2">
                                <SpeakerName name={`${t.speaker}${mine(i) ? ' (bạn)' : ''}`} color={left ? color : undefined} />
                                {!hidden && (
                                    <span className="-m-1.5 flex">
                                        {t.meaning && (
                                            <button onClick={() => toggleMeaning(i)} className="p-1.5 text-ink" aria-label="Xem nghĩa câu này" aria-pressed={meaningOpen.has(i)}>
                                                <Languages className="h-5 w-5" />
                                            </button>
                                        )}
                                        <button onClick={() => void sayAs(t.line, voiceOf(t.speaker))} className="p-1.5 text-ink" aria-label="Nghe câu này">
                                            <Volume2 className="h-5 w-5" />
                                        </button>
                                    </span>
                                )}
                            </div>
                            {hidden ? (
                                <MyTurn
                                    meaning={t.meaning}
                                    line={t.line}
                                    canListen={canListen}
                                    onResult={(r) => {
                                        setSaid((s) => ({ ...s, [i]: r }));
                                        if (r !== 'skipped' && r.level === 'clear') onSaid(t.line);
                                    }}
                                />
                            ) : (
                                <>
                                    {/* Not a button: the words inside are buttons. The icon above does the same for keyboards and screen readers. */}
                                    <div onClick={() => toggleMeaning(i)} className="cursor-pointer text-[19px] leading-[1.65] text-ink">{renderLine(t.line)}</div>
                                    {meaningOpen.has(i) && t.meaning && <p className="mt-1.5 text-[15px] leading-snug text-muted">{t.meaning}</p>}
                                    {result && result !== 'skipped' && (
                                        <>
                                            <p className={`mt-2 text-sm font-bold ${result.level === 'clear' ? 'text-accent' : 'text-muted'}`}>
                                                {LEVEL[result.level]} · máy nghe: “{result.heard || '…'}”
                                            </p>
                                            {result.level !== 'clear' && <AlignedLine alignment={alignAttempt(t.line, [{ transcript: result.heard, confidence: 0 }])} />}
                                        </>
                                    )}
                                </>
                            )}
                        </motion.div>
                    );
                })}
            </AnimatePresence>

            {mustGuess && next !== null && <Guess turns={turns} index={next} seed={seed} onPicked={(pick) => setGuessed((g) => ({ ...g, [next]: pick }))} />}

            {next !== null && !mustGuess && !waitingForMe && (
                <Button size="lg" onClick={() => setShown((n) => n + 1)} className="w-full">
                    {guessed[next] ? 'Xem câu tiếp' : 'Tiếp'} ({shown}/{turns.length})
                </Button>
            )}
            {mode === 'scene' && <p className="text-center text-sm text-muted">Bấm vào một câu để xem nghĩa tiếng Việt.</p>}
            <div ref={endRef} />
        </div>
    );
}

function Guess({ turns, index, seed, onPicked }: { turns: Turn[]; index: number; seed: number; onPicked: (pick: string) => void }) {
    const g = guessOptions(turns, index, seed)!;
    const [pick, setPick] = useState<string | null>(null);
    return (
        <div className="lx-hard space-y-2.5 rounded-[24px] bg-surface p-4">
            <div className="-mx-4 -mt-4 mb-3 flex items-center gap-3 rounded-t-[22px] border-b-2 border-[var(--outline)] px-4 py-2 text-[var(--on-block)]" style={{ background: 'var(--topic-money)' }}>
                <Emblem pose={pick === null ? 'nghi' : pick === g.answer ? 'dung' : 'sai'} className="h-16 w-16 shrink-0" />
                <p className="text-lg font-extrabold leading-tight tracking-[-0.02em]" data-prose>Đoán xem {turns[index].speaker} sẽ nói ý nào?</p>
            </div>
            {g.options.map((o) => (
                <Option key={o} disabled={pick !== null} onClick={() => setPick(o)} state={pick === null ? 'idle' : o === g.answer ? 'right' : pick === o ? 'wrong' : 'faded'}>
                    {o}
                </Option>
            ))}
            {pick !== null && (
                <Button tone="secondary" onClick={() => onPicked(pick)} className="w-full">
                    {pick === g.answer ? 'Đúng rồi! Nghe câu đó' : 'Nghe câu thật'}
                </Button>
            )}
        </div>
    );
}

function MyTurn({ meaning, line, canListen, onResult }: { meaning: string; line: string; canListen: boolean; onResult: (r: { heard: string; level: 'clear' | 'close' | 'unclear' } | 'skipped') => void }) {
    const [listening, setListening] = useState(false);
    const stop = useRef<AbortController | null>(null);
    const [error, setError] = useState('');

    const speak = async () => {
        setError('');
        const ctrl = new AbortController();
        stop.current = ctrl;
        setListening(true);
        const attempt = await listenOnce({ target: line, sentence: true, signal: ctrl.signal });
        setListening(false);
        const heard = attempt.alternatives[0]?.transcript ?? '';
        if (!heard) {
            setError(attempt.error === 'not-allowed' ? 'Chưa có quyền dùng micro.' : 'Máy chưa nghe thấy. Nói to hơn một chút, hoặc xem câu.');
            return;
        }
        // The best of the alternatives the recognizer offers.
        const best = attempt.alternatives.map((a) => ({ heard: a.transcript, ...lineMatch(a.transcript, line) })).sort((a, b) => ['clear', 'close', 'unclear'].indexOf(a.level) - ['clear', 'close', 'unclear'].indexOf(b.level))[0];
        onResult({ heard: best.heard, level: best.level });
    };

    return (
        <div className="mt-1 space-y-2">
            <p className="text-lg font-bold leading-snug text-ink">{meaning || '…'}</p>
            <p className="text-sm text-muted">Nói câu này bằng tiếng Anh.</p>
            <div className="flex flex-wrap gap-2">
                {canListen &&
                    (listening ? (
                        <button onClick={() => stop.current?.abort()} className="lx-hard lx-press flex h-11 items-center gap-2 rounded-2xl bg-danger px-4 font-extrabold text-bg">
                            <Square className="w-4 h-4" /> Xong
                        </button>
                    ) : (
                        <Button onClick={() => void speak()}>
                            <Mic className="h-5 w-5" /> Nói
                        </Button>
                    ))}
                <Button tone="secondary" onClick={() => onResult('skipped')}>
                    <Eye className="h-5 w-5" /> Xem câu
                </Button>
            </div>
            {error && <p className="text-sm font-medium text-danger">{error}</p>}
        </div>
    );
}
