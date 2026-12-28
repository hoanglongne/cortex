'use client';

import Link from 'next/link';
import { useState } from 'react';
import { PenArt } from '../components/brand/PracticeArt';
import { SectionHero } from '../components/ui/SectionHero';
import { TOPIC_BLOCK } from '../lib/brand';
import Handed from './Handed';
import PeerReview from './PeerReview';
import W2 from './W2';
import W3 from './W3';
import W4 from './W4';

/**
 * "Viết": a ladder from one sentence to a whole answer (issue #105). Each step
 * checks only what the program can see and leaves the rest to the learner;
 * nothing is scored by the program; a piece leaves the device only when the
 * student hands it in to their class (W6).
 */
const STEPS = [
    { id: 'w1', label: 'Một câu', hint: 'Viết một câu với từ mới' },
    { id: 'w2', label: 'Viết lại', hint: 'Nói trang trọng hơn' },
    { id: 'w3', label: 'Đoạn văn', hint: 'Bốn phần có khung' },
    { id: 'w4', label: 'Biểu đồ', hint: 'Mô tả số liệu' },
] as const;
type Step = (typeof STEPS)[number]['id'];

export default function WritePage() {
    const [step, setStep] = useState<Step>('w2');
    return (
        <div className="min-h-screen bg-bg px-4 py-6">
            <div className="mx-auto max-w-2xl space-y-4">
                <SectionHero color={TOPIC_BLOCK.love} title="Viết" hint="Từ một câu đến cả bài" art={<PenArt />} />

                <div className="lx-hard grid grid-cols-4 gap-1 rounded-[20px] bg-surface p-1.5" role="tablist" aria-label="Các bậc Viết">
                    {STEPS.map((s, i) => (
                        <button
                            key={s.id}
                            role="tab"
                            aria-selected={step === s.id}
                            onClick={() => setStep(s.id)}
                            className={`rounded-[14px] px-1 py-2 text-center whitespace-nowrap text-xs font-bold sm:text-sm ${step === s.id ? 'bg-ink text-bg' : 'text-ink-2 hover:text-ink'}`}
                        >
                            <span className="block text-xl font-extrabold leading-tight">{i + 1}</span>
                            {s.label}
                        </button>
                    ))}
                </div>

                <p className="px-1 text-sm text-muted">Máy kiểm những gì nhìn thấy trong chữ và nhắc bạn tự kiểm phần còn lại, không cho điểm.</p>

                {step === 'w1' && (
                    <section className="lx-soft space-y-3 rounded-[18px] bg-surface p-4">
                        <h2 className="font-semibold text-ink">Câu của bạn</h2>
                        <p className="text-sm text-muted">Sau mỗi buổi Hôm nay, bạn viết một câu với từ vừa học và nhận phản hồi. Muốn xem lại những câu đã viết hoặc viết thêm:</p>
                        <Link href="/journal" className="lx-hard lx-press inline-flex h-10 items-center rounded-xl bg-accent px-4 text-sm font-extrabold text-on-accent">
                            Mở nhật ký câu của bạn
                        </Link>
                    </section>
                )}
                {step === 'w2' && <W2 />}
                {step === 'w3' && <W3 />}
                {step === 'w4' && <W4 />}

                <Handed />

                <PeerReview />
            </div>
        </div>
    );
}
