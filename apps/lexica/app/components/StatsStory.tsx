'use client';

import { motion } from 'framer-motion';
import { PartyPopper } from 'lucide-react';
import type { Story } from '../lib/statsStory';
import { DUR, EASE, SPRING } from '../lib/motion';
import { StreakBadge, WordBadge } from './brand/Art';

/** The story of Thống kê, inside the coloured top of the page: how this week went against the last, what is next, and a cheer when a milestone was just reached. */
export default function StatsStory({ story }: { story: Story }) {
    const next = story.next;
    const pct = next ? Math.min(100, Math.round((next.have / next.goal) * 100)) : 0;
    return (
        <section data-testid="stats-story" className="mt-4">
            {story.reached && (
                <motion.div initial={{ opacity: 0, scale: 0.6, rotate: -12 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} transition={SPRING.pop} className="mb-2 flex justify-center">
                    {story.reached.kind === 'streak' ? <StreakBadge days={story.reached.n} className="h-32 w-28" /> : <WordBadge words={story.reached.n} className="h-32 w-28" />}
                </motion.div>
            )}
            {story.badge && (
                <motion.p
                    data-testid="stats-badge"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={SPRING.pop}
                    className="mb-3 inline-flex items-center gap-1.5 rounded-full border-2 border-[var(--on-block)] bg-accent px-3 py-1 text-xs font-extrabold"
                >
                    <PartyPopper className="h-3.5 w-3.5" /> Vừa đạt: {story.badge}
                </motion.p>
            )}
            <h2 className="text-[26px] font-extrabold leading-[1.1] tracking-[-0.03em]" data-prose>{story.headline}</h2>
            <p className="mt-1.5 text-[15px] font-medium leading-snug">{story.sub}</p>
            {next && (
                <div className="mt-4 rounded-[18px] border-2 border-[var(--on-block)] bg-white p-3" data-testid="stats-next">
                    <div className="flex items-baseline justify-between gap-2 text-sm font-bold">
                        <p>Mốc tới: {next.label}</p>
                        <p className="shrink-0 whitespace-nowrap">
                            còn {next.left} {next.kind === 'streak' ? 'ngày' : 'từ'}
                        </p>
                    </div>
                    <div className="mt-2 h-4 overflow-hidden rounded-full border-2 border-[var(--on-block)]">
                        <motion.div className="h-full bg-[var(--on-block)]" initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: DUR.slow, ease: EASE.out }} />
                    </div>
                </div>
            )}
        </section>
    );
}
