'use client';

import { useRouter } from 'next/navigation';
import { useLexicaStore } from '../store/lexicaStore';
import LevelTestWelcome from '../components/LevelTestWelcome';
import { capture } from '../lib/productAnalytics';

export default function TestPage() {
    const router = useRouter();
    const selectedLevel = useLexicaStore(state => state.selectedLevel);
    const startTest = useLexicaStore(state => state.startTest);
    
    const handleStartTest = () => {
        capture('test_start', {});
        startTest();
        router.push('/test/quiz');
    };

    const handleSkipToManual = () => {
        const skipToManual = useLexicaStore.getState().skipToManual;
        capture('test_skip', {});
        skipToManual(); // Set hasSeenWelcome: true to prevent redirect loop
        router.push('/level-select');
    };

    return (
        <div className="min-h-screen bg-bg px-4 py-6">
            <LevelTestWelcome onStartTest={handleStartTest} onSkipToManual={handleSkipToManual} hasLevel={selectedLevel !== null} />
        </div>
    );
}
