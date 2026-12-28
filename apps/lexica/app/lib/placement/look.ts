import type { ItemKind } from './engine';

/** Each kind of question has one block colour, the same in the test and in its result. */
export const KIND_COLOR: Record<ItemKind, string> = {
    meaning: 'var(--topic-study)',
    phrase: 'var(--topic-life)',
    real: 'var(--topic-money)',
    listen: 'var(--topic-food)',
};
