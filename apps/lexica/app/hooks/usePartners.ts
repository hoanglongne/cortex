'use client';

import { useEffect, useState } from 'react';
import { getMyBuddies } from '../lib/buddy';

export interface Partner {
    id: string;
    name: string;
}

/** The people I can send a quiz or a race to: my buddies. Null while loading. */
export function usePartners(userId: string | undefined): Partner[] | null {
    const [list, setList] = useState<Partner[] | null>(null);
    useEffect(() => {
        if (!userId) return;
        let live = true;
        getMyBuddies(userId).then(
            (b) => live && setList(b.map((x) => ({ id: x.id, name: x.nickname }))),
            () => live && setList([]),
        );
        return () => {
            live = false;
        };
    }, [userId]);
    return userId ? list : [];
}
