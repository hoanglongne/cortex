'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { BarChart3, ChevronRight, Compass, Gauge, GraduationCap, LayoutGrid, MessageSquareHeart, Route, School, Settings, Sparkles, Swords, Users } from 'lucide-react';
import { useLexicaStore } from '../store/lexicaStore';
import { hardWords } from '../lib/engagement/hard';
import { levelDef } from '../lib/levels';
import { CORTEX_HUB_URL } from '../lib/cortexConfig';
import StepNumbers from '../components/StepNumbers';
import AccountCard from '../components/AccountCard';
import { useFeatureTier } from '../hooks/useFeatureTier';
import { nextTierHint } from '../lib/tiers';
import { readCachedClasses } from '../lib/classes';
import { cachedPlus, formatDate, myPlus, usePlusOpen, type PlusStatus } from '../lib/plus';
import { useAuth } from '../context/AuthContext';


/**
 * "Tôi": the learner's profile: where they stand and the places about them
 * (path, class, buddy, statistics). Settings live on /settings (issue #146).
 */
export default function MePage() {
    const cardProgress = useLexicaStore((s) => s.cardProgress);
    const hardCount = hardWords(cardProgress).length;
    const level = useLexicaStore((s) => s.selectedLevel);
    const lastScore = useLexicaStore((s) => s.placements[s.placements.length - 1]?.score ?? null);
    // Rows appear by feature tier (lib/tiers.ts); a class joined by code shows at once
    const { tier, days, words } = useFeatureTier();
    const [inClass] = useState(() => typeof window !== 'undefined' && readCachedClasses().length > 0);
    const hint = nextTierHint(tier, days, words);

    return (
        <div className="min-h-screen bg-bg px-4 py-6">
            <div className="max-w-xl mx-auto space-y-5">
                <h1 className="text-xl font-semibold text-ink">Tôi</h1>

                <AccountCard />

                {tier >= 1 ? (
                    <Link href="/stats" className="lx-soft block rounded-[18px] bg-surface p-4 hover:border-line-strong">
                        <StepNumbers href={null} compact />
                        <p className="mt-3 flex items-center gap-2 text-sm text-accent">
                            <BarChart3 className="w-4 h-4" /> Xem thống kê <ChevronRight className="w-4 h-4 ml-auto text-subtle" />
                        </p>
                    </Link>
                ) : (
                    <div className="lx-soft rounded-[18px] bg-surface p-4">
                        <StepNumbers href={null} compact />
                    </div>
                )}

                <section className="lx-soft rounded-[18px] bg-surface divide-y divide-line">
                    <PlusRow />
                    <Row href="/level-select" icon={<GraduationCap className="w-4 h-4" />} title="Trình độ" hint={level && level !== 'all' ? `${levelDef(level).label} · ${levelDef(level).cefr}` : 'Mọi trình độ'} />
                    {tier >= 1 && <Row href="/path" icon={<Route className="w-4 h-4" />} title="Lộ trình 30 ngày" color="var(--color-game-mint)" />}
                    {tier >= 1 && <Row href="/score" icon={<Gauge className="w-4 h-4" />} title="Điểm từ vựng" color="var(--color-game-sky)" hint={lastScore ? String(lastScore) : 'Chưa thi'} />}
                    {(tier >= 2 || inClass) && <Row href="/class" icon={<School className="w-4 h-4" />} title="Lớp học" color="var(--color-game-violet)" />}
                    {tier >= 2 && <Row href="/learned?view=album" icon={<LayoutGrid className="w-4 h-4" />} title="Album" color="var(--color-game-sky)" hint="Bộ sưu tập thẻ" />}
                    {tier >= 2 && <Row href="/buddy" icon={<Users className="w-4 h-4" />} title="Bạn học" color="var(--color-game-coral)" />}
                    {tier >= 1 && hardCount > 0 && <Row href="/review?hard=1" icon={<Swords className="w-4 h-4" />} title="Từ khó của bạn" color="var(--color-game-coral)" hint={`${hardCount} từ`} />}
                    <Row href="/guide" icon={<Compass className="w-4 h-4" />} title="Lexica có gì" />
                    {CORTEX_HUB_URL && <Row href={CORTEX_HUB_URL} icon={<Compass className="w-4 h-4" />} title="Về Cortex" hint="Giáo viên, trung tâm và các app khác" />}
                    <Row href="/settings" icon={<Settings className="w-4 h-4" />} title="Cài đặt" hint="Lộ trình, nhịp học, giọng, âm thanh" />
                    <Row href="/feedback?from=/me" icon={<MessageSquareHeart className="w-4 h-4" />} title="Góp ý và báo lỗi" />
                </section>

                {hint && (
                    <section data-testid="tier-more" className="lx-soft rounded-[18px] bg-surface p-4 space-y-3">
                        <p className="flex items-center gap-2 text-sm font-semibold text-ink">
                            <Sparkles className="w-4 h-4 text-accent" /> Còn nhiều thứ khác
                        </p>
                        <p className="text-sm text-muted">{hint} Lexica mở dần để mấy ngày đầu bạn chỉ cần lo một việc: học.</p>
                        <button
                            data-testid="tier-unlock"
                            onClick={() => useLexicaStore.getState().unlockAllFeatures()}
                            className="lx-soft h-10 px-4 rounded-xl bg-surface-2 text-sm font-medium text-ink hover:border-line-strong"
                        >
                            Hiện mọi tính năng
                        </button>
                    </section>
                )}

                <p className="flex justify-center gap-4 text-xs text-subtle">
                    <Link href="/privacy" className="hover:text-ink">Chính sách riêng tư</Link>
                    <Link href="/terms" className="hover:text-ink">Điều khoản</Link>
                </p>
            </div>
        </div>
    );
}

/** "Gói của bạn": shown once Plus is on sale, or to someone who has it. Never a prompt to buy. */
function PlusRow() {
    const open = usePlusOpen();
    const { user } = useAuth();
    const [status, setStatus] = useState<PlusStatus | null>(() => (typeof window === 'undefined' ? null : cachedPlus()));
    useEffect(() => {
        if (!user) return;
        let live = true;
        void myPlus().then((s) => live && s && setStatus(s));
        return () => {
            live = false;
        };
    }, [user]);
    const has = Boolean(user && status?.plus && (status.until || status.via_class));
    if (!open && !has) return null;
    return (
        <Row
            href="/plus?from=me"
            icon={<Sparkles className="w-4 h-4" />}
            title="Gói của bạn"
            color="var(--color-game-mint)"
            hint={has ? (status!.until ? `Plus đến ${formatDate(status!.until)}` : 'Plus nhờ lớp của bạn') : 'Miễn phí'}
        />
    );
}

function Row({ href, icon, title, hint, color }: { href: string; icon: React.ReactNode; title: string; hint?: string; color?: string }) {
    return (
        <Link href={href} className="flex items-center gap-3 px-4 py-3 hover:bg-surface-2/50 first:rounded-t-2xl last:rounded-b-2xl">
            <span className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${color ? 'lx-soft text-[var(--on-block)]' : 'bg-surface-2 text-muted'}`} style={color ? { background: color } : undefined}>{icon}</span>
            <span className="shrink-0 whitespace-nowrap text-sm font-medium text-ink">{title}</span>
            <span className="flex-1 min-w-0 truncate text-right text-xs text-muted">{hint}</span>
            <ChevronRight className="w-4 h-4 text-subtle" />
        </Link>
    );
}
