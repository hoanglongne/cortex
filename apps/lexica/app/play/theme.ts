/** Each game has one hue (app/globals.css, --color-game-*); the page and the game both read it from here. */
export type GameId = 'market' | 'boss' | 'grid' | 'rain' | 'run' | 'blitz' | 'detective' | 'liar' | 'listen' | 'cloze' | 'upgrade' | 'match' | 'spell' | 'chain' | 'dictate' | 'fill' | 'linked' | 'voice' | 'order' | 'airport';

const HUE = {
    amber: 'var(--color-warning)',
    sky: 'var(--color-game-sky)',
    coral: 'var(--color-game-coral)',
    mint: 'var(--color-game-mint)',
    violet: 'var(--color-game-violet)',
    lime: 'var(--color-accent)',
} as const;

export const GAME_COLOR: Record<GameId, string> = {
    market: HUE.amber,
    boss: HUE.coral,
    rain: HUE.sky,
    run: HUE.violet,
    grid: HUE.sky,
    blitz: HUE.amber,
    detective: HUE.sky,
    liar: HUE.coral,
    listen: HUE.mint,
    cloze: HUE.violet,
    upgrade: HUE.amber,
    match: HUE.violet,
    spell: HUE.lime,
    chain: HUE.mint,
    dictate: HUE.mint,
    fill: HUE.sky,
    linked: HUE.violet,
    voice: 'var(--topic-people)',
    order: 'var(--topic-food)',
    airport: 'var(--topic-life)',
};

/** The letter on each answer, one brand colour each, on a white answer in ink. */
export const ANSWER_TILE = ['var(--topic-people)', 'var(--topic-food)', 'var(--topic-life)', 'var(--topic-money)'] as const;
export const ANSWER_LETTER = ['A', 'B', 'C', 'D'] as const;

/** Listening games live on the Nghe page; the way out of them goes back there. */
const LISTENING: readonly GameId[] = ['dictate', 'fill', 'linked', 'listen', 'voice', 'order', 'airport'];
export const gameHome = (game: GameId): '/listen' | '/play' => (LISTENING.includes(game) ? '/listen' : '/play');
