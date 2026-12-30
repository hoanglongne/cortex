'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useLexicaStore } from '../../store/lexicaStore';
import PlacementTest, { type TestOutcome } from '../../components/PlacementTest';
import { signedIn } from '../../lib/engagement/economy';
import PlacementResultView from '../../components/PlacementResultView';
import { retake } from '../../lib/placement/engine';
import { SectionHero } from '../../components/ui/SectionHero';
import { buttonClass } from '../../components/ui';
import { Emblem } from '../../components/brand/Emblem';
import { capture } from '../../lib/productAnalytics';

/**
 * The adaptive vocabulary test and its result (docs/LEXICA_LEVEL_TEST_DESIGN.md).
 * Open to anyone the first time, also with a level already chosen; after
 * that a new score counts only 14 days and 100 reviews after the last.
 */
export default function TestQuizPage() {
    const router = useRouter();
    const isInTest = useLexicaStore((s) => s.isInTest);
    const placements = useLexicaStore((s) => s.placements);
    const cardProgress = useLexicaStore((s) => s.cardProgress);
    const elo = useLexicaStore((s) => s.userStats.currentElo);
    const completePlacement = useLexicaStore((s) => s.completePlacement);
    const acceptRecommendedLevel = useLexicaStore((s) => s.acceptRecommendedLevel);
    const [done, setDone] = useState<{ result: TestOutcome; previous: number | null } | null>(null);
    const [gate] = useState(() => {
        const reviews = Object.values(cardProgress).reduce((n, c) => n + c.reviewCount + c.wrongCount, 0);
        return retake(placements, reviews, Date.now());
    });
    // A re-take starts from the last score; a first test from the middle of the scale.
    const [start] = useState(() => (placements.length > 0 ? elo : 1000));
    // Signed in: a verified test (the server scores it); otherwise a practice one.
    const [verify, setVerify] = useState<boolean | null>(null);
    useEffect(() => {
        let live = true;
        void signedIn().then((yes) => live && setVerify(yes));
        return () => {
            live = false;
        };
    }, []);

    useEffect(() => {
        if (!isInTest && !done) router.replace('/test');
    }, [isInTest, done, router]);

    if (done) {
        return (
            <PlacementResultView
                result={done.result}
                previous={done.previous}
                onAccept={() => {
                    capture('test_done', { level: done.result.level, questions: done.result.questions });
                    acceptRecommendedLevel();
                    router.replace('/');
                }}
                onChoose={() => router.replace('/level-select')}
            />
        );
    }
    if (!isInTest || verify === null) return null;

    if (!gate.ok) {
        return (
            <div className="min-h-screen bg-bg px-4 py-6">
                <div className="mx-auto max-w-xl">
                    <SectionHero
                        color="var(--topic-life)"
                        title="Chưa tới lúc thi lại"
                        hint={
                            <>
                                Điểm mới chỉ có ý nghĩa khi bạn đã học thêm. Còn
                                {gate.daysLeft > 0 ? ` ${gate.daysLeft} ngày` : ''}
                                {gate.daysLeft > 0 && gate.reviewsLeft > 0 ? ' và' : ''}
                                {gate.reviewsLeft > 0 ? ` ${gate.reviewsLeft} lượt ôn` : ''} nữa.
                            </>
                        }
                        back={null}
                        art={<Emblem pose="ngu" className="h-24 w-24" />}
                    >
                        <Link href="/" onClick={() => useLexicaStore.setState({ isInTest: false })} className={buttonClass('primary', 'lg', 'mt-4 w-full')}>
                            Về học tiếp
                        </Link>
                    </SectionHero>
                </div>
            </div>
        );
    }

    return (
        <PlacementTest
            start={start}
            verify={verify}
            onBack={() => {
                useLexicaStore.setState({ isInTest: false });
                router.back();
            }}
            onDone={(result) => {
                const previous = placements.length > 0 ? placements[placements.length - 1].score : null;
                completePlacement({ at: Date.now(), score: result.score, sd: result.sd, level: result.level, ...(result.code ? { code: result.code } : {}) });
                setDone({ result, previous });
            }}
        />
    );
}
