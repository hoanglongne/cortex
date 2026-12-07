'use client';

import Link from 'next/link';
import { useState } from 'react';
import { BookOpen, ChevronRight, Compass, Layers, Gamepad2, Mic, PenLine, Plus, RotateCcw, ScanSearch, Swords, TrendingUp } from 'lucide-react';
import { useLexicaStore } from '../store/lexicaStore';
import { getProgressStats } from '../lib/eloAlgorithm';
import { hardWords } from '../lib/engagement/hard';
import { getCurrentDrop, useContentVersion } from '../lib/content/repository';
import { useFeatureTier } from '../hooks/useFeatureTier';

const DAY_MS = 86_400_000;

/**
 * "Luyện": every single practice, grouped by what it does for a word: keep it
 * (review), use it (read, speak, write), add more, meet it outside the app.
 * Quiet rows; the accent stays on Today.
 */
export default function MoreList({ onLearnMore }: { onLearnMore: () => void }) {
    useContentVersion();
    const cardProgress = useLexicaStore((s) => s.cardProgress);
    const loadNewDeck = useLexicaStore((s) => s.loadNewDeck);
    const [now] = useState(() => Date.now());
    const due = getProgressStats(cardProgress).dueToday;
    const hard = hardWords(cardProgress).length;
    const drop = getCurrentDrop(now);
    const dropFresh = drop ? drop.cards.filter((c) => !cardProgress[c.id]).length : 0;
    // Bắt gặp belongs to F2 (lib/tiers.ts); someone who opens Luyện early by link sees F1 only
    const { tier } = useFeatureTier();

    return (
        <div className="w-full space-y-5">
            <Group title="Giữ từ đã học" sub="Ôn đúng lúc sắp quên">
                <Row href="/review" icon={<RotateCcw className="w-4 h-4" />} title="Ôn tập" color="var(--color-game-mint)" hint={due > 0 ? `${due} từ đến hạn` : 'Không có từ đến hạn'} badge={due > 0 ? due : undefined} />
                {hard > 0 && <Row href="/review?hard=1" icon={<Swords className="w-4 h-4" />} title="Từ khó" color="var(--color-game-coral)" hint={`${hard} từ hay quên`} />}
            </Group>

            <section aria-label="Luyện kỹ năng">
                <GroupHead title="Dùng từ" sub="Đọc, nói, viết với từ của bạn" />
                <div className="grid grid-cols-3 gap-2">
                    <Tile href="/read" icon={<BookOpen className="w-5 h-5" />} title="Đọc" color="var(--color-game-sky)" hint="Đoạn ngắn" />
                    <Tile href="/speak" icon={<Mic className="w-5 h-5" />} title="Nói" color="var(--color-game-coral)" hint="Nghe và nói" />
                    <Tile href="/write" icon={<PenLine className="w-5 h-5" />} title="Viết" color="var(--color-game-violet)" hint="Câu đến bài" />
                </div>
                <div className="lx-soft mt-2 rounded-[18px] bg-surface">
                    <Row href="/blend?from=practice" icon={<Layers className="w-4 h-4" />} title="Blend" color="var(--color-game-mint)" hint="Đọc bài tiếng Việt có từ của bạn chêm vào" />
                </div>
            </section>

            <Group title="Chơi" sub="Chơi cũng là ôn từ">
                <Row href="/play" icon={<Gamepad2 className="w-4 h-4" />} title="Trò chơi từ vựng" color="var(--color-game-violet)" hint="Thám tử từ, Từ nói dối, Chớp và thêm 4 game nữa" />
            </Group>

            <Group title="Thêm từ mới" sub="Khi đã xong phiên hôm nay">
                <Row href="/today?more=1" icon={<Plus className="w-4 h-4" />} title="Học thêm" color="var(--color-warning)" hint="10 từ mới, kèm một bài đọc và luyện nói" />
                {drop && dropFresh > 0 && (
                    <Row
                        onClick={() => {
                            loadNewDeck();
                            onLearnMore();
                        }}
                        icon={<TrendingUp className="w-4 h-4" />}
                        title={`Drop: ${drop.title}`}
                        hint={`${dropFresh} thẻ mới${drop.expiresAt ? ` · còn ${Math.max(0, Math.ceil((Date.parse(drop.expiresAt) - now) / DAY_MS))} ngày` : ''}`}
                    />
                )}
            </Group>

            {tier >= 2 && (
                <Group title="Ngoài đời" sub="Gặp lại từ ngoài app">
                    <Row href="/spot" icon={<ScanSearch className="w-4 h-4" />} title="Bắt gặp" color="var(--color-game-mint)" hint="Săn từ của tuần, dán đoạn đọc được, xem bộ sưu tập" />
                </Group>
            )}

            <Link href="/guide" className="flex items-center justify-center gap-1.5 text-sm text-muted hover:text-ink">
                <Compass className="w-4 h-4" /> Lexica có gì, dùng gì khi nào
            </Link>
        </div>
    );
}

function GroupHead({ title, sub }: { title: string; sub: string }) {
    return (
        <div className="mb-2 flex items-baseline justify-between gap-2">
            <p className="font-mono text-[11px] uppercase tracking-wider text-subtle">{title}</p>
            <p className="text-xs text-subtle truncate">{sub}</p>
        </div>
    );
}

function Group({ title, sub, children }: { title: string; sub: string; children: React.ReactNode }) {
    return (
        <section aria-label={title}>
            <GroupHead title={title} sub={sub} />
            <div className="lx-soft rounded-[18px] bg-surface divide-y divide-line">{children}</div>
        </section>
    );
}

function Tile({ href, icon, title, hint, color }: { href: string; icon: React.ReactNode; title: string; hint: string; color: string }) {
    return (
        <Link href={href} className="lx-soft rounded-[18px] bg-surface p-3 flex flex-col items-center gap-1.5 text-center hover:border-line-strong transition-colors">
            <span className="lx-soft w-10 h-10 rounded-xl flex items-center justify-center text-[var(--on-block)]" style={{ background: color }}>{icon}</span>
            <span className="text-sm font-medium text-ink">{title}</span>
            <span className="text-[11px] text-muted leading-tight">{hint}</span>
        </Link>
    );
}

function Row({ href, onClick, icon, title, hint, badge, color }: { href?: string; onClick?: () => void; icon: React.ReactNode; title: string; hint: string; badge?: number; color?: string }) {
    const body = (
        <>
            <span className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${color ? 'lx-soft text-[var(--on-block)]' : 'bg-surface-2 text-muted'}`} style={color ? { background: color } : undefined}>{icon}</span>
            <span className="flex-1 min-w-0 text-left">
                <span className="block text-sm font-medium text-ink">{title}</span>
                <span className="block text-xs text-muted truncate">{hint}</span>
            </span>
            {badge !== undefined && <span className="min-w-5 h-5 px-1 rounded-full bg-warning text-bg text-[11px] font-bold leading-5 text-center">{badge > 99 ? '99+' : badge}</span>}
            <ChevronRight className="w-4 h-4 text-subtle shrink-0" />
        </>
    );
    const cls = 'w-full flex items-center gap-3 px-4 py-3 hover:bg-surface-2/50 first:rounded-t-2xl last:rounded-b-2xl transition-colors';
    if (href) return <Link href={href} className={cls}>{body}</Link>;
    return <button type="button" onClick={onClick} className={cls}>{body}</button>;
}
