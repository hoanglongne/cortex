'use client';

import { useRouter } from 'next/navigation';
import { useLexicaStore } from '../store/lexicaStore';
import LevelSelector from '../components/LevelSelector';
import { DifficultyLevel } from '../types/vocab';

export default function LevelSelectPage() {
    const router = useRouter();
    const selectedLevel = useLexicaStore(state => state.selectedLevel);
    const setSelectedLevel = useLexicaStore(state => state.setSelectedLevel);

    const handleSelectLevel = (level: DifficultyLevel | 'all') => {
        setSelectedLevel(level);
        router.push('/');
    };

    return (
        <div className="min-h-screen bg-bg px-4 py-6">
            <LevelSelector onSelect={handleSelectLevel} currentLevel={selectedLevel} />
        </div>
    );
}
