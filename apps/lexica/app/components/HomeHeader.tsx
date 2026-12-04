'use client';

import { LexicaLogo } from './LexicaLogo';
import Link from 'next/link';
import { BookOpen, Dumbbell, RotateCcw, UserRound } from 'lucide-react';
import { useFeatureTier } from '../hooks/useFeatureTier';
import AccountChip from './AccountChip';

/**
 * Desktop header of the home screen: the logo and the four places to go (the same as the phone's
 * bottom bar, components/AppNav), then the account. The day of the path and the streak are in
 * "Nhịp học" on the page, the level in Tôi: shown once, not in the header as well.
 */
export default function HomeHeader({ due }: { due: number }) {
    // Places appear by feature tier (lib/tiers.ts), as in the phone's bar
    const { tier } = useFeatureTier();
    return (
        <header className="hidden lg:block shrink-0 border-b border-line">
            <div className="max-w-6xl xl:max-w-7xl mx-auto px-8 h-16 flex items-center gap-3">
                <LexicaLogo className="h-6 w-auto text-ink mr-2" />
                <nav className="ml-auto flex shrink-0 items-center gap-1" aria-label="Điều hướng">
                    <NavLink href="/review" icon={<RotateCcw className="w-4 h-4" />} label="Ôn tập" badge={due > 0 ? due : undefined} />
                    {tier >= 1 && <NavLink href="/practice" icon={<Dumbbell className="w-4 h-4" />} label="Luyện" />}
                    <NavLink href="/learned" icon={<BookOpen className="w-4 h-4" />} label="Từ của tôi" />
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
