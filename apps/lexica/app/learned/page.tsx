'use client';

import KnowUseLexica from '../components/KnowUseLexica';
import LearnerFacets from '../components/LearnerFacets';
import Link from 'next/link';
import { ChevronDown } from 'lucide-react';
import { useLexicaStore } from '../store/lexicaStore';
import { IchXi } from '../components/brand/IchXi';
import { SectionHero } from '../components/ui/SectionHero';
import { TOPIC_BLOCK } from '../lib/brand';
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
            ? { href: '/review', testid: 'fading-words', title: learnedCount > 0 ? `${fading} từ sắp quên` : `${fading} từ đã gặp`, hint: learnedCount > 0 ? 'Ôn trong 2 ngày tới để giữ chúng lại.' : 'Gặp lại một lần nữa để nhớ.', cta: 'Ôn ngay' }
            : null;
    const pct = learnedCount > 0 ? Math.round((masteredCount / learnedCount) * 100) : 0;

    return (
        <div className="min-h-screen bg-bg px-3 sm:px-4 py-5 sm:py-8 pb-24">
            {showHelp && <OnboardingModal onComplete={() => setShowHelp(false)} />}

            <div className="max-w-3xl mx-auto space-y-5">
                <SectionHero
                    color={TOPIC_BLOCK.study}
                    title="Từ của tôi"
                    back={null}
                    hint={learnedCount > 0 ? <><b className="font-extrabold">{learnedCount} từ</b>{masteredCount > 0 && ` · ${masteredCount} thành thạo (${pct}%)`}</> : fading > 0 ? 'Các từ đã gặp sẽ vào đây khi bạn nhớ được.' : 'Học xong phiên đầu, từ của bạn sẽ nằm ở đây.'}
                    art={
                        <button
                            onClick={() => {
                                click();
                                setShowHelp(true);
                            }}
                            className="lx-press h-11 w-11 rounded-full border-2 border-[var(--on-block)] bg-white text-lg font-extrabold"
                            aria-label="Hướng dẫn"
                        >
                            ?
                        </button>
                    }
                >
                    <div role="tablist" aria-label="Chế độ xem" className="mt-5 grid grid-cols-2 gap-1 rounded-2xl border-2 border-[var(--on-block)] bg-white p-1">
                        {([['words', 'Từ đã học'], ['album', 'Bộ sưu tập']] as const).map(([id, label]) => (
                            <button
                                key={id}
                                role="tab"
                                aria-selected={view === id}
                                data-testid={`view-${id}`}
                                onClick={() => { click(); setView(id); }}
                                className={`h-11 rounded-xl font-extrabold ${view === id ? 'bg-[var(--on-block)] text-white' : ''}`}
                            >
                                {label}
                            </button>
                        ))}
                    </div>
                </SectionHero>

                {view === 'album' ? <AlbumView /> : (
                <>

                {next && (
                    <Link
                        href={next.href}
                        onClick={() => buttonPress()}
                        data-testid={next.testid}
                        className="lx-hard lx-press relative flex h-[124px] flex-col justify-center overflow-hidden rounded-[24px] px-[18px] pr-32 text-[var(--on-block)]"
                        style={{ background: hard.length > 0 ? TOPIC_BLOCK.food : TOPIC_BLOCK.people }}
                    >
                        <span className="text-[26px] font-extrabold leading-none tracking-[-0.03em]">{next.title}</span>
                        <span className="mt-1.5 text-sm font-medium leading-snug" data-prose>{next.hint}</span>
                        <span className="mt-2 text-[15px] font-extrabold underline decoration-2 underline-offset-4">{next.cta}</span>
                        <IchXi pose="nghi" className="pointer-events-none absolute -bottom-7 -right-4 h-32 w-32" />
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
