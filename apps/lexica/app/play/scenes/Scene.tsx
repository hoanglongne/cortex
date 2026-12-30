'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Emblem } from '../../components/brand/Emblem';
import { gameReview } from '../../lib/games/rounds';
import { markPlayed, nextChat, nextOrders, nextTrip, readPlayed, SCENE_NAME, sceneScore, type SceneKind, type SceneResult } from '../../lib/games/scenes';
import { riseIn } from '../../lib/motion';
import { useLexicaStore } from '../../store/lexicaStore';
import type { ScenePhrase } from '../../data/listenScenes';
import { Bar, Over } from '../Shell';
import { GAME_COLOR } from '../theme';
import AirportScene from './AirportScene';
import ChatScene from './ChatScene';
import OrderScene from './OrderScene';

/** One scene of a kind, the next one this learner has not played. */
function Scene({ kind, onFinish }: { kind: SceneKind; onFinish: (r: SceneResult) => void }) {
    // Chosen once: finishing a scene must not swap it under the learner.
    const [set] = useState(() => {
        const played = readPlayed();
        const { learnedWords } = useLexicaStore.getState();
        return { chat: nextChat(played, (id) => learnedWords.has(id)), orders: nextOrders(played), trip: nextTrip(played) };
    });
    const finish = (ids: string[]) => (r: SceneResult) => {
        markPlayed(kind, ids);
        // Only phrases the learner has studied can go back to review or count as remembered.
        const { cardProgress } = useLexicaStore.getState();
        onFinish({ ...r, answers: r.answers.filter((a) => cardProgress[a.cardId]) });
    };
    if (kind === 'voice') return <ChatScene scene={set.chat} onFinish={finish([set.chat.id])} />;
    if (kind === 'order') return <OrderScene orders={set.orders} onFinish={finish(set.orders.map((o) => o.id))} />;
    return <AirportScene trip={set.trip} onFinish={finish([set.trip.id])} />;
}

function Phrases({ phrases }: { phrases: ScenePhrase[] }) {
    return (
        <ul data-testid="scene-phrases" className="space-y-2 text-left">
            {phrases.map((p) => (
                <li key={p.text} className="lx-soft rounded-[14px] bg-surface px-3.5 py-2">
                    <p lang="en" className="text-[17px] font-extrabold text-ink">{p.text}</p>
                    <p className="text-[15px] text-ink-2">{p.vi}</p>
                </li>
            ))}
        </ul>
    );
}

/** A scene as a game of the Chơi page. */
export function SceneGame({ kind, onAgain }: { kind: SceneKind; onAgain: () => void }) {
    const [r, setR] = useState<SceneResult | null>(null);
    const score = r ? sceneScore(r) : 0;
    return (
        <div className="space-y-4">
            <Bar game={kind} title={SCENE_NAME[kind]} score={score} />
            {r ? (
                <>
                    <Over game={kind} score={score} answers={r.answers} onAgain={onAgain} line={`Hiểu ngay ${r.first}/${r.total}`} />
                    <Phrases phrases={r.phrases} />
                </>
            ) : (
                <Scene kind={kind} onFinish={setR} />
            )}
        </div>
    );
}

/** The Nghe stage of the day's session: one scene, then its phrases. */
export function ListenStage({ kind, onDone }: { kind: SceneKind; onDone: () => void }) {
    const [r, setR] = useState<SceneResult | null>(null);
    const finish = (res: SceneResult) => {
        const s = useLexicaStore.getState();
        const { again, recalled } = gameReview(res.answers, (id) => Boolean(s.cardProgress[id]));
        for (const id of again) s.submitReviewAnswer(id, false);
        for (const id of recalled) s.submitReviewAnswer(id, true, 'good');
        // Understood in real talk: the phrase was met ("Gặp")
        s.markMet(recalled);
        setR(res);
        window.scrollTo({ top: 0 });
    };
    if (!r) return <div className="mx-auto max-w-md"><Scene kind={kind} onFinish={finish} /></div>;
    return (
        <motion.div {...riseIn()} data-testid="listen-done" className="mx-auto max-w-md space-y-3">
            <div className="rounded-[28px] border-2 border-[var(--outline)] p-5 text-center text-[var(--on-block)] shadow-[4px_4px_0_var(--outline)]" style={{ background: GAME_COLOR[kind] }}>
                <Emblem pose={r.first * 2 < r.total ? 'nghi' : 'nghe'} className="mx-auto h-28 w-28" />
                <p className="mt-2 text-[28px] font-extrabold leading-tight tracking-[-0.04em]">{r.first === r.total ? 'Nghe đâu hiểu đó!' : `Hiểu ngay ${r.first}/${r.total}`}</p>
                <p className="mt-1 text-[15px] font-medium">{r.phrases.length} cụm đáng nhớ từ màn này:</p>
            </div>
            <Phrases phrases={r.phrases} />
            <button data-testid="stage-next" onClick={onDone} className="lx-hard lx-press h-12 w-full rounded-xl bg-accent font-extrabold text-on-accent">Tiếp tục →</button>
        </motion.div>
    );
}
