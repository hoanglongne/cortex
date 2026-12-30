'use client';

import { SectionHero } from './ui/SectionHero';
import { BlockTile, TileText } from './ui/BlockTile';
import { buttonClass } from './ui';
import { Emblem } from './brand/Emblem';
import { LEVEL_COLOR } from './brand/LevelArt';
import { LEVELS } from '../lib/levels';
import { useSoundEffects } from '../hooks/useSoundEffects';

const FACTS = ['15–30 câu', 'Khoảng 6 phút', 'Khó dần theo bạn'];

/** /test: the test as the one big block, choosing a level by hand as the quiet way round it. */
export default function LevelTestWelcome({ onStartTest, onSkipToManual, hasLevel }: { onStartTest: () => void; onSkipToManual: () => void; hasLevel: boolean }) {
    const { buttonPress, click } = useSoundEffects();
    return (
        <div className="mx-auto max-w-xl space-y-4">
            <SectionHero color="var(--topic-study)" title="Đo vốn từ" hint="Làm một bài ngắn, app chọn từ vừa sức cho bạn." back={hasLevel ? 'Quay lại' : null} fallback="/" art={<Emblem pose="nghi" className="h-24 w-24" />}>
                <ul className="mt-4 flex flex-wrap gap-2">
                    {FACTS.map((f) => (
                        <li key={f} className="whitespace-nowrap rounded-xl border-2 border-[var(--outline)] bg-white px-2.5 py-1 text-sm font-bold">{f}</li>
                    ))}
                </ul>
                <button type="button" onClick={() => { buttonPress(); onStartTest(); }} className={buttonClass('primary', 'lg', 'mt-4 w-full')}>
                    Làm bài kiểm tra
                </button>
            </SectionHero>
            <BlockTile onClick={() => { click(); onSkipToManual(); }} className="w-full items-center justify-between gap-3 px-5 py-4">
                <TileText small title="Tự chọn trình độ" hint="Đổi lại lúc nào cũng được" />
                <span className="flex shrink-0 items-end gap-1" aria-hidden>
                    {LEVELS.map((l, i) => (
                        <span key={l.id} className="w-3.5 rounded-[5px] border-2 border-[var(--outline)]" style={{ background: LEVEL_COLOR[l.id], height: 14 + i * 9 }} />
                    ))}
                </span>
            </BlockTile>
        </div>
    );
}
