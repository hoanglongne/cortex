'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import { usePathname } from 'next/navigation';
import { loadCoreDeck, loadStarterDeck, useDeckReady, useStarterReady } from '../lib/content/repository';
import { useLexicaStore } from '../store/lexicaStore';

const noopSubscribe = () => () => {};

/** Pages a new learner sees first: they show with the starter cards, before the whole deck. */
const STARTER_PAGES = new Set(['/', '/onboarding']);

/** Whether this browser has a learner past onboarding (read before the store is set up). */
function returningLearner(): boolean {
    try {
        return JSON.parse(localStorage.getItem('lexica-storage') ?? 'null')?.state?.hasSeenOnboarding === true;
    } catch {
        return false;
    }
}

// Start fetching as soon as this code runs in the browser, not after React has hydrated the
// page (a useEffect would wait for that): the two then happen side by side. A returning
// learner needs the whole deck (reviews hold cards of every level); a new one first gets the
// few starter cards, and the whole deck right after, so it does not compete with the page.
if (typeof window !== 'undefined') {
    if (returningLearner()) void loadCoreDeck().catch(() => {});
    else void loadStarterDeck().catch(() => {}).finally(() => void loadCoreDeck().catch(() => {}));
}

/**
 * Lexica's state lives in localStorage (zustand persist), which the server
 * can't read. Server HTML was rendered from an empty store and then
 * mismatched the client ("Hydration failed" on /learned and similar).
 * Render the app only on the client, after the store is hydrated, so the
 * first paint is already the user's real data.
 *
 * It also waits for the IELTS deck, which loads as a file of its own
 * (lib/content/repository.ts, issue #178), so everything inside can read
 * cards synchronously as before. A new learner's first pages wait only for
 * the starter cards.
 */
export default function HydrationGate({ children }: { children: React.ReactNode }) {
    // false during SSR and the hydration pass, true right after on the client
    const isClient = useSyncExternalStore(noopSubscribe, () => true, () => false);
    const deckReady = useDeckReady();
    const starterReady = useStarterReady();
    const isNew = !useLexicaStore((s) => s.hasSeenOnboarding);
    const pathname = usePathname();
    const ready = deckReady || (starterReady && isNew && STARTER_PAGES.has(pathname));
    const [failed, setFailed] = useState(false);

    useEffect(() => {
        loadCoreDeck().catch(() => setFailed(true));
    }, []);

    if (isClient && failed && !ready) {
        return (
            <div className="min-h-dvh bg-bg flex items-center justify-center px-6 text-center">
                <div className="space-y-3">
                    <p className="text-ink font-semibold">Chưa tải được bộ thẻ</p>
                    <p className="text-sm text-muted">Kiểm tra mạng rồi thử lại.</p>
                    <button
                        className="lx-hard lx-press h-11 px-5 rounded-xl bg-accent text-on-accent font-bold"
                        onClick={() => {
                            setFailed(false);
                            loadCoreDeck().catch(() => setFailed(true));
                        }}
                    >
                        Thử lại
                    </button>
                </div>
            </div>
        );
    }
    if (!isClient || !ready) return <div className="min-h-dvh bg-bg" aria-busy="true" />;
    return <>{children}</>;
}
