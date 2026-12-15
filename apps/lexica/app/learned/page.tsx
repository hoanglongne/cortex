'use client';

import KnowUseLexica from '../components/KnowUseLexica';
import LearnerFacets from '../components/LearnerFacets';
import Link from 'next/link';
import { ChevronDown, Trophy } from 'lucide-react';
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
    const { buttonPress, click } = useSoundEffects();
    const learnedCount = useLexicaStore(state => state.learnedWords.size);
    const masteredCount = useLexicaStore(state => state.getMasteredWordsCount());
    const cardProgress = useLexicaStore(state => state.cardProgress);
    const hard = useMemo(() => hardWords(cardProgress), [cardProgress]);

    // Words due now or within two days: the ones about to slip.
    const [now] = useState(() => Date.now());
    const fading = useMemo(() => Object.values(cardProgress).filter((p) => p.state !== 'mastered' && p.nextReviewAt <= now + 2 * 86_400_000).length, [cardProgress, now]);

    // One main thing at the top: the most urgent way to use the words
    const next = hard.length > 0
        ? { href: '/review?hard=1', testid: 'hard-words', title: `${hard.length} từ khó`, hint: 'Những từ bạn hay quên. Ôn để nhớ chắc.', cta: 'Ôn ngay' }
        : fading > 0
            ? { href: '/review', testid: 'fading-words', title: `${fading} từ sắp quên`, hint: 'Ôn trong 2 ngày tới để giữ chúng lại.', cta: 'Ôn ngay' }
            : null;
    const pct = learnedCount > 0 ? Math.round((masteredCount / learnedCount) * 100) : 0;

    return (
        <div className="min-h-screen bg-bg px-3 sm:px-4 py-5 sm:py-8 pb-24">
            {showHelp && <OnboardingModal onComplete={() => setShowHelp(false)} />}

            <div className="max-w-3xl mx-auto space-y-5">
                <header>
                    <Link href="/" className="inline-flex items-center gap-2 text-sm text-muted hover:text-accent transition-colors mb-3">
                        <span aria-hidden>←</span> Trang chính
                    </Link>
                    <div className="flex items-center justify-between gap-3">
                        <h1 className="font-display text-3xl font-extrabold text-ink">Từ của tôi</h1>
                        <button
                            onClick={() => {
                                click();
                                setShowHelp(true);
                            }}
                            className="h-9 w-9 shrink-0 rounded-full border border-line-strong text-sm font-bold text-muted transition-colors hover:border-ink hover:text-accent"
                            aria-label="Hướng dẫn"
                        >
                            ?
                        </button>
                    </div>
                    <p className="mt-1 text-sm text-muted">
                        {learnedCount} từ
                        {masteredCount > 0 && <> · <span className="inline-flex items-center gap-1 text-warning"><Trophy className="w-3.5 h-3.5" />{masteredCount} thành thạo ({pct}%)</span></>}
                    </p>
                </header>

                <div role="tablist" aria-label="Chế độ xem" className="grid grid-cols-2 gap-1 rounded-xl bg-surface p-1">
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

                {next && (
                    <Link
                        href={next.href}
                        onClick={() => buttonPress()}
                        data-testid={next.testid}
                        className="lx-hard flex items-center justify-between gap-3 rounded-[18px] bg-surface p-4 active:scale-[0.99] transition"
                    >
                        <span className="min-w-0">
                            <span className="block font-display text-lg font-extrabold text-ink">{next.title}</span>
                            <span className="block text-sm text-muted">{next.hint}</span>
                        </span>
                        <span className="shrink-0 rounded-xl bg-warning px-4 py-2 text-sm font-bold text-bg">{next.cta}</span>
                    </Link>
                )}

                <section id="vocabulary-section" className="space-y-4">
                    <LearnedWordsList />
                    <KnownWordsList />
                </section>

                {learnedCount > 0 && (
                <details className="lx-soft group rounded-[18px] bg-surface" data-testid="learned-more">
                    <summary className="flex h-12 cursor-pointer list-none items-center justify-between px-4 text-sm font-medium text-ink">
                        Thống kê thêm
                        <ChevronDown className="w-4 h-4 text-muted transition-transform group-open:rotate-180" />
                    </summary>
                    <div className="space-y-4 p-3">
                        <KnowUseLexica />
                        <LearnerFacets />
                        {hard.length > 0 && (
                            <div className="flex flex-wrap gap-1.5">
                                {hard.slice(0, 8).map((p) => (
                                    <span key={p.cardId} className="px-2.5 py-1 rounded-lg bg-surface-2 text-sm text-ink lowercase">
                                        {getCard(p.cardId)?.word ?? p.cardId}
                                        <span className="ml-1.5 font-mono text-[10px] text-warning">×{p.wrongCount}</span>
                                    </span>
                                ))}
                            </div>
                        )}
                    </div>
                </details>
                )}
                </>
                )}
            </div>
        </div>
    );
}
