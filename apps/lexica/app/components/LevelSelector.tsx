'use client';

import { useMemo } from 'react';
import type { DifficultyLevel } from '../types/vocab';
import { useSoundEffects } from '../hooks/useSoundEffects';
import { useLexicaStore } from '../store/lexicaStore';
import { getDeckCards, useContentVersion } from '../lib/content/repository';
import { deckSize, LEVELS, levelStats, suggestedLevel } from '../lib/levels';
import { talkSamples } from '../lib/journey/talkLevel';
import BackLink from './BackLink';
import { BlockTile, ScreenTitle, TileText } from './ui/BlockTile';
import { Emblem } from './brand/Emblem';
import { LEVEL_COLOR, LevelSteps } from './brand/LevelArt';

interface LevelSelectorProps {
    onSelect: (level: DifficultyLevel | 'all') => void;
    currentLevel: DifficultyLevel | 'all' | null;
}

/**
 * /level-select: one block per level with its CEFR equivalent, word
 * count, how many the learner already remembers and three sample words. All
 * numbers come from lib/levels.ts and the deck itself.
 */
export default function LevelSelector({ onSelect, currentLevel }: LevelSelectorProps) {
    const { buttonPress } = useSoundEffects();
    const cardProgress = useLexicaStore((s) => s.cardProgress);
    const elo = useLexicaStore((s) => s.userStats.currentElo);
    const swipes = useLexicaStore((s) => s.userStats.totalSwipes);
    const tested = useLexicaStore((s) => s.recommendedLevel);
    const testScore = useLexicaStore((s) => (s.placements.length > 0 ? s.userStats.currentElo : s.testScore));
    const version = useContentVersion();
    const branch = useLexicaStore((s) => s.path?.branch ?? 'cert');
    const talk = branch === 'talk';

    const { stats, total, samples } = useMemo(() => {
        void version; // recount when remote packs load
        // Counts for the learner's branch (docs/LEXICA_DIRECTION.md).
        const cards = getDeckCards().filter((c) => (c.branch ?? 'cert') === branch);
        // Giao tiếp has no level wall (lib/journey/talkLevel.ts): a level is where to start, not a list of its own.
        const samples = Object.fromEntries(LEVELS.map((l) => [l.id, talkSamples(cards, l.id)]));
        return { stats: levelStats(cards, cardProgress), total: deckSize(cards), samples };
    }, [cardProgress, version, branch]);
    const suggested = suggestedLevel({ elo, swipes, tested });

    const pick = (level: DifficultyLevel | 'all') => {
        buttonPress();
        onSelect(level);
    };

    return (
        <div className="mx-auto max-w-xl space-y-4 lg:max-w-4xl">
            <header>
                {currentLevel && <BackLink fallback="/" label="Quay lại" className="-m-2 mb-1 p-2 text-sm font-bold text-ink" />}
                <ScreenTitle>Chọn độ khó</ScreenTitle>
                <p className="mt-2 text-[15px] text-muted">{talk ? `Giao tiếp có ${total} cụm. Mức bạn chọn là chỗ bắt đầu, rồi app tự khó dần theo bạn.` : 'Đổi lúc nào cũng được, từ đã học vẫn giữ nguyên.'}</p>
            </header>

            <div className="grid gap-3 lg:grid-cols-2">
                {LEVELS.map((l) => {
                    const s = stats[l.id];
                    const selected = currentLevel === l.id;
                    return (
                        <button key={l.id} type="button" onClick={() => pick(l.id)} aria-pressed={selected} data-testid={`level-${l.id}`} className="lx-hard lx-press rounded-[24px] p-4 text-left text-[var(--on-block)]" style={{ background: LEVEL_COLOR[l.id] }}>
                            <span className="flex items-start justify-between gap-3">
                                <span className="min-w-0">
                                    <span className="flex flex-wrap items-center gap-2">
                                        <span className="text-[26px] font-extrabold leading-none tracking-[-0.03em]">{l.label}</span>
                                        {selected ? <Mark dark>Đang học</Mark> : suggested === l.id && <Mark>Đề xuất</Mark>}
                                    </span>
                                    <span className="mt-1.5 block text-sm font-medium">{talk ? l.cefr : `${l.cefr} · ${l.band}`}</span>
                                </span>
                                <LevelSteps level={l.id} className="h-11 w-16 shrink-0" />
                            </span>
                            <span className="mt-3 flex flex-wrap gap-1.5">
                                {(talk ? samples[l.id] : s.samples).map((w) => (
                                    <span key={w} className="whitespace-nowrap rounded-lg border-2 border-[var(--outline)] bg-white px-2 py-0.5 text-sm font-bold">{w}</span>
                                ))}
                            </span>
                            {!talk && <span className="mt-2.5 block text-sm font-medium">{s.remembered > 0 ? `Đã nhớ ${s.remembered}/${s.total} từ` : `${s.total} từ`}</span>}
                        </button>
                    );
                })}
            </div>

            <BlockTile onClick={() => pick('all')} data-testid="level-all" className="w-full items-center justify-between gap-3 px-5 py-4">
                <TileText small title="Tất cả" hint={`Trộn cả ${total} từ, app tự chỉnh độ khó`} />
                {currentLevel === 'all' && <Mark dark>Đang học</Mark>}
            </BlockTile>

            <BlockTile href="/test" className="w-full items-center justify-between gap-3 px-5 py-3">
                <TileText small title={testScore !== null ? `Điểm của bạn: ${elo}` : 'Chưa biết chọn mức nào?'} hint={testScore !== null ? 'Làm lại bài kiểm tra' : 'Làm bài kiểm tra 6 phút'} />
                <Emblem pose="nghi" className="h-14 w-14 shrink-0 rounded-full bg-[var(--topic-money)] p-1" />
            </BlockTile>
        </div>
    );
}

function Mark({ dark = false, children }: { dark?: boolean; children: string }) {
    return <span className={`whitespace-nowrap rounded-full border-2 border-[var(--outline)] px-2 py-0.5 text-xs font-extrabold ${dark ? 'bg-[#16150F] text-white' : 'bg-accent text-on-accent'}`}>{children}</span>;
}
