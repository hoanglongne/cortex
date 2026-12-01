'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { useLexicaStore } from '../store/lexicaStore';
import OnboardingModal from '../components/OnboardingModal';
import TryFirst from '../components/TryFirst';
import { readBranchPick } from '../lib/journey/branchPick';
import { localDate } from '../lib/engagement/ghost';
import { capture } from '../lib/productAnalytics';

export default function OnboardingPage() {
    const router = useRouter();
    const hasSeenOnboarding = useLexicaStore(state => state.hasSeenOnboarding);
    const completeOnboarding = useLexicaStore(state => state.completeOnboarding);
    // Issue #146: one real card before the welcome steps.
    const [tried, setTried] = useState(false);

    // Set while finishing, so the "already seen" redirect below does not send the learner Home instead of to the first session.
    const finishing = useRef(false);

    // Redirect if already seen onboarding
    useEffect(() => {
        if (hasSeenOnboarding && !finishing.current) {
            router.replace('/');
        }
    }, [hasSeenOnboarding, router]);

    // First run: no level test and no path screen before the first session.
    // The learner starts at the beginner level with the branch they picked
    // (Giao tiếp when they skipped it) at 10 words a day. The level test is
    // offered after the first session (Today recap), and the pace is on Home.
    const handleComplete = () => {
        finishing.current = true;
        completeOnboarding();
        const store = useLexicaStore.getState();
        const branch = readBranchPick() ?? 'talk';
        store.skipToManual();
        store.setPath({ branch, pace: 10, level: 'beginner', startDate: localDate(), seen: [] });
        capture('path_start', { branch, pace: 10, level: 'beginner', branch_asked: false, next_path: false, auto: true });
        router.replace('/today');
    };

    if (hasSeenOnboarding) {
        return null;
    }

    if (!tried) return <TryFirst onDone={() => setTried(true)} />;
    return <OnboardingModal firstTime onComplete={handleComplete} />;
}
