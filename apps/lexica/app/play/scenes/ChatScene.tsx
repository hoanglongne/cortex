'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { byeClip, chatClip, FRIEND_NAME, type ChatScene as Scene } from '../../data/listenScenes';
import type { SceneResult } from '../../lib/games/scenes';
import { shuffle } from '../../lib/games/rounds';
import { TOPIC_BLOCK } from '../../lib/brand';
import { SPRING } from '../../lib/motion';
import { useSoundEffects } from '../../hooks/useSoundEffects';
import { ClipBar, NEXT, NoSound, OPTION, Person, Said, Stage } from './parts';
import { useClip } from './useClip';

type Bubble =
    | { from: 'me'; text: string; wrong?: boolean }
    /** `turn` when it is one of the messages to answer: its words show once it is answered. */
    | { from: 'friend'; clip: string; text: string; turn?: number };

/** Bubbles kept on screen, so the newest message and the answers fit a phone. */
const SHOWN = 4;

/** A friend sends voice messages; picking a reply that misses the point gets a puzzled answer. */
export default function ChatScene({ scene, onFinish }: { scene: Scene; onFinish: (r: SceneResult) => void }) {
    const clip = useClip();
    const { quizCorrect } = useSoundEffects();
    const name = FRIEND_NAME[scene.who];
    const [turn, setTurn] = useState(0);
    const [log, setLog] = useState<Bubble[]>([
        { from: 'me', text: scene.mine },
        { from: 'friend', clip: chatClip(scene.id, 0), text: scene.turns[0].say, turn: 0 },
    ]);
    const [tried, setTried] = useState<string[]>([]);
    const [answered, setAnswered] = useState(false);
    /** Turns understood on the first try. */
    const [first, setFirst] = useState<boolean[]>([]);
    const [bye, setBye] = useState(false);
    const orders = useMemo(() => scene.turns.map((t) => shuffle([t.ok, ...t.no.map(([reply]) => reply)], Math.random)), [scene]);

    // A long exchange grows past a phone screen: keep the replies and the button in view.
    const bottom = useRef<HTMLDivElement>(null);
    useEffect(() => {
        if (log.length > 2) bottom.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }, [log.length, answered]);

    const q = scene.turns[turn];
    const add = (...b: Bubble[]) => setLog((l) => [...l, ...b]);

    const reply = (text: string) => {
        const wrong = q.no.findIndex(([r]) => r === text);
        if (wrong >= 0) {
            const id = chatClip(scene.id, turn, wrong);
            setTried((t) => [...t, text]);
            add({ from: 'me', text, wrong: true }, { from: 'friend', clip: id, text: q.no[wrong][1] });
            clip.play(id);
            return;
        }
        clip.stop();
        quizCorrect();
        setFirst((f) => [...f, tried.length === 0]);
        setAnswered(true);
        add({ from: 'me', text });
    };

    const next = () => {
        const n = turn + 1;
        if (n < scene.turns.length) {
            const id = chatClip(scene.id, n);
            setTurn(n);
            setTried([]);
            setAnswered(false);
            add({ from: 'friend', clip: id, text: scene.turns[n].say, turn: n });
            clip.play(id);
        } else if (!bye) {
            setBye(true);
            add({ from: 'friend', clip: byeClip(scene.id), text: scene.bye });
            clip.play(byeClip(scene.id));
        } else {
            clip.stop();
            onFinish({
                first: first.filter(Boolean).length,
                total: scene.turns.length,
                answers: scene.turns.flatMap((t, i) => (t.phrase.card ? [{ cardId: t.phrase.card, correct: first[i] }] : [])),
                phrases: scene.turns.map((t) => t.phrase),
            });
        }
    };

    return (
        <Stage color={TOPIC_BLOCK.people}>
            <div className="flex items-center gap-2.5">
                <span className="h-12 w-12 shrink-0 overflow-hidden rounded-full border-2 border-[var(--on-block)] bg-white">
                    <Person who={scene.who} mood="happy" className="h-full w-full" />
                </span>
                <div className="min-w-0">
                    <p className="text-lg font-extrabold leading-tight">{name}</p>
                    <p data-prose className="text-[13px] font-medium leading-tight">{scene.about}</p>
                </div>
            </div>
            <div className="flex flex-1 flex-col justify-end gap-2.5" aria-live="polite">
                {log.map((b, i) => {
                    if (i < log.length - SHOWN) return null;
                    const t = b.from === 'friend' && b.turn !== undefined ? b.turn : null;
                    const open = b.from === 'friend' && (t === null || t < turn || answered);
                    return (
                        <motion.div
                            key={i}
                            initial={i < 2 ? false : { opacity: 0, y: 10, scale: 0.94 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            transition={SPRING.pop}
                            className={`rounded-[20px] border-2 border-[var(--on-block)] px-3 py-2.5 ${b.from === 'friend' ? 'w-[90%] self-start rounded-bl-[5px] bg-white' : `max-w-[88%] self-end rounded-br-[5px] font-medium ${b.wrong ? 'border-dashed bg-white' : 'bg-[var(--on-block)] text-white'}`}`}
                        >
                            {b.from === 'me' ? (
                                <p data-prose>{b.text}</p>
                            ) : (
                                <div className="space-y-2">
                                    <ClipBar id={b.clip} clip={clip} />
                                    {open && <Said text={b.text} marks={t === null ? [] : scene.turns[t].marks} note={t === null ? undefined : scene.turns[t].vi} />}
                                </div>
                            )}
                        </motion.div>
                    );
                })}
            </div>
            <NoSound clip={clip} />
            {answered ? (
                <button data-testid="scene-next" onClick={next} className={NEXT}>
                    {bye ? 'Xong' : turn + 1 < scene.turns.length ? `Nghe ${name} trả lời` : `Xem ${name} nói gì`}
                </button>
            ) : clip.heard.has(chatClip(scene.id, turn)) ? (
                <div className="grid gap-2">
                    {orders[turn].map((o) => (
                        <button key={o} data-testid="scene-option" onClick={() => reply(o)} disabled={tried.includes(o)} className={`${OPTION} text-left`}>
                            {o}
                        </button>
                    ))}
                </div>
            ) : (
                <p className="flex min-h-12 items-center justify-center text-center text-sm font-bold">{clip.playing ? 'Nghe xong rồi trả lời nhé' : `Bấm nghe tin nhắn của ${name}`}</p>
            )}
            <div ref={bottom} aria-hidden className="-mt-3 scroll-mb-6" />
        </Stage>
    );
}
