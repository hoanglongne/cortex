'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { QueryPage, useQueryParam } from '../../lib/useQueryParam';
import { notFound } from 'next/navigation';
import { getPassages } from '../../lib/content/repository';
import { dictationRounds, fillRounds, linkedRounds } from '../../lib/games/listen';
import { DictateGame, FillGame, LinkedGame } from '../ListenGames';
import { bossRounds, blitzRounds, clozeRounds, detectiveRounds, liarRounds, listenRounds, sentencesOf, upgradeRounds } from '../../lib/games/rounds';
import { SceneGame } from '../scenes/Scene';
import { NEXT, Stage } from '../scenes/parts';
import { SMALL } from '../parts';
import { Emblem } from '../../components/brand/Emblem';
import { SCENE_KINDS, type SceneKind } from '../../lib/games/scenes';
import BossGame from '../BossGame';
import ChainGame from '../ChainGame';
import GridGame from '../GridGame';
import RainGame from '../RainGame';
import RunGame from '../RunGame';
import MatchGame from '../MatchGame';
import McqGame, { type McqMode } from '../McqGame';
import SpellGame from '../SpellGame';
import MarketGame from '../MarketGame';
import type { MarketSource } from '../../lib/games/market';
import { MIN_WORDS, usePool } from '../usePool';
import { blockedReason } from '../../lib/games/playable';
import { leaveGame, startGame } from '../../lib/games/session';
import { useLexicaStore } from '../../store/lexicaStore';
import { capture } from '../../lib/productAnalytics';
import type { Choice, GameCard } from '../../lib/games/rounds';

type Make = (known: GameCard[], bank: GameCard[], n: number) => Choice[];
const MCQ: Record<McqMode, { make: Make; n: number }> = {
    blitz: { make: (k, b, n) => blitzRounds(k, b, n), n: 60 },
    detective: { make: (k, b, n) => detectiveRounds(k, b, n), n: 8 },
    liar: { make: (k, b, n) => liarRounds(k, b, n), n: 8 },
    listen: { make: (k, b, n) => listenRounds(k, b, n), n: 8 },
    cloze: { make: (k, b, n) => clozeRounds(k, b, readingSentences(), n), n: 8 },
    upgrade: { make: (k, _b, n) => upgradeRounds(k, n), n: 8 },
};
const IDS: string[] = ['market', 'run', 'rain', 'boss', 'grid', 'blitz', 'detective', 'liar', 'listen', 'cloze', 'upgrade', 'match', 'spell', 'chain', 'dictate', 'fill', 'linked', ...SCENE_KINDS];

export default function GameRoute() {
    return <QueryPage><GamePage /></QueryPage>;
}

function GamePage() {
    const game = useQueryParam('g');
    if (!IDS.includes(game)) notFound();
    return <Play game={game} />;
}

/** Sentences of the reading passages (not the dialogues), for the questions with a blank. */
const readingSentences = () => sentencesOf(getPassages().filter((p) => p.kind !== 'dialogue').map((p) => p.text));

/** Twelve boss questions: meanings, then clues or the liar, then sentences and upgrades. */
function bossFor(known: GameCard[], bank: GameCard[]) {
    return bossRounds(known, bank, readingSentences());
}

/** Not enough words of the right shape yet: say so, and offer somewhere to go. */
function Blocked({ why }: { why: string }) {
    return (
        <Stage color="var(--topic-study)" className="items-center justify-center text-center">
            <Emblem pose="nghi" className="h-40 w-40" />
            <p className="text-[30px] font-extrabold leading-none tracking-[-0.04em]">Chưa chơi được</p>
            <p data-testid="game-blocked" data-prose className="max-w-xs font-medium">{why}</p>
            <div className="mt-3 grid w-full max-w-xs gap-2.5">
                <Link href="/play" className={`${NEXT} flex items-center justify-center`}>Chọn game khác</Link>
                <Link href="/" className={SMALL}>Về Hôm nay để học thêm</Link>
            </div>
        </Stage>
    );
}

function Play({ game }: { game: string }) {
    // A new number gives a fresh set of rounds for "Chơi lại"
    const [round, setRound] = useState(0);
    const { known, bank } = usePool(round);
    const again = () => setRound((r) => r + 1);
    // One event for every game started (and again for "Chơi lại")
    const branch = useLexicaStore((s) => s.path?.branch ?? 'none');
    useEffect(() => {
        capture('game_start', { game, round, branch });
        startGame(game);
        // Left before the end screen (back, another page, "Chơi lại" mid-game): how far it got.
        return () => {
            const left = leaveGame();
            if (!left) return;
            capture('game_abandon', { game, round, branch, ms: left.ms });
            // What was answered before leaving still counts: for review and for the daily goal.
            if (left.words > 0) useLexicaStore.getState().applyGame(left.answers, 0, left.words);
        };
    }, [game, round, branch]);
    const why = blockedReason(game, known);
    const mcq = game in MCQ ? MCQ[game as McqMode] : null;
    // eslint-disable-next-line react-hooks/exhaustive-deps
    const rounds = useMemo(() => (mcq ? mcq.make(known, bank, mcq.n) : []), [mcq, known, bank, round]);

    // Listening: sentences and texts that contain my words (passages and dialogues)
    const dictation = useMemo(() => (game === 'dictate' ? dictationRounds(known, sentencesOf(getPassages().map((p) => p.text)), 6) : []), [game, known, round]); // eslint-disable-line react-hooks/exhaustive-deps
    const fills = useMemo(() => (game === 'fill' ? fillRounds(known, getPassages().map((p) => p.text), 3) : []), [game, known, round]); // eslint-disable-line react-hooks/exhaustive-deps
    const linked = useMemo(() => (game === 'linked' ? linkedRounds(8) : []), [game, round]); // eslint-disable-line react-hooks/exhaustive-deps

    let body: React.ReactNode;
    if (why && known.length >= MIN_WORDS) {
        body = <Blocked why={why} />;
    } else if (known.length < MIN_WORDS || (mcq && rounds.length === 0) || (game === 'dictate' && dictation.length === 0) || (game === 'fill' && fills.length === 0)) {
        body = <Blocked why="Game này cần thêm từ bạn đã học. Học vài phiên nữa là mở được." />;
    } else if (mcq) {
        body = <McqGame key={round} mode={game as McqMode} rounds={rounds} onAgain={again} />;
    } else if (game === 'dictate') {
        body = <DictateGame key={round} rounds={dictation} onAgain={again} />;
    } else if (game === 'fill') {
        body = <FillGame key={round} rounds={fills} onAgain={again} />;
    } else if (SCENE_KINDS.includes(game as SceneKind)) {
        body = <SceneGame key={round} kind={game as SceneKind} onAgain={again} />;
    } else if (game === 'linked') {
        body = <LinkedGame key={round} rounds={linked} onAgain={again} />;
    } else if (game === 'market') {
        // usePool gives whole content cards; the market reads their level and situation too.
        body = <MarketGame key={round} cards={known as unknown as MarketSource[]} bank={bank as unknown as MarketSource[]} sentences={readingSentences()} onAgain={again} />;
    } else if (game === 'run') {
        body = <RunGame key={round} cards={known} bank={bank} sentences={readingSentences()} onAgain={again} />;
    } else if (game === 'rain') {
        body = <RainGame key={round} cards={known} onAgain={again} />;
    } else if (game === 'boss') {
        body = <BossGame key={round} rounds={bossFor(known, bank)} onAgain={again} />;
    } else if (game === 'grid') {
        body = <GridGame key={round} cards={known} onAgain={again} />;
    } else if (game === 'match') {
        body = <MatchGame key={round} cards={known} onAgain={again} />;
    } else if (game === 'spell') {
        body = <SpellGame key={round} cards={known} onAgain={again} />;
    } else {
        body = <ChainGame key={round} known={known} bank={bank} onAgain={again} />;
    }
    return (
        <div className="min-h-screen bg-bg px-4 py-6">
            <div className="max-w-xl mx-auto">{body}</div>
        </div>
    );
}
