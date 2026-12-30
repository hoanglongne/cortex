'use client';

import { useMemo, useState } from 'react';
import { SOUND_LABEL } from '@cortex/classroom-lexica';
import { useLexicaStore } from '../../store/lexicaStore';
import { localDate } from '../../lib/engagement/ghost';
import { improved, practiceSuggestion, weakSounds } from '../../lib/pronunciation/soundLog';
import type { ErrorKind } from '../../lib/pronunciation/pairs';
import { pairsForLearner } from '../../lib/pronunciation/compare';
import { TOPIC_BLOCK } from '../../lib/brand';
import { BlockSection } from '../ui/BlockSection';
import MouthCompare from './MouthCompare';

const TREND = { better: 'đỡ hơn tuần trước', same: 'như tuần trước', worse: 'nhiều hơn tuần trước' } as const;

/**
 * "Âm hay sai" (docs/LEXICA_PRONUNCIATION_DESIGN.md, 7.1–7.2): the sound
 * groups the app heard off most in 14 days, their trend, a word of praise
 * when one got clearly better, and the 2-minute practice for the worst.
 */
export default function SoundBook({ onPractice }: { onPractice: (kind: ErrorKind) => void }) {
    const log = useLexicaStore((s) => s.soundLog);
    const [today] = useState(() => localDate());
    const weak = useMemo(() => weakSounds(log ?? {}, today), [log, today]);
    const better = useMemo(() => improved(log ?? {}, today), [log, today]);
    const suggest = useMemo(() => practiceSuggestion(log ?? {}, today), [log, today]);
    const pairs = useMemo(() => pairsForLearner(weak.map((w) => w.kind)).filter((p) => p.kind && weak.some((w) => w.kind === p.kind)), [weak]);
    const [pairAt, setPairAt] = useState(0);
    if (weak.length === 0 && better.length === 0) return null;
    const pair = pairs.length ? pairs[pairAt % pairs.length] : null;
    return (
        <BlockSection data-testid="sound-book" color={TOPIC_BLOCK.social} title="Âm hay sai" aside="14 ngày qua">
            {better.length > 0 && <p className="font-bold text-ink">“{SOUND_LABEL[better[0]]}” của bạn rõ hơn hẳn tuần trước. Giữ nhé!</p>}
            <ul className="mt-3 space-y-3">
                {weak.map((w) => (
                    <li key={w.kind}>
                        <div className="flex items-baseline justify-between gap-3 text-sm">
                            <span className="text-base font-extrabold text-ink">{SOUND_LABEL[w.kind]}</span>
                            <span className="text-muted shrink-0">
                                {w.misses}/{w.tries} lần chưa rõ
                            </span>
                        </div>
                        <div className="mt-1.5 h-3.5 overflow-hidden rounded-full border-2 border-[var(--outline)] bg-surface">
                            <div className="h-full bg-warning" style={{ width: `${Math.round((w.misses / w.tries) * 100)}%` }} />
                        </div>
                        {w.trend && <p className={`mt-1 text-sm ${w.trend === 'better' ? 'font-bold text-ink' : 'text-muted'}`}>{TREND[w.trend]}</p>}
                    </li>
                ))}
            </ul>
            {suggest && (
                <button onClick={() => onPractice(suggest)} className="lx-hard lx-press mt-4 min-h-12 w-full rounded-2xl bg-accent px-4 font-extrabold text-on-accent">
                    Luyện 2 phút: {SOUND_LABEL[suggest]}
                </button>
            )}
            {pair && (
                <div className="mt-4 space-y-2">
                    <div className="flex items-center justify-between">
                        <p className="text-sm font-semibold text-ink">So sánh khẩu hình</p>
                        {pairs.length > 1 && (
                            <button type="button" onClick={() => setPairAt((i) => i + 1)} className="text-sm font-bold text-ink underline underline-offset-4">
                                Cặp khác ({(pairAt % pairs.length) + 1}/{pairs.length})
                            </button>
                        )}
                    </div>
                    <MouthCompare pair={pair} />
                </div>
            )}
            <p className="mt-3 text-xs text-subtle">Đếm theo những lần máy nghe chưa rõ, nên chỉ là ước lượng.</p>
        </BlockSection>
    );
}
