'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { Check, ChevronRight } from 'lucide-react';
import { LinesArt } from '../components/brand/PracticeArt';
import { SectionHero } from '../components/ui/SectionHero';
import { TOPIC_BLOCK } from '../lib/brand';
import { useLexicaStore } from '../store/lexicaStore';
import { getPassages, useContentVersion } from '../lib/content/repository';
import { recommendPassages, readPassages, unknownIn, knownIn } from '../lib/engagement/reading';
import { levelDef } from '../lib/levels';
import { wordCount, type Passage } from '../lib/content/passages';

/** Block colour of a passage's topic; a topic not listed here takes the Đời sống colour. */
const PASSAGE_COLOR: Record<string, string> = {
    'Tiền bạc': TOPIC_BLOCK.money,
    'Giáo dục': TOPIC_BLOCK.study,
    'Xã hội': TOPIC_BLOCK.people,
    'Công việc': TOPIC_BLOCK.work,
    'Du lịch': TOPIC_BLOCK.social,
    'Môi trường': TOPIC_BLOCK.people,
    'Công nghệ': TOPIC_BLOCK.study,
    'Sức khoẻ': TOPIC_BLOCK.love,
};

/**
 * /read: short passages to read, always open. The one that suits the
 * learner's level best is suggested on top; the rest can be filtered by topic.
 */
export default function ReadPage() {
    const version = useContentVersion();
    const progress = useLexicaStore((s) => s.cardProgress);
    const level = useLexicaStore((s) => s.selectedLevel);
    const [read] = useState(() => (typeof window === 'undefined' ? new Set<string>() : readPassages()));
    const [topic, setTopic] = useState<string | null>(null);

    const branch = useLexicaStore((s) => s.path?.branch ?? 'cert');
    const ordered = useMemo(() => {
        void version;
        // The learner's branch first: dialogues for Giao tiếp, passages for Chứng chỉ.
        const all = recommendPassages(getPassages(), { level, progress, read });
        const mine = (p: Passage) => (p.kind === 'dialogue') === (branch === 'talk');
        return [...all.filter(mine), ...all.filter((p) => !mine(p))];
    }, [version, level, progress, read, branch]);
    const topics = [...new Set(ordered.map((p) => p.topic))];
    const suggested = ordered[0];
    const rest = ordered.slice(1).filter((p) => !topic || p.topic === topic);

    return (
        <div className="min-h-screen bg-bg px-4 py-8">
            <div className="max-w-2xl mx-auto">
                <SectionHero color={TOPIC_BLOCK.work} title="Đọc" hint="Đoạn ngắn, 1–2 phút" art={<LinesArt />}>
                    {suggested && (
                        <div className="mt-5">
                            <p className="mb-2 text-sm font-bold">Hợp với bạn nhất</p>
                            <PassageRow passage={suggested} progress={progress} read={read.has(suggested.id)} featured />
                        </div>
                    )}
                </SectionHero>
                <p className="mb-5 mt-4 px-1 text-sm text-muted">
                    Bấm từ được tô màu để xem nghĩa và thêm vào phiên học. Đọc xong, từ bạn đã biết trong đoạn được tính một lượt ôn.
                </p>

                {topics.length > 1 && (
                    <div className="-mx-4 mb-3 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0" role="tablist" aria-label="Chủ đề">
                        {[null, ...topics].map((t) => (
                            <button
                                key={t ?? 'all'}
                                role="tab"
                                aria-selected={topic === t}
                                onClick={() => setTopic(t)}
                                className={`h-10 shrink-0 whitespace-nowrap rounded-full border-2 px-4 text-sm font-bold ${topic === t ? '!border-ink bg-ink text-bg' : 'border-line text-ink-2 hover:text-ink'}`}
                            >
                                {t ?? 'Tất cả'}
                            </button>
                        ))}
                    </div>
                )}
                <div className="grid gap-3 sm:grid-cols-2">
                    {rest.map((p) => (
                        <PassageRow key={p.id} passage={p} progress={progress} read={read.has(p.id)} />
                    ))}
                </div>
            </div>
        </div>
    );
}

function PassageRow({ passage, progress, read, featured }: { passage: Passage; progress: Parameters<typeof unknownIn>[1]; read: boolean; featured?: boolean }) {
    const fresh = unknownIn(passage, progress).length;
    const known = knownIn(passage, progress).length;
    const minutes = Math.max(1, Math.round(wordCount(passage.text) / 120));
    return (
        <Link
            href={`/read/view?id=${encodeURIComponent(passage.id)}`}
            data-testid={`passage-${passage.id}`}
            className={`lx-press flex min-w-0 items-center gap-3 rounded-[20px] bg-surface p-3 text-ink ${featured ? 'lx-hard' : 'lx-soft'}`}
        >
            <span className="flex h-16 w-14 shrink-0 flex-col items-center justify-center rounded-[14px] border-2 border-[var(--on-block)] text-[var(--on-block)]" style={{ background: PASSAGE_COLOR[passage.topic] ?? TOPIC_BLOCK.life }}>
                {read ? <Check className="h-6 w-6" aria-label="Đã đọc" /> : <><span className="text-2xl font-extrabold leading-none">{minutes}</span><span className="text-xs font-bold">phút</span></>}
            </span>
            <span className="flex-1 min-w-0">
                <span data-prose className="line-clamp-2 text-[17px] font-extrabold leading-tight tracking-[-0.02em] text-ink">{passage.title}</span>
                <span className="mt-1 block text-[13px] text-muted">
                    {levelDef(passage.level).label} · {passage.kind === 'dialogue' ? 'Hội thoại' : passage.topic}
                </span>
                <span className="block text-[13px] text-ink-2">
                    {fresh > 0 ? <b className="font-extrabold text-ink">{fresh} từ mới</b> : 'Không có từ mới'}
                    {known > 0 && ` · ${known} từ đã học`}
                </span>
            </span>
            <ChevronRight className="w-4 h-4 text-subtle shrink-0" />
        </Link>
    );
}
