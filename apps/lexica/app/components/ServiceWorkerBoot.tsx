'use client';

import { useEffect } from 'react';
import { canUseServiceWorker, keepFirstVisit, readyServiceWorker } from '../lib/serviceWorker';

/** Starts the service worker once the page has settled, so it never competes with the first screen. */
export default function ServiceWorkerBoot() {
    useEffect(() => {
        if (!canUseServiceWorker()) return;
        const t = setTimeout(() => {
            void readyServiceWorker().then((reg) => (reg ? keepFirstVisit() : undefined)).catch(() => undefined);
        }, 5000);
        return () => clearTimeout(t);
    }, []);
    return null;
}
