import { LEVELS, scalePosition } from '../../lib/levels';
import type { DifficultyLevel } from '../../types/vocab';

/** Each level has one block colour, the same in the picker, the test result and the scale. */
export const LEVEL_COLOR: Record<DifficultyLevel, string> = {
    beginner: 'var(--topic-people)',
    intermediate: 'var(--topic-work)',
    advanced: 'var(--topic-study)',
    expert: 'var(--topic-food)',
};
const ORDER: DifficultyLevel[] = ['beginner', 'intermediate', 'advanced', 'expert'];

/** A staircase of four steps, filled up to the level. */
export function LevelSteps({ level, className = 'h-12 w-[70px]' }: { level: DifficultyLevel; className?: string }) {
    const at = ORDER.indexOf(level);
    return (
        <svg viewBox="0 0 70 48" className={className} aria-hidden>
            {ORDER.map((l, i) => {
                const h = 13 + i * 10;
                return <rect key={l} x={2 + i * 17} y={46 - h} width="13" height={h} rx="4" fill={i <= at ? '#16150F' : 'none'} stroke="#16150F" strokeWidth="3" />;
            })}
        </svg>
    );
}

/** The four levels as one strip, with a pin where the score falls. */
export function LevelScale({ score }: { score: number }) {
    return (
        <div className="px-5 pb-4 pt-3" aria-hidden>
            <div className="relative h-5">
                <div className="flex h-full overflow-hidden rounded-full border-2 border-[var(--outline)]">
                    {LEVELS.map((l, i) => (
                        <span key={l.id} className={i > 0 ? 'border-l-2 border-[var(--outline)]' : ''} style={{ width: `${(scalePosition(l.eloMax) - scalePosition(l.eloMin)) * 100}%`, background: LEVEL_COLOR[l.id] }} />
                    ))}
                </div>
                <span className="absolute -top-1.5 h-8 w-3 -translate-x-1/2 rounded-full border-2 border-[var(--outline)] bg-white" style={{ left: `${Math.min(98, Math.max(2, scalePosition(score) * 100))}%` }} />
            </div>
        </div>
    );
}
