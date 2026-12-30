'use client';

import { useEffect, useMemo, useState } from 'react';
import { useLexicaStore } from '../store/lexicaStore';
import { pickReads, readIds, withCards, type Read, type ReadText } from '../lib/dial/reads';

/** The ready texts in today's order. The order holds while the page is open; the ones read go last next time. */
export function useReads(): Read[] {
    const learned = useLexicaStore((s) => s.learnedWords);
    const [data, setData] = useState<{ all: Read[]; read: string[]; day: number } | null>(null);
    useEffect(() => {
        let on = true;
        fetch('/deck/reads.json')
            .then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json() as Promise<{ reads: ReadText[] }>; })
            .then((x) => { if (on) setData({ all: withCards(x.reads), read: readIds(), day: Math.floor(Date.now() / 86_400_000) }); })
            .catch(() => { /* offline on the first visit: the page still takes a paste */ });
        return () => { on = false; };
    }, []);
    return useMemo(() => (data ? pickReads(data.all, learned, data.read, data.day) : []), [data, learned]);
}
