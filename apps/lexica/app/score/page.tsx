'use client';

import Link from 'next/link';
import { useRef, useState } from 'react';
import { BadgeCheck, Copy, Loader2, Share2 } from 'lucide-react';
import { Emblem } from '../components/brand/Emblem';
import { LevelScale } from '../components/brand/LevelArt';
import { buttonClass } from '../components/ui';
import { SectionHero } from '../components/ui/SectionHero';
import { TOPIC_BLOCK as C } from '../lib/brand';
import { useLexicaStore } from '../store/lexicaStore';
import { levelDef } from '../lib/levels';
import { ieltsRange, retake, vocabSize, type Placement } from '../lib/placement/engine';
import { drawShareCard, shareCanvas } from '../lib/placement/shareCard';

/** The brand look of a shared score, the same in light and dark mode. */
const SHARE_THEME = { bg: '#0E0F11', ink: '#EDEEF0', muted: '#9A9DA3', accent: '#C6F432', line: '#34373D' };

/**
 * "Điểm từ vựng": the last score, how it moved test after test, when the
 * next test counts, and the score as an image to share
 * (docs/LEXICA_LEVEL_TEST_DESIGN.md, PR B).
 */
export default function ScorePage() {
    const placements = useLexicaStore((s) => s.placements);
    const progress = useLexicaStore((s) => s.cardProgress);
    const startTest = useLexicaStore((s) => s.startTest);
    const [now] = useState(() => Date.now());
    const canvas = useRef<HTMLCanvasElement>(null);
    const [sharing, setSharing] = useState<'idle' | 'busy' | 'downloaded'>('idle');

    const last = placements[placements.length - 1];
    const before = placements[placements.length - 2];
    const reviews = Object.values(progress).reduce((n, c) => n + c.reviewCount + c.wrongCount, 0);
    const gate = retake(placements, reviews, now);
    const link = last?.code && typeof window !== 'undefined' ? `${window.location.origin}/score/view?code=${encodeURIComponent(last.code)}` : null;
    const [copied, setCopied] = useState(false);

    const share = async () => {
        if (!last || !canvas.current) return;
        setSharing('busy');
        const level = levelDef(last.level);
        drawShareCard(canvas.current, { score: last.score, sd: last.sd, at: last.at, level: `${level.label} · ${level.cefr}`, change: before ? last.score - before.score : null, verifyUrl: link }, SHARE_THEME);
        try {
            setSharing((await shareCanvas(canvas.current)) === 'downloaded' ? 'downloaded' : 'idle');
        } catch {
            setSharing('idle');
        }
    };

    return (
        <div className="min-h-screen bg-bg px-4 py-6">
            <div className="mx-auto max-w-xl space-y-5">
                {!last ? (
                    <>
                        <SectionHero color={C.money} title="Điểm từ vựng" hint="Bạn chưa thi lần nào. Khoảng 6 phút là biết vốn từ của mình cỡ nào." back="Tôi" fallback="/me">
                            <ul className="mt-4 space-y-1.5 pr-28 text-[15px] font-bold">
                                <li>Điểm Lexica</li>
                                <li>Mức từ vựng cỡ IELTS</li>
                                <li>Vốn từ ước lượng</li>
                            </ul>
                            <Emblem pose="nghi" className="pointer-events-none absolute -bottom-4 -right-2 h-32 w-32" />
                        </SectionHero>
                        <Link href="/test/quiz" onClick={() => startTest()} className={buttonClass('primary', 'lg', 'w-full')}>
                            Làm bài kiểm tra
                        </Link>
                    </>
                ) : (
                    <>
                        <div>
                            <SectionHero color={C.money} title="Điểm từ vựng" back="Tôi" fallback="/me">
                                <div className="mt-3 flex items-end justify-between gap-2">
                                    <div>
                                        <p className="text-[76px] font-extrabold leading-[0.9] tracking-[-0.06em] tabular-nums">{last.score}</p>
                                        <p className="mt-2 flex flex-wrap items-center gap-2 text-sm font-bold">
                                            ± {last.sd} điểm, {new Date(last.at).toLocaleDateString('vi-VN')}
                                            {before && last.score !== before.score && (
                                                <span className={`whitespace-nowrap rounded-full border-2 border-[var(--on-block)] px-2 py-0.5 text-xs font-extrabold ${last.score > before.score ? 'bg-accent' : 'bg-white'}`}>
                                                    {last.score > before.score ? '+' : ''}
                                                    {last.score - before.score} so với lần trước
                                                </span>
                                            )}
                                        </p>
                                    </div>
                                    <Emblem pose="dung" className="-mt-6 h-28 w-28 shrink-0" />
                                </div>
                                <div className="-mx-5">
                                    <LevelScale score={last.score} />
                                </div>
                                <dl className="-mx-5 -mb-5 grid grid-cols-2 border-t-2 border-[var(--on-block)] bg-white text-center">
                                    <div className="border-r-2 border-[var(--on-block)] px-2 py-3">
                                        <dt className="text-xs font-bold">Từ vựng cỡ IELTS</dt>
                                        <dd className="mt-0.5 text-xl font-extrabold tracking-[-0.02em]">{ieltsRange(last.score, last.sd)}</dd>
                                    </div>
                                    <div className="px-2 py-3">
                                        <dt className="text-xs font-bold">Vốn từ ước lượng</dt>
                                        <dd className="mt-0.5 text-xl font-extrabold tracking-[-0.02em]">~{vocabSize(last.score).toLocaleString('vi-VN')} từ</dd>
                                    </div>
                                </dl>
                            </SectionHero>
                            <p className="mt-3 px-1 text-xs text-muted">Ước lượng, không phải điểm thi IELTS chính thức.</p>
                        </div>

                        <div className="space-y-2.5">
                            <button onClick={() => void share()} disabled={sharing === 'busy'} className={buttonClass(gate.ok ? 'secondary' : 'primary', 'lg', 'w-full')}>
                                {sharing === 'busy' ? <Loader2 className="h-5 w-5 animate-spin" /> : <Share2 className="h-5 w-5" />} Chia sẻ điểm
                            </button>
                            {sharing === 'downloaded' && <p className="px-1 text-sm text-muted">Đã tải ảnh về máy. Đăng lên đâu tuỳ bạn.</p>}
                            {link ? (
                                <button
                                    onClick={() => {
                                        void navigator.clipboard?.writeText(link).then(() => setCopied(true));
                                    }}
                                    className="lx-soft lx-press flex w-full items-center gap-3 rounded-2xl bg-surface px-4 py-3 text-left"
                                >
                                    <BadgeCheck className="h-5 w-5 shrink-0 text-ink" />
                                    <span className="min-w-0 flex-1" data-prose>
                                        <span className="block text-sm font-bold text-ink">Đã xác minh, ai mở link cũng thấy</span>
                                        <span className="block truncate text-xs text-muted">{link.replace(/^https?:\/\//, '')}</span>
                                    </span>
                                    <span className="flex shrink-0 items-center gap-1 whitespace-nowrap text-sm font-bold text-ink">
                                        <Copy className="h-4 w-4" /> {copied ? 'Đã chép' : 'Chép'}
                                    </span>
                                </button>
                            ) : (
                                <p className="px-1 text-sm text-muted">Điểm luyện tập, chấm trên máy. Đăng nhập rồi thi để có điểm đã xác minh và link chia sẻ.</p>
                            )}
                        </div>

                        {placements.length > 1 && <History list={placements} />}

                        <section className="lx-hard rounded-[24px] p-4 text-[var(--on-block)]" style={{ background: C.life }}>
                            <h2 className="text-xl font-extrabold tracking-[-0.02em]">{gate.ok ? 'Thi lại được rồi' : 'Lần thi tới'}</h2>
                            {gate.ok ? (
                                <>
                                    <p className="mt-1 text-[15px] font-medium">Bạn đã ôn thêm {reviews - last.reviewsAt} lượt từ lần trước.</p>
                                    <Link href="/test/quiz" onClick={() => startTest()} className={buttonClass('primary', 'lg', 'mt-4 w-full')}>
                                        Thi lại
                                    </Link>
                                </>
                            ) : (
                                <p className="mt-1 text-[15px] font-medium">
                                    Còn
                                    {gate.daysLeft > 0 ? ` ${gate.daysLeft} ngày` : ''}
                                    {gate.daysLeft > 0 && gate.reviewsLeft > 0 ? ' và' : ''}
                                    {gate.reviewsLeft > 0 ? ` ${gate.reviewsLeft} lượt ôn` : ''}. Điểm mới chỉ có ý nghĩa khi bạn đã học thêm.
                                </p>
                            )}
                        </section>
                    </>
                )}
                <canvas ref={canvas} className="hidden" aria-hidden />
            </div>
        </div>
    );
}

/** Every test as a point, oldest left; the band of each point is its ± spread. */
function History({ list }: { list: readonly Placement[] }) {
    const w = 320;
    const h = 140;
    const pad = 24;
    const lo = Math.min(...list.map((p) => p.score - p.sd)) - 20;
    const hi = Math.max(...list.map((p) => p.score + p.sd)) + 20;
    const x = (i: number) => pad + (list.length === 1 ? (w - 2 * pad) / 2 : (i * (w - 2 * pad)) / (list.length - 1));
    const y = (v: number) => h - pad - ((v - lo) / Math.max(1, hi - lo)) * (h - 2 * pad);
    const line = list.map((p, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)},${y(p.score).toFixed(1)}`).join(' ');
    return (
        <section className="lx-hard rounded-[24px] bg-surface p-4">
            <h2 className="text-xl font-extrabold tracking-[-0.02em] text-ink">Qua các lần thi</h2>
            <svg viewBox={`0 0 ${w} ${h}`} className="mt-2 w-full h-auto" role="img" aria-label={`Điểm qua ${list.length} lần thi: ${list.map((p) => p.score).join(', ')}`}>
                {list.map((p, i) => (
                    <line key={`b${p.at}`} x1={x(i)} x2={x(i)} y1={y(p.score + p.sd)} y2={y(p.score - p.sd)} stroke={C.money} opacity={0.45} strokeWidth={12} strokeLinecap="round" />
                ))}
                <path d={line} fill="none" className="stroke-ink" strokeWidth={3} strokeLinejoin="round" />
                {list.map((p, i) => (
                    <g key={p.at}>
                        <circle cx={x(i)} cy={y(p.score)} r={5.5} fill={C.money} className="stroke-ink" strokeWidth={2.5} />
                        <text x={x(i)} y={y(p.score) - 12} textAnchor="middle" className="fill-ink" fontWeight={800} fontSize={13}>
                            {p.score}
                        </text>
                        <text x={x(i)} y={h - 4} textAnchor="middle" className="fill-muted" fontWeight={600} fontSize={11}>
                            {new Date(p.at).toLocaleDateString('vi-VN', { day: 'numeric', month: 'numeric' })}
                        </text>
                    </g>
                ))}
            </svg>
        </section>
    );
}
