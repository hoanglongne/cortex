'use client';

import { useEffect, useState } from 'react';
import { getMyBuddies } from '../lib/buddy';
import { anonStatus, asPartner } from '../lib/anon';

export interface Partner {
    id: string;
    name: string;
}

/** The people I can send a quiz or a race to: my buddies, and my anonymous buddy (by handle) if I have one. Null while loading. */
export function usePartners(userId: string | undefined): Partner[] | null {
    const [list, setList] = useState<Partner[] | null>(null);
    useEffect(() => {
        if (!userId) return;
        let live = true;
        Promise.allSettled([getMyBuddies(userId), anonStatus()]).then(([b, a]) => {
            if (!live) return;
            const buddies = b.status === 'fulfilled' ? b.value.map((x) => ({ id: x.id, name: x.nickname })) : [];
            const anon = a.status === 'fulfilled' && a.value.state === 'paired' ? [asPartner(a.value.pair)] : [];
            setList([...buddies, ...anon]);
        });
        return () => {
            live = false;
        };
    }, [userId]);
    return userId ? list : [];
}
