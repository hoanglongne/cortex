'use client';

import Link from 'next/link';
import { LEVELS, levelDef, scalePosition } from '../lib/levels';
import { ieltsRange, RETAKE_DAYS, RETAKE_REVIEWS, vocabSize } from '../lib/placement/engine';
import { KIND_COLOR } from '../lib/placement/look';
import { IchXi } from './brand/IchXi';
import { LEVEL_COLOR, LevelSteps } from './brand/LevelArt';
import { buttonClass } from './ui';
import type { TestOutcome } from './PlacementTest';

const KIND_LABEL = { meaning: 'Nhận nghĩa', phrase: 'Dùng trong cụm', real: 'Nhận ra từ', listen: 'Nghe ra từ' } as const;

/** The result of the adaptive test: the score with its spread, what it is roughly worth, strengths, the level to start. */
export default function PlacementResultView({
    result,
    previous,
    onAccept,
    onChoose,
}: {
    result: TestOutcome;
    /** The score of the test before, to show the change. */
    previous: number | null;
    onAccept: () => void;
    onChoose: () => void;
}) {
    const level = levelDef(result.level);
    const change = previous === null ? null : result.score - previous;
    const kinds = (Object.keys(result.byKind) as (keyof typeof KIND_LABEL)[]).filter((k) => result.byKind[k].total > 0);
    const overclaim = result.fakes.total > 0 && result.fakes.yes / result.fakes.total >= 0.5;

    return (
        <div className="min-h-screen bg-bg px-4 py-6">
            <div className="mx-auto max-w-xl space-y-4">
                <section className="lx-hard overflow-hidden rounded-[28px] text-[var(--on-block)]" style={{ background: 'var(--topic-love)' }}>
                    <div className="flex items-center justify-between gap-2 p-5 pb-3">
                        <div className="min-w-0">
                            <p className="whitespace-nowrap text-sm font-bold">Điểm từ vựng</p>
                            <p className="mt-1 text-[76px] font-extrabold leading-[0.9] tracking-[-0.06em] tabular-nums">{result.score}</p>
                            <p className="mt-2 flex flex-wrap items-center gap-2 text-sm font-bold">
                                ± {result.sd} điểm
                                {change !== null && change !== 0 && (
                                    <span className={`whitespace-nowrap rounded-full border-2 border-[var(--outline)] px-2 py-0.5 text-xs font-extrabold ${change > 0 ? 'bg-accent' : 'bg-white'}`}>
                                        {change > 0 ? `+${change}` : change} so với lần trước
                                    </span>
                                )}
                            </p>
                        </div>
                        <IchXi pose="dung" className="h-32 w-32 shrink-0" />
                    </div>
                    <Scale score={result.score} />
                    <dl className="grid grid-cols-2 border-t-2 border-[var(--outline)] bg-white text-center">
                        <div className="border-r-2 border-[var(--outline)] px-2 py-3">
                            <dt className="text-xs font-bold">Từ vựng cỡ IELTS</dt>
                            <dd className="mt-0.5 text-xl font-extrabold tracking-[-0.02em]">{ieltsRange(result.score, result.sd)}</dd>
                        </div>
                        <div className="px-2 py-3">
                            <dt className="text-xs font-bold">Vốn từ ước lượng</dt>
                            <dd className="mt-0.5 text-xl font-extrabold tracking-[-0.02em]">~{vocabSize(result.score).toLocaleString('vi-VN')} từ</dd>
                        </div>
                    </dl>
                </section>
                <p className="px-1 text-xs text-muted">Ước lượng{result.questions > 0 ? ` từ ${result.questions} câu` : ''}, không phải điểm thi IELTS chính thức.</p>

                <section className="lx-hard rounded-[28px] p-5 text-[var(--on-block)]" style={{ background: LEVEL_COLOR[level.id] }}>
                    <div className="flex items-start justify-between gap-3">
                        <div>
                            <p className="text-sm font-bold">Vừa sức bạn nhất</p>
                            <p className="mt-0.5 text-[32px] font-extrabold leading-none tracking-[-0.04em]">{level.label}</p>
                            <p className="mt-2 text-sm font-medium">{level.cefr} · {level.description}</p>
                        </div>
                        <LevelSteps level={level.id} className="h-14 w-20 shrink-0" />
                    </div>
                    <button onClick={onAccept} className={buttonClass('primary', 'lg', 'mt-4 w-full')}>
                        Học mức {level.label}
                    </button>
                    <button onClick={onChoose} className="mt-2 h-10 w-full text-sm font-bold underline underline-offset-4">
                        Tự chọn mức khác
                    </button>
                </section>

                {kinds.length > 0 && (
                    <section className="lx-hard rounded-[24px] bg-surface p-4">
                        <h2 className="text-lg font-extrabold text-ink">Bạn mạnh ở đâu</h2>
                        <div className="mt-3 space-y-3">
                            {kinds.map((k) => {
                                const { right, total } = result.byKind[k];
                                return (
                                    <div key={k}>
                                        <p className="flex justify-between text-sm font-bold text-ink">
                                            <span>{KIND_LABEL[k]}</span>
                                            <span className="tabular-nums">{right}/{total}</span>
                                        </p>
                                        <div className="mt-1 h-4 overflow-hidden rounded-full border-2 border-[var(--outline)] bg-surface-2">
                                            <div className="h-full" style={{ width: `${(right / total) * 100}%`, background: KIND_COLOR[k] }} />
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                        {overclaim && <p className="pt-3 text-sm text-muted">Bạn nhận nhầm vài từ bịa là từ thật. Lần sau, không chắc thì chọn “Không biết” để điểm sát hơn.</p>}
                    </section>
                )}

                <Link href="/score" className="block py-1 text-center text-sm font-bold text-ink underline underline-offset-4">
                    {result.code ? 'Điểm đã xác minh: xem link và chia sẻ' : 'Xem lịch sử điểm và chia sẻ'}
                </Link>
                <p className="text-center text-xs text-muted">
                    Thi lại được sau {RETAKE_DAYS} ngày và {RETAKE_REVIEWS} lượt ôn, để điểm phản ánh đúng những gì bạn học thêm.
                </p>
            </div>
        </div>
    );
}

/** The four levels as one strip, with a pin where the score falls. */
function Scale({ score }: { score: number }) {
    return (
        <div className="px-5 pb-4 pt-3" aria-hidden>
            <div className="relative h-5">
                <div className="flex h-full overflow-hidden rounded-full border-2 border-[var(--outline)]">
                    {LEVELS.map((l, i) => (
                        <span key={l.id} className={i > 0 ? 'border-l-2 border-[var(--outline)]' : ''} style={{ width: `${(scalePosition(l.eloMax) - scalePosition(l.eloMin)) * 100}%`, background: LEVEL_COLOR[l.id] }} />
                    ))}
                </div>
                <span className="absolute -top-1.5 h-8 w-3 -translate-x-1/2 rounded-full border-2 border-[var(--outline)] bg-white" style={{ left: `${Math.min(98, Math.max(2, scalePosition(score) * 100))}%` }} />
            </div>
        </div>
    );
}
