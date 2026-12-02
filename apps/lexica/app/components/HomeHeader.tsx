'use client';

import { LexicaLogo } from './LexicaLogo';
import Link from 'next/link';
import { BookOpen, Dumbbell, Flame, Gamepad2, LayoutGrid, RotateCcw, UserRound, Users } from 'lucide-react';
import { useLexicaStore } from '../store/lexicaStore';
import { levelDef } from '../lib/levels';
import { BRANCH_LABEL, currentDay, PATH_DAYS } from '../lib/journey/path';
import { localDate } from '../lib/engagement/ghost';
import { useFeatureTier } from '../hooks/useFeatureTier';
import AccountChip from './AccountChip';

/**
 * Desktop header of the home screen: logo, level chip, streak, then the
 * places to go (the same as the phone's bottom bar, components/AppNav).
 */
export default function HomeHeader({ due, onChangeLevel }: { due: number; onChangeLevel: () => void }) {
    const level = useLexicaStore((s) => s.selectedLevel);
    const streak = useLexicaStore((s) => s.currentStreak);
    const path = useLexicaStore((s) => s.path);
    const daysDone = useLexicaStore((s) => s.daysDone);
    // Places appear by feature tier (lib/tiers.ts), as in the phone's bar
    const { tier } = useFeatureTier();
    return (
        <header className="hidden lg:block shrink-0 border-b border-line">
            <div className="max-w-6xl xl:max-w-7xl mx-auto px-8 h-16 flex items-center gap-3">
                <LexicaLogo className="h-6 w-auto text-ink mr-2" />
                <button
                    onClick={onChangeLevel}
                    title="Đổi trình độ"
                    className="lx-soft h-8 px-3 shrink-0 whitespace-nowrap rounded-lg bg-surface text-xs font-medium text-ink-2 hover:border-line-strong"
                >
                    {level && level !== 'all' ? `${levelDef(level).label} · ${levelDef(level).cefr}` : 'Mọi trình độ'}
                </button>
                {path && (
                    <Link href="/path" className="lx-sticker h-8 px-3 shrink-0 whitespace-nowrap bg-surface text-xs font-bold text-ink flex items-center gap-1.5">
                        Ngày {currentDay(path, daysDone, localDate())}/{PATH_DAYS} · {BRANCH_LABEL[path.branch]}
                    </Link>
                )}
                <span className="lx-soft h-8 px-3 shrink-0 whitespace-nowrap rounded-lg bg-surface text-xs font-mono text-ink-2 flex items-center gap-1.5" title="Chuỗi ngày học">
                    <Flame className="w-3.5 h-3.5" />
                    {streak} ngày
                </span>
                <nav className="ml-auto flex shrink-0 items-center gap-1" aria-label="Điều hướng">
                    <NavLink href="/review" icon={<RotateCcw className="w-4 h-4" />} label="Ôn tập" badge={due > 0 ? due : undefined} />
                    {tier >= 1 && <NavLink href="/practice" icon={<Dumbbell className="w-4 h-4" />} label="Luyện" />}
                    {tier >= 1 && <NavLink href="/play" icon={<Gamepad2 className="w-4 h-4" />} label="Chơi" />}
                    <NavLink href="/learned" icon={<BookOpen className="w-4 h-4" />} label="Từ của tôi" />
                    {tier >= 2 && <NavLink href="/album" icon={<LayoutGrid className="w-4 h-4" />} label="Album" />}
                    {tier >= 2 && <NavLink href="/buddy" icon={<Users className="w-4 h-4" />} label="Bạn học" />}
                    <NavLink href="/me" icon={<UserRound className="w-4 h-4" />} label="Tôi" />
                    <AccountChip className="ml-2" />
                </nav>
            </div>
        </header>
    );
}

function NavLink({ href, icon, label, badge }: { href: string; icon: React.ReactNode; label: string; badge?: number }) {
    return (
        <Link href={href} title={label} className="h-9 px-2.5 xl:px-3 shrink-0 whitespace-nowrap rounded-lg text-sm text-muted hover:text-ink hover:bg-surface flex items-center gap-2" aria-label={badge ? `${label}: ${badge} từ đến hạn` : label}>
            {icon}
            {/* Icons only on narrower desktops, so no label ever wraps */}
            <span className="hidden xl:inline">{label}</span>
            {badge !== undefined && <span className="min-w-5 h-5 px-1 rounded-full bg-warning text-bg text-[11px] font-bold leading-5 text-center">{badge > 99 ? '99+' : badge}</span>}
        </Link>
    );
}
