'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useLexicaStore } from '../store/lexicaStore';
import OnboardingModal from './OnboardingModal';
import TryFirst from './TryFirst';
import { readBranchPick } from '../lib/journey/branchPick';
import { localDate } from '../lib/engagement/ghost';
import { capture } from '../lib/productAnalytics';

/**
 * A new learner's first minutes: one real card (#146), then the two choices
 * (branch, persona), then straight to the first session. Shown at / for someone new, so the first
 * card appears without a second page load (#178), and at /onboarding.
 */
export default function OnboardingFlow() {
    const router = useRouter();
    const completeOnboarding = useLexicaStore((state) => state.completeOnboarding);
    const [tried, setTried] = useState(false);

    if (!tried) return <TryFirst onDone={() => setTried(true)} />;
    return (
        <OnboardingModal
            firstTime
            onComplete={() => {
                // No level test or path screen before the first session: beginner, the picked branch
                // (Giao tiếp by default), 10 words a day. The test is offered after the first session.
                completeOnboarding();
                const store = useLexicaStore.getState();
                const branch = readBranchPick() ?? 'talk';
                store.skipToManual();
                store.setPath({ branch, pace: 10, level: 'beginner', startDate: localDate(), seen: [] });
                capture('path_start', { branch, pace: 10, level: 'beginner', branch_asked: false, next_path: false, auto: true });
                router.replace('/today');
            }}
        />
    );
}
