'use client';

import { useRouter } from 'next/navigation';
import MoreList from '../components/MoreList';
import { ScreenTitle } from '../components/ui/BlockTile';
import { useLexicaStore } from '../store/lexicaStore';

/** "Luyện": every single practice, for after today's session or for one thing only. */
export default function PracticePage() {
    const router = useRouter();
    return (
        <div className="min-h-screen bg-bg px-4 py-5">
            <div className="mx-auto max-w-xl space-y-4 lg:max-w-4xl">
                <ScreenTitle>Luyện</ScreenTitle>
                <MoreList
                    onLearnMore={() => {
                        // The Drop's cards in a free swipe session on Home.
                        useLexicaStore.getState().loadNewDeck();
                        router.push('/?swipe=1');
                    }}
                />
            </div>
        </div>
    );
}
