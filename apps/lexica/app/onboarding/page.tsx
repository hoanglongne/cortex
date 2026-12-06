'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useLexicaStore } from '../store/lexicaStore';
import OnboardingFlow from '../components/OnboardingFlow';

/** The onboarding at its own address (old links, tests); someone new at / sees the same flow there. */
export default function OnboardingPage() {
    const router = useRouter();
    const hasSeenOnboarding = useLexicaStore((state) => state.hasSeenOnboarding);

    // Only someone who had already finished is sent Home; finishing here must reach /today, not /.
    const [seenAtMount] = useState(hasSeenOnboarding);
    useEffect(() => {
        if (seenAtMount) router.replace('/');
    }, [router, seenAtMount]);

    if (seenAtMount) return null;
    return <OnboardingFlow />;
}
