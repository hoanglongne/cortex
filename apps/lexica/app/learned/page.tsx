'use client';

import KnowUseLexica from '../components/KnowUseLexica';
import LearnerFacets from '../components/LearnerFacets';
import Link from 'next/link';
import { BookOpen, Trophy, Save, Sparkles, Swords, ChevronDown } from 'lucide-react';
import { useLexicaStore } from '../store/lexicaStore';
import LearnedWordsList from '../components/LearnedWordsList';
import KnownWordsList from '../components/KnownWordsList';
import OnboardingModal from '../components/OnboardingModal';
import { Suspense, useState, useMemo } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import AlbumView from '../components/AlbumView';
import { useSoundEffects } from '../hooks/useSoundEffects';
import { getCard } from '../lib/content/repository';
import { hardWords } from '../lib/engagement/hard';
import { learnedFocus } from '../lib/engagement/learnedFocus';

export default function LearnedPage() {
    return (
        <Suspense fallback={null}>
            <LearnedContent />
        </Suspense>
    );
}

function LearnedContent() {
    const router = useRouter();
    const view: 'words' | 'album' = useSearchParams().get('view') === 'album' ? 'album' : 'words';
    const setView = (v: 'words' | 'album') => router.replace(v === 'album' ? '/learned?view=album' : '/learned', { scroll: false });
    const [showHelp, setShowHelp] = useState(false);
    const [showStats, setShowStats] = useState(false);
    const { buttonPress, click } = useSoundEffects();
    const learnedCount = useLexicaStore(state => state.learnedWords.size);
    const masteredCount = useLexicaStore(state => state.getMasteredWordsCount());
    const cardProgress = useLexicaStore(state => state.cardProgress);
    const hard = useMemo(() => hardWords(cardProgress), [cardProgress]);

    // Words due now or within two days: the ones about to slip.
    const [now] = useState(() => Date.now());
    const fading = useMemo(() => Object.values(cardProgress).filter((p) => p.state !== 'mastered' && p.nextReviewAt <= now + 2 * 86_400_000).length, [cardProgress, now]);

    const focus = learnedFocus(hard.length, fading);

    return (
        <div className="min-h-screen bg-bg px-3 sm:px-4 py-6 sm:py-8 pb-20">
            {showHelp && (
                <OnboardingModal onComplete={() => setShowHelp(false)} />
            )}
            {/* Help Button */}
            <button
                onClick={() => {
                    click();
                    setShowHelp(true);
                }}
                className="fixed bottom-24 lg:bottom-5 right-5 z-50 w-8 h-8 rounded-full bg-surface-2 border border-line-strong hover:border-ink hover:bg-surface-3 transition-colors flex items-center justify-center text-muted hover:text-accent text-sm font-bold"
                aria-label="Hướng dẫn"
            >
                ?
            </button>
            {/* Header */}
            <div className="max-w-5xl mx-auto mb-8">
                <Link
                    href="/"
                    className="inline-flex items-center gap-2 text-muted hover:text-accent transition-colors mb-6 group"
                >
                    <span className="group-hover:-translate-x-1 transition-transform">←</span>
                    <span>Quay lại trang chính</span>
                </Link>

                <div className="text-center mb-4 sm:mb-6">
                    <div className="flex items-center justify-center gap-2.5 mb-2">
                        <BookOpen className="w-6 sm:w-7 h-6 sm:h-7 text-accent" />
                        <h1 className="text-2xl sm:text-3xl font-bold text-ink">Từ của tôi</h1>
                    </div>
                    <p className="text-sm text-muted">
                        <span className="text-ink font-bold">{learnedCount}</span> từ đã học ·{' '}
                        <span className="text-warning font-bold inline-flex items-center gap-1">{masteredCount}<Trophy className="w-3.5 h-3.5" /></span> thành thạo
                        {learnedCount > 0 && <span className="text-accent font-mono"> ({Math.round((masteredCount / learnedCount) * 100)}%)</span>}
                    </p>
                </div>
            </div>

            <div role="tablist" aria-label="Chế độ xem" className="max-w-5xl mx-auto mb-6 grid grid-cols-2 gap-1 rounded-xl bg-surface p-1">
                {([['words', 'Từ đã học'], ['album', 'Bộ sưu tập']] as const).map(([id, label]) => (
                    <button
                        key={id}
                        role="tab"
                        aria-selected={view === id}
                        data-testid={`view-${id}`}
                        onClick={() => { click(); setView(id); }}
                        className={`h-11 rounded-lg text-sm font-semibold transition-colors ${view === id ? 'bg-bg text-ink' : 'text-muted hover:text-ink'}`}
                    >
                        {label}
                    </button>
                ))}
            </div>

            {view === 'album' ? <AlbumView /> : (
            <>
            {/* Từ khó của bạn: words this learner keeps missing */}
            {hard.length > 0 && (
                <div className="max-w-5xl mx-auto mb-6 sm:mb-8 rounded-xl border border-warning/40 bg-warning/5 p-4">
                    <div className="flex items-center gap-2">
                        <Swords className="w-5 h-5 text-warning" />
                        <h2 className="text-base font-bold text-ink">Từ khó của bạn</h2>
                        <span className="ml-auto font-mono text-xs text-muted">{hard.length} từ</span>
                    </div>
                    <p className="mt-1 text-xs text-muted">Những từ bạn hay quên. Chúng sẽ quay lại sớm hơn cho tới khi bạn nhớ chắc.</p>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                        {hard.slice(0, 8).map(p => (
                            <span key={p.cardId} className="lx-soft px-2.5 py-1 rounded-lg bg-surface text-sm text-ink lowercase">
                                {getCard(p.cardId)?.word ?? p.cardId}
                                <span className="ml-1.5 font-mono text-[10px] text-warning">×{p.wrongCount}</span>
                            </span>
                        ))}
                        {hard.length > 8 && <span className="px-2 py-1 text-xs text-muted">+{hard.length - 8}</span>}
                    </div>
                    <Link
                        href="/review?hard=1"
                        onClick={() => buttonPress()}
                        className="mt-3 w-full h-11 rounded-xl bg-warning text-bg font-bold text-sm flex items-center justify-center gap-2 active:scale-[0.98] transition"
                    >
                        Ôn {hard.length} từ khó ngay
                    </Link>
                </div>
            )}

            {focus === 'fading' && (
                <Link
                    href="/review"
                    onClick={() => buttonPress()}
                    data-testid="fading-words"
                    className="max-w-5xl mx-auto mb-6 sm:mb-8 flex items-center justify-between gap-3 rounded-xl border border-accent/40 bg-accent/5 p-4"
                >
                    <div>
                        <p className="text-ink font-semibold text-sm">{fading} từ sắp quên</p>
                        <p className="text-muted text-xs">Ôn trong 2 ngày tới để giữ chúng lại</p>
                    </div>
                    <span className="text-accent text-sm font-semibold">Ôn ngay →</span>
                </Link>
            )}

            {/* Vocabulary Warehouse Section */}
            <div id="vocabulary-section" className="max-w-5xl mx-auto mb-6 sm:mb-8">
                <h2 className="text-base sm:text-lg font-bold text-ink mb-3 sm:mb-4 flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-accent" />
                    Kho từ vựng
                </h2>

                {/* Learned Words List */}
                <LearnedWordsList />
                <KnownWordsList />
            </div>

            {/* Detailed stats: kept, but folded away from the first screen */}
            <div className="max-w-5xl mx-auto mb-6 sm:mb-8">
                <button
                    onClick={() => setShowStats((o) => !o)}
                    aria-expanded={showStats}
                    data-testid="stats-toggle"
                    className="lx-soft w-full h-12 px-4 rounded-xl bg-surface flex items-center justify-between text-sm font-medium text-ink"
                >
                    Thống kê chi tiết (Biết – Dùng, bốn tầng của từ)
                    <ChevronDown className={`w-4 h-4 text-muted transition-transform ${showStats ? 'rotate-180' : ''}`} />
                </button>
                {showStats && (
                    <div className="mt-4">
                        <KnowUseLexica />
                        <LearnerFacets />
                    </div>
                )}
            </div>

            </>
            )}

            {/* Footer Info */}
            <div className="max-w-5xl mx-auto mt-12 text-center space-y-2">
                <p className="text-xs text-muted flex items-center justify-center gap-1.5">
                    <Save className="w-3.5 h-3.5" />
                    Từ của bạn được lưu trên máy này
                </p>
                <p className="text-xs text-subtle flex items-center justify-center gap-1.5">
                    Mỗi ngày bạn học, bộ não sẽ mạnh hơn một chút
                    <Sparkles className="w-3.5 h-3.5" />
                </p>
            </div>




        </div>
    );
}
