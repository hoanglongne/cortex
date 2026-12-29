'use client';

import { ruledOut, type BossRound } from '../lib/games/rounds';
import { Suspect } from '../components/brand/GameArt';
import { Answers, PLATE, Sentence, UpgradePrompt } from './parts';

/** A question of any kind and its four answers (used by the boss and the run). */
export default function QuestionView({ q, picked, hidden, onPick }: { q: BossRound; picked: number | null; hidden?: number[]; onPick: (n: number) => void }) {
    const struck = q.mode === 'detective' ? ruledOut(q.cuts, Math.max(0, (q.clues?.length ?? 1) - 1)) : undefined;
    return (
        <>
            <div className={`${PLATE} p-4`}>
                {q.mode === 'detective' ? (
                    // All clues but the last (the meaning), which would end the case
                    <ol className="list-decimal space-y-1 pl-5 text-[15px] font-medium">{q.clues?.slice(0, -1).map((c, k) => <li key={k}>{c}</li>)}</ol>
                ) : q.mode === 'upgrade' ? (
                    <UpgradePrompt text={q.prompt} />
                ) : q.mode === 'cloze' ? (
                    <Sentence text={q.prompt} fill={picked !== null ? q.options[q.answer] : null} />
                ) : (
                    <p data-prose className="text-[19px] font-extrabold leading-snug">{q.mode === 'liar' ? 'Cụm nào bị tráo từ?' : q.prompt}</p>
                )}
            </div>
            <Answers
                options={q.options}
                answer={q.answer}
                picked={picked}
                hidden={hidden}
                struck={struck}
                onPick={onPick}
                lead={q.mode === 'liar' ? (n, state) => <Suspect i={n} state={state === null ? 'idle' : n === q.answer ? 'liar' : 'honest'} className="h-11 w-12 shrink-0" /> : undefined}
            />
        </>
    );
}
