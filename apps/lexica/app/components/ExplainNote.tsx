'use client';

import { useState } from 'react';
import { MessageSquareText } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { resetExplainBox, useExplainBox } from '../hooks/useExplainBox';
import { explainFor, explainRate } from '../lib/explain';
import { capture } from '../lib/productAnalytics';

/**
 * What a buddy wrote to explain this word (issue #281), under the answer when I
 * review it again, with a way to say if it helped. Nothing shows without one.
 */
export default function ExplainNote({ cardId }: { cardId: string }) {
    const { user } = useAuth();
    const box = useExplainBox(Boolean(user));
    const [rated, setRated] = useState<boolean | null>(null);
    const e = explainFor(box, cardId);
    if (!e) return null;
    const helpful = rated ?? e.helpful;

    const rate = (value: boolean) => {
        setRated(value);
        capture('buddy_explain_helpful', { helpful: value, where: 'review' });
        void explainRate(e.id, value).then(resetExplainBox, () => undefined);
    };
    return (
        <div data-testid="explain-note" className="mb-2 rounded-lg bg-surface-2 p-2.5 text-xs">
            <p className="flex items-start gap-1.5 text-ink-2">
                <MessageSquareText className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" />
                <span>
                    <b className="text-ink">{e.from_name ?? 'Bạn học'}:</b> {e.body}
                </span>
            </p>
            {helpful === null ? (
                <span className="mt-1.5 flex gap-2">
                    <button onClick={() => rate(true)} className="h-7 rounded-md border border-line px-2.5 text-ink-2">
                        Dễ hiểu
                    </button>
                    <button onClick={() => rate(false)} className="h-7 rounded-md border border-line px-2.5 text-ink-2">
                        Chưa rõ
                    </button>
                </span>
            ) : (
                <span className="mt-1 block text-muted">{helpful ? 'Bạn thấy dễ hiểu.' : 'Bạn thấy chưa rõ.'}</span>
            )}
        </div>
    );
}
