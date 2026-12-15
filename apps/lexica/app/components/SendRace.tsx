'use client';

import { useState } from 'react';
import { Loader2, Send } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { usePartners } from '../hooks/usePartners';
import { loadLastRace, raceSend } from '../lib/race';
import { localDate } from '../lib/engagement/ghost';
import { capture } from '../lib/productAnalytics';

/**
 * Under the review summary (issue #279): send this session to a buddy, who
 * plays the same questions and sees my answers run alongside theirs.
 * Shown only when signed in, with someone to send to, and 5+ multiple-choice questions.
 */
export default function SendRace() {
    const { user } = useAuth();
    const partners = usePartners(user?.id);
    const [run] = useState(() => (typeof window === 'undefined' ? null : loadLastRace(localDate())));
    const [busy, setBusy] = useState<string | null>(null);
    const [sentTo, setSentTo] = useState<string[]>([]);
    const [error, setError] = useState('');
    if (!user || !run || !partners || partners.length === 0) return null;

    const send = async (id: string, name: string) => {
        setBusy(id);
        setError('');
        try {
            await raceSend(id, run);
            capture('buddy_race_sent', { questions: run.questions.length });
            setSentTo((s) => [...s, name]);
        } catch (e) {
            setError(e instanceof Error ? e.message : String(e));
        } finally {
            setBusy(null);
        }
    };

    return (
        <section data-testid="send-race" className="lx-soft mb-5 rounded-xl bg-surface-2 p-4">
            <p className="flex items-center gap-2 text-sm font-semibold text-ink">
                <Send className="h-4 w-4 text-accent" /> Đua với bạn học
            </p>
            <p className="mt-1 text-xs text-muted">
                Gửi {run.questions.length} câu vừa rồi. Bạn ấy chơi lại cùng bộ câu và thấy bạn chạy song song.
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
                {partners.map((p) => {
                    const done = sentTo.includes(p.name);
                    return (
                        <button
                            key={p.id}
                            onClick={() => void send(p.id, p.name)}
                            disabled={busy !== null || done}
                            className="lx-press flex h-9 items-center gap-1.5 rounded-lg border border-line px-3 text-sm text-ink-2 disabled:opacity-60"
                        >
                            {busy === p.id && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                            {done ? `Đã gửi ${p.name}` : p.name}
                        </button>
                    );
                })}
            </div>
            {error && <p className="mt-2 text-xs text-danger">{error}</p>}
        </section>
    );
}
