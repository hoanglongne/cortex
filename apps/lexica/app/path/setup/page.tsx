'use client';

import Link from 'next/link';
import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { useLexicaStore } from '../../store/lexicaStore';
import { BRANCH_LABEL, nextLevel, PATH_DAYS, type Branch } from '../../lib/journey/path';
import { levelDef } from '../../lib/levels';
import { localDate } from '../../lib/engagement/ghost';
import BranchCompare from '../../components/BranchCompare';
import { newCardsLeft } from '../../lib/journey/talkLeft';
import { BRANCH_PROMISE } from '../../lib/journey/branchInfo';
import BranchTiles from '../../components/BranchTiles';
import { Emblem } from '../../components/brand/Emblem';
import { LEVEL_COLOR, LevelSteps } from '../../components/brand/LevelArt';
import { SectionHero } from '../../components/ui/SectionHero';
import { buttonClass } from '../../components/ui';
import PaceChooser from '../../components/PaceChooser';
import { readBranchPick } from '../../lib/journey/branchPick';
import type { DifficultyLevel } from '../../types/vocab';
import { capture } from '../../lib/productAnalytics';

/**
 * Start a 30-day path (docs/LEXICA_DIRECTION.md, "Ngày 0"): the branch, the
 * pace with what it promises, then straight into the first session.
 * ?next=1 starts the next path after day 30, one level up.
 */
function SetupContent() {
    const router = useRouter();
    const params = useSearchParams();
    const selectedLevel = useLexicaStore((s) => s.selectedLevel);
    const old = useLexicaStore((s) => s.path);
    const setPath = useLexicaStore((s) => s.setPath);
    const hasWords = useLexicaStore((s) => Object.keys(s.journeys).length > 0);
    const levelUp = params.get('next') === '1' && old ? nextLevel(old.level) : null;
    const level: DifficultyLevel = levelUp ?? (selectedLevel && selectedLevel !== 'all' ? selectedLevel : 'beginner');
    // Branch already chosen in onboarding (or on an earlier path): do not ask again.
    const [alreadyChosen, setAlreadyChosen] = useState(() => Boolean(old?.branch ?? readBranchPick()));
    // Default is Giao tiếp, the lead audience for the first weeks (marketing plan, 2026-11).
    const [branch, setBranch] = useState<Branch>(() => old?.branch ?? readBranchPick() ?? 'talk');
    const cardProgress = useLexicaStore((s) => s.cardProgress);
    const knownWords = useLexicaStore((s) => s.knownWords);
    const available = newCardsLeft(branch, cardProgress, knownWords);
    const [pace, setPace] = useState<number>(old?.pace || 10);

    const start = () => {
        setPath({ branch, pace, level, startDate: localDate(), seen: [] });
        capture('path_start', { branch, pace, level, branch_asked: !alreadyChosen, next_path: levelUp !== null });
        router.replace(hasWords ? '/' : '/today');
    };

    return (
        <div className="min-h-screen bg-bg px-4 py-6">
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mx-auto max-w-xl space-y-6">
                <SectionHero
                    color="var(--topic-study)"
                    title={levelUp ? `Lên mức ${levelDef(level).label}` : 'Lộ trình'}
                    hint={`${PATH_DAYS} ngày, mỗi ngày một phiên ngắn. Bỏ một ngày thì lộ trình dời theo, không mất gì.`}
                    back={null}
                    art={<Emblem pose="co" className="h-28 w-28" />}
                />

                <fieldset>
                    <legend className="mb-3 text-xl font-extrabold tracking-[-0.02em] text-ink">Bạn học tiếng Anh để làm gì?</legend>
                    {alreadyChosen ? (
                        <Row label={BRANCH_LABEL[branch]}>
                            <button type="button" onClick={() => setAlreadyChosen(false)} className="p-2 text-sm font-bold text-ink underline underline-offset-4">Đổi</button>
                        </Row>
                    ) : (
                        <div className="space-y-3">
                            <BranchTiles value={branch} onChange={setBranch} />
                            <BranchCompare />
                        </div>
                    )}
                    <p data-testid="branch-promise" className="mt-2 px-1 text-sm text-muted">{BRANCH_PROMISE[branch]}</p>
                </fieldset>

                <fieldset>
                    <legend className="mb-3 text-xl font-extrabold tracking-[-0.02em] text-ink">Mỗi ngày học bao nhiêu?</legend>
                    <PaceChooser value={pace} onChange={setPace} available={available} />
                </fieldset>

                <section>
                    <h2 className="mb-3 text-xl font-extrabold tracking-[-0.02em] text-ink">Độ khó</h2>
                    <Row label={levelDef(level).label} hint={levelDef(level).cefr} art={<span className="flex h-11 w-14 items-center justify-center rounded-xl border-2 border-[var(--outline)]" style={{ background: LEVEL_COLOR[level] }}><LevelSteps level={level} className="h-7 w-10" /></span>}>
                        {!levelUp && <Link href="/level-select" className="p-2 text-sm font-bold text-ink underline underline-offset-4">Đổi</Link>}
                    </Row>
                </section>

                <button data-testid="path-start" onClick={start} className={buttonClass('primary', 'lg', 'w-full')}>
                    {hasWords ? 'Bắt đầu lộ trình' : 'Bắt đầu phiên đầu tiên'} <ArrowRight className="h-5 w-5" />
                </button>
            </motion.div>
        </div>
    );
}

function Row({ label, hint, art, children }: { label: string; hint?: string; art?: React.ReactNode; children?: React.ReactNode }) {
    return (
        <div className="lx-hard flex min-h-16 items-center gap-3 rounded-[20px] bg-surface px-4 py-2.5">
            {art}
            <p className="min-w-0 flex-1 text-lg font-extrabold leading-tight text-ink">
                {label}
                {hint && <span className="block text-sm font-medium text-muted">{hint}</span>}
            </p>
            {children}
        </div>
    );
}

export default function PathSetupPage() {
    return (
        <Suspense fallback={<div className="min-h-screen bg-bg" />}>
            <SetupContent />
        </Suspense>
    );
}
