'use client';

import { motion } from 'framer-motion';
import { ArrowDown, ArrowUp, Equal, Flame, PartyPopper, Sprout } from 'lucide-react';
import type { Story } from '../lib/statsStory';
import { DUR, EASE, SPRING } from '../lib/motion';
import { CountUp } from './Motion';
import { StreakBadge, WordBadge } from './brand/Art';

const ICON = { up: ArrowUp, steady: Equal, down: ArrowDown, quiet: Sprout, start: Sprout } as const;

/** The top card of Thống kê: how this week went against the last, what is next, and a cheer when a milestone was just reached. */
export default function StatsStory({ story }: { story: Story }) {
    const Icon = ICON[story.tone];
    const next = story.next;
    const pct = next ? Math.min(100, Math.round((next.have / next.goal) * 100)) : 0;
    return (
        <section data-testid="stats-story" className="lx-hard rounded-[18px] bg-surface p-4">
            {story.badge && (
                <motion.p
                    data-testid="stats-badge"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={SPRING.pop}
                    className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-accent px-3 py-1 text-xs font-bold text-bg"
                >
                    <PartyPopper className="h-3.5 w-3.5" /> Vừa đạt mốc: {story.badge}
                </motion.p>
            )}
            {story.reached && (
                <motion.div initial={{ opacity: 0, scale: 0.6, rotate: -12 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} transition={SPRING.pop} className="mb-2 flex justify-center">
                    {story.reached.kind === 'streak' ? <StreakBadge days={story.reached.n} className="h-32 w-28" /> : <WordBadge words={story.reached.n} className="h-32 w-28" />}
                </motion.div>
            )}
            <div className="flex items-start gap-3">
                <span className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${story.tone === 'up' ? 'bg-accent text-bg' : 'bg-surface-2 text-ink-2'}`}>
                    <Icon className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                    <h2 className="font-display text-xl font-extrabold leading-snug text-ink">{story.headline}</h2>
                    <p className="mt-1 text-sm text-muted">{story.sub}</p>
                </div>
            </div>
            {next && (
                <div className="mt-4" data-testid="stats-next">
                    <div className="flex items-baseline justify-between gap-2 text-sm">
                        <p className="flex items-center gap-1.5 font-medium text-ink">
                            {next.kind === 'streak' && <Flame className="h-4 w-4 text-warning" />}
                            Mốc tiếp theo: {next.label}
                        </p>
                        <p className="font-mono text-xs text-muted">
                            <CountUp to={next.have} />/{next.goal}
                        </p>
                    </div>
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-surface-2">
                        <motion.div className="h-full rounded-full bg-accent" initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: DUR.slow, ease: EASE.out }} />
                    </div>
                    <p className="mt-1.5 text-xs text-muted">Còn {next.left} {next.kind === 'streak' ? 'ngày' : 'từ'}.</p>
                </div>
            )}
        </section>
    );
}
