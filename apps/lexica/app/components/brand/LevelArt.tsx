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
