'use client';

import BackLink from '../components/BackLink';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { useLexicaStore } from '../store/lexicaStore';
import { getCard, useContentVersion } from '../lib/content/repository';
import { hardToSay, pickDrillWords } from '../lib/pronunciation/drill';
import { recognitionCtor } from '../lib/pronunciation/speech';
import { CORTEX_API_URL } from '../lib/cortexConfig';
import { TOPIC_BLOCK } from '../lib/brand';
import { IchXi } from '../components/brand/IchXi';
import { SectionHero } from '../components/ui/SectionHero';
import SpeakDrill from '../components/SpeakDrill';
import { PackOffer } from '../components/pron/SoundTips';
import SoundBook from '../components/pron/SoundBook';
import SoundPractice from '../components/pron/SoundPractice';
import { SOUND_KINDS } from '@cortex/classroom-lexica';
import type { ErrorKind } from '../lib/pronunciation/pairs';
import { setPronBeta } from '../lib/pronunciation/model/client';
import { loadDict } from '../lib/pronunciation/phones';
import { ORATIO_URL } from '../lib/cortexConfig';
import { capture } from '../lib/productAnalytics';
import { EVENTS } from '@cortex/events';

/**
 * "Luyện nói 2 phút" (docs/LEXICA_FEEDBACK_TASKS.md T8): five words, three
 * short steps each. Hear the difference, hear the model then say it and see
 * what the machine heard, then a tip and the word in a phrase. A practice of
 * its own; it never blocks swiping.
 */

/** "Thang nói" (issue #90): from a word to a mock exam, one step after another, across Lexica and Oratio. */
function SpeakingLadder() {
    const steps: { label: string; hint: string; href: string | null; here?: boolean }[] = [
        { label: 'Nói từng từ', hint: 'Ngay bên dưới, trong Lexica', href: null, here: true },
        { label: 'Tập một mình', hint: 'Oratio: câu hỏi IELTS thật, ghi âm, xem chỉ số của mình', href: ORATIO_URL },
        { label: 'Nói lại', hint: 'Nghe bản ghi, nói lần hai cho trôi chảy hơn', href: ORATIO_URL },
        { label: 'Chấm chéo', hint: 'Gửi bài, bạn luyện chấm cho bạn, bạn chấm lại cho người khác', href: ORATIO_URL },
        { label: 'Phòng thi', hint: 'Giờ thi chung, nói với người thật. Hẹn một bạn trong Bạn học', href: '/buddy' },
    ];
    return (
        <details className="lx-soft rounded-[18px] bg-surface p-4">
            <summary className="cursor-pointer text-sm font-semibold text-ink">Thang nói: từ một từ đến phòng thi</summary>
            <ol className="mt-3 space-y-2">
                {steps.map((s, i) => (
                    <li key={s.label} className="flex items-start gap-3 text-sm">
                        <span className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${s.here ? 'bg-accent text-on-accent' : 'bg-surface-2 text-ink-2'}`}>{i + 1}</span>
                        <span className="min-w-0">
                            {s.href ? (
                                <a
                                    href={s.href}
                                    onClick={() => capture(EVENTS.crossAppClick, { from: 'lexica', to: 'oratio', where: 'speaking_ladder', step: s.label }, { track: 'speaking' })}
                                    className="font-semibold text-accent underline-offset-2 hover:underline"
                                >
                                    {s.label}
                                </a>
                            ) : (
                                <span className="font-semibold text-ink">{s.label}</span>
                            )}
                            <span className="block text-xs text-muted">{s.hint}</span>
                        </span>
                    </li>
                ))}
            </ol>
        </details>
    );
}

export default function SpeakPage() {
    useContentVersion();
    const progress = useLexicaStore((s) => s.cardProgress);
    const misses = useLexicaStore((s) => s.speakMisses);
    const spokenAt = useLexicaStore((s) => s.spokenAt);
    const journeys = useLexicaStore((s) => s.journeys);
    const [words, setWords] = useState<string[] | null>(null);
    const [run, setRun] = useState(0);
    // Fixed while the page is open, so the suggested words do not reshuffle under the learner.
    const [now] = useState(() => Date.now());
    const [beta, setBeta] = useState(0);
    const [practice, setPractice] = useState<ErrorKind | null>(null);

    useEffect(() => {
        // Phone scoring stays hidden until it passes the Vietnamese-voice check: `?pron=1` turns it on for a tester.
        const params = new URLSearchParams(window.location.search);
        // "Luyện 2 phút" from the Home tip.
        const sound = params.get('sound');
        if (sound && (SOUND_KINDS as readonly string[]).includes(sound)) {
            const t = setTimeout(() => setPractice(sound as ErrorKind), 0);
            return () => clearTimeout(t);
        }
        const flag = params.get('pron');
        if (flag === '1' || flag === '0') {
            setPronBeta(flag === '1');
            const t = setTimeout(() => setBeta((b) => b + 1), 0);
            return () => clearTimeout(t);
        }
    }, []);
    useEffect(() => {
        void loadDict();
    }, []);

    const suggested = useMemo(
        () => pickDrillWords(progress, misses, now, undefined, { spokenAt, said: (id) => Boolean(journeys[id]?.usedAt), seed: Math.floor(now / 60_000) }),
        [progress, misses, now, spokenAt, journeys],
    );
    const hard = hardToSay(misses).filter((h) => getCard(h.cardId));

    const start = (ids: string[]) => {
        setWords(ids.filter((id) => getCard(id)).slice(0, 5));
        setRun((r) => r + 1);
    };

    return (
        <div className="min-h-screen bg-bg px-4 py-8">
            {/* Wide on desktop while practising: the result sits beside the panel (Panel's two-column mode needs 768px) */}
            <div className={`mx-auto max-w-2xl ${words || practice ? 'lg:max-w-5xl' : ''}`}>
                {(words || practice) && (
                    <div className="flex items-center justify-between mb-6">
                        <BackLink fallback="/practice" />
                        <p className="text-ink font-bold">Luyện nói</p>
                        <div className="w-12" />
                    </div>
                )}

                {practice ? (
                    <SoundPractice key={practice} kind={practice} onDone={() => setPractice(null)} />
                ) : !words ? (
                    <>
                        <Intro suggested={suggested} hard={hard} onStart={start} />
                        <div className="mt-4 space-y-4">
                            <SoundBook onPractice={setPractice} />
                            <PackOffer key={beta} />
                        </div>
                    </>
                ) : (
                    <SpeakDrill key={run} words={words} onRestart={start} />
                )}
            </div>
        </div>
    );
}

function Intro({ suggested, hard, onStart }: { suggested: string[]; hard: { cardId: string; misses: number }[]; onStart: (ids: string[]) => void }) {
    const supported = typeof window !== 'undefined' && (!!recognitionCtor() || Boolean(CORTEX_API_URL));
    return (
        <div className="space-y-4">
            <SectionHero color={TOPIC_BLOCK.food} title="Luyện nói" hint={suggested.length > 0 ? '5 từ, khoảng 2 phút' : undefined} art={<IchXi pose="nghe" className="-mb-2 -mr-2 h-28 w-28 sm:h-32 sm:w-32" />}>
                {suggested.length > 0 ? (
                    <>
                        <ul aria-label="Từ sẽ luyện" className="mt-4 flex flex-wrap gap-2">
                            {suggested.map((id) => (
                                <li key={id} className="rounded-[10px] border-2 border-[var(--on-block)] bg-white px-2.5 py-1 font-extrabold lowercase">{getCard(id)?.word}</li>
                            ))}
                        </ul>
                        <button onClick={() => onStart(suggested)} className="lx-hard lx-press mt-4 h-[52px] w-full rounded-2xl bg-accent text-lg font-extrabold text-on-accent hover:bg-accent-strong">
                            Bắt đầu
                        </button>
                    </>
                ) : (
                    <p className="mt-4 font-medium">
                        Học vài từ trước đã.{' '}
                        <Link href="/" className="font-extrabold underline underline-offset-4">
                            Về học từ mới
                        </Link>
                    </p>
                )}
            </SectionHero>
            <p className="px-1 text-sm text-muted">
                Mỗi từ ba bước ngắn: nghe phân biệt âm gần giống, nói theo mẫu, rồi nói trong cụm. Giọng nói được gửi đi để nhận dạng (máy chủ Google trên Chrome, hoặc máy chủ Lexica); Lexica không lưu bản ghi.
            </p>
            {!supported && <p className="px-1 text-sm text-ink">Trình duyệt này không nhận giọng nói. Bạn vẫn luyện nghe và nghe mẫu được; phần chấm cần Chrome hoặc Edge, hoặc kết nối mạng.</p>}
            {hard.length > 0 && (
                <div data-testid="hard-to-say" className="lx-soft rounded-[18px] bg-surface p-5">
                    <p className="font-mono text-[11px] uppercase tracking-wider text-subtle">Từ khó nói</p>
                    <ul className="mt-2 flex flex-wrap gap-2">
                        {hard.slice(0, 12).map((h) => (
                            <li key={h.cardId} className="rounded-lg bg-surface-2 px-2.5 py-1 text-sm text-ink">
                                {getCard(h.cardId)?.word.toLowerCase()} <span className="font-mono text-[11px] text-warning">×{h.misses}</span>
                            </li>
                        ))}
                    </ul>
                    <button onClick={() => onStart(hard.map((h) => h.cardId))} className="mt-3 h-10 px-4 lx-soft rounded-xl text-sm text-ink hover:border-line-strong">
                        Luyện các từ này
                    </button>
                </div>
            )}
            <SpeakingLadder />
        </div>
    );
}

