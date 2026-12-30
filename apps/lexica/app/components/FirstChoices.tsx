'use client';

import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { motion } from 'framer-motion';
import BranchCompare from './BranchCompare';
import BranchTiles, { Dot } from './BranchTiles';
import { Emblem } from './brand/Emblem';
import { Marked } from './TryFirst';
import { buttonClass } from './ui';
import { useSoundEffects } from '../hooks/useSoundEffects';
import { readBranchPick, writeBranchPick } from '../lib/journey/branchPick';
import type { Branch } from '../lib/journey/path';
import { capture } from '../lib/productAnalytics';
import { useLexicaStore } from '../store/lexicaStore';
import type { UserArchetype } from '../types/vocab';

/** Each kind of life with a sentence from it: what the choice changes, shown instead of described. */
const LIVES: { type: UserArchetype; label: string; color: string; line: string; word: string }[] = [
    { type: 'casual', label: 'Người học thường', color: 'var(--topic-love)', line: 'Kẹt xe quá, mình running late rồi.', word: 'running late' },
    { type: 'tech', label: 'Lập trình viên / Tech', color: 'var(--topic-life)', line: 'Sửa xong bug nhớ follow up với team nha.', word: 'follow up' },
    { type: 'business', label: 'Dân văn phòng', color: 'var(--topic-money)', line: 'Khách chưa chốt, mai touch base lại.', word: 'touch base' },
    { type: 'student', label: 'Học sinh / Sinh viên', color: 'var(--topic-study)', line: 'Nghỉ hai buổi là fall behind cả lớp luôn.', word: 'fall behind' },
];

/**
 * The first run after the trial card: only the two choices that change what is
 * learned (branch, example sentences), then straight to the first session (issue #178).
 */
export default function FirstChoices({ onComplete }: { onComplete: () => void }) {
    const [step, setStep] = useState<0 | 1>(0);
    const [branch, setBranch] = useState<Branch | null>(() => readBranchPick());
    const [life, setLife] = useState<UserArchetype | null>(null);
    const setUserArchetype = useLexicaStore((s) => s.setUserArchetype);
    const { click } = useSoundEffects();

    const next = () => {
        click();
        if (step === 0) {
            if (!branch) return;
            writeBranchPick(branch);
            capture('onb_branch', { branch });
            setStep(1);
            window.scrollTo(0, 0);
            return;
        }
        if (life) setUserArchetype(life);
        // Optional: skipping it keeps the default, and we still learn how many skip.
        capture('onb_persona', { persona: life ?? 'none' });
        capture('onb_steps_done', { skipped: false });
        onComplete();
    };

    return (
        <div className="min-h-dvh bg-bg px-4 pb-28 pt-4">
            <div className="mx-auto max-w-md">
                <div className="flex h-11 items-center gap-3">
                    <button type="button" aria-label="Quay lại" onClick={() => { click(); setStep(0); }} className={`-ml-2 p-2 text-ink ${step === 0 ? 'invisible' : ''}`}>
                        <ArrowLeft className="h-5 w-5" />
                    </button>
                    <div className="grid flex-1 grid-cols-2 gap-2" aria-hidden>
                        <span className="h-3 rounded-full border-2 border-[var(--outline)] bg-accent" />
                        <span className={`h-3 rounded-full border-2 border-[var(--outline)] ${step === 1 ? 'bg-accent' : 'bg-surface'}`} />
                    </div>
                    <button type="button" onClick={() => { click(); capture('onb_steps_done', { skipped: true, at_step: step }); onComplete(); }} className="-mr-2 whitespace-nowrap p-2 text-sm font-bold text-muted hover:text-ink">
                        Bỏ qua
                    </button>
                </div>

                <motion.div key={step} initial={{ x: step ? 40 : 0, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ duration: 0.2 }}>
                    <div className="flex items-end justify-between gap-2 py-3">
                        <h1 className="text-[32px] font-extrabold leading-[1.02] tracking-[-0.04em] text-ink">{step === 0 ? 'Bạn học tiếng Anh để làm gì?' : 'Câu ví dụ theo đời bạn'}</h1>
                        <Emblem pose={step === 0 ? 'nghi' : 'chao'} className="h-24 w-24 shrink-0 rounded-[24px] bg-[var(--topic-social)] p-2" />
                    </div>
                    {step === 0 ? (
                        <div className="space-y-3">
                            <BranchTiles value={branch} onChange={(b) => { click(); setBranch(b); }} />
                            <BranchCompare />
                        </div>
                    ) : (
                        <div className="grid gap-3">
                            {LIVES.map((l) => {
                                const on = life === l.type;
                                return (
                                    <button key={l.type} type="button" aria-pressed={on} onClick={() => { click(); setLife(l.type); }} className="lx-hard lx-press relative rounded-[22px] p-3.5 text-left text-[var(--on-block)]" style={{ background: l.color }}>
                                        <span className="block pr-10 text-lg font-extrabold tracking-[-0.02em]">{l.label}</span>
                                        <span className="mt-2 block rounded-xl border-2 border-[var(--outline)] bg-white px-3 py-2 text-[15px] font-medium leading-snug" data-prose>
                                            <Marked text={l.line} word={l.word} />
                                        </span>
                                        <Dot on={on} />
                                    </button>
                                );
                            })}
                        </div>
                    )}
                </motion.div>
            </div>
            <div className="fixed inset-x-0 bottom-0 border-t-2 border-[var(--outline)] bg-bg px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3">
                <div className="mx-auto max-w-md">
                    <button type="button" onClick={next} disabled={step === 0 && !branch} className={buttonClass('primary', 'lg', 'w-full')}>
                        {step === 0 ? 'Tiếp theo' : 'Bắt đầu hôm nay'}
                    </button>
                </div>
            </div>
        </div>
    );
}
