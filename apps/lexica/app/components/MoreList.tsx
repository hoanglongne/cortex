'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Compass, Plus, ScanSearch, Swords, TrendingUp } from 'lucide-react';
import { useLexicaStore } from '../store/lexicaStore';
import { getProgressStats } from '../lib/eloAlgorithm';
import { hardWords } from '../lib/engagement/hard';
import { getCurrentDrop, useContentVersion } from '../lib/content/repository';
import { useFeatureTier } from '../hooks/useFeatureTier';
import { TOPIC_BLOCK as C } from '../lib/brand';
import { IchXi } from './brand/IchXi';
import { BlockTile, TileText } from './ui/BlockTile';

const DAY_MS = 86_400_000;
const INK = '#16150F';

/**
 * "Luyện": every single practice as a board of coloured tiles. Review comes first and
 * biggest, then the ways to use a word (nói, đọc, viết, Blend), the games, and the
 * small ones: more words, words met outside the app.
 */
export default function MoreList({ onLearnMore }: { onLearnMore: () => void }) {
    useContentVersion();
    const cardProgress = useLexicaStore((s) => s.cardProgress);
    const loadNewDeck = useLexicaStore((s) => s.loadNewDeck);
    const [now] = useState(() => Date.now());
    const due = getProgressStats(cardProgress).dueToday;
    const hard = hardWords(cardProgress).length;
    const drop = getCurrentDrop(now);
    const dropFresh = drop ? drop.cards.filter((c) => !cardProgress[c.id]).length : 0;
    // Bắt gặp belongs to F2 (lib/tiers.ts); someone who opens Luyện early by link sees F1 only
    const { tier } = useFeatureTier();

    const small = [
        { key: 'more', href: '/today?more=1', icon: <Plus className="h-6 w-6" />, title: 'Học thêm', hint: '10 từ mới' },
        ...(tier >= 2 ? [{ key: 'spot', href: '/spot', icon: <ScanSearch className="h-6 w-6" />, title: 'Bắt gặp', hint: 'Từ ngoài đời' }] : []),
        ...(hard > 0 ? [{ key: 'hard', href: '/review?hard=1', icon: <Swords className="h-6 w-6" />, title: 'Từ khó', hint: `${hard} từ hay quên` }] : []),
    ];

    return (
        <div className="grid w-full grid-cols-2 gap-3 lg:grid-cols-4">
            <BlockTile href="/review" color={C.people} className="col-span-2 h-[154px] items-center gap-4 px-[18px] lg:col-span-4">
                {due > 0 ? (
                    <>
                        <span className={`font-extrabold leading-[0.8] tracking-[-0.07em] ${due > 99 ? 'text-[76px]' : 'text-[104px]'}`}>{due > 999 ? '999+' : due}</span>
                        <span className="pr-16"><TileText title="từ sắp quên" hint="Ôn tập ngay" /></span>
                    </>
                ) : (
                    <span className="pr-28"><TileText title="Ôn tập" hint="Chưa có từ nào đến hạn. Từ sẽ quay lại đúng lúc sắp quên." /></span>
                )}
                <IchXi pose={due > 0 ? 'nghi' : 'ngu'} className={`pointer-events-none absolute h-[136px] w-[136px] ${due > 0 ? '-bottom-7 -right-5' : '-bottom-3 right-1'}`} />
            </BlockTile>

            <Skill href="/speak" color={C.food} title="Nói" hint="Nghe rồi nói lại"><WaveArt /></Skill>
            <Skill href="/read" color={C.work} title="Đọc" hint="Đoạn ngắn"><LinesArt /></Skill>
            <Skill href="/write" color={C.love} title="Viết" hint="Từ câu đến bài"><PenArt /></Skill>
            <Skill href="/blend?from=practice" color={C.social} title="Blend" hint="Bài Việt, từ Anh">
                <span aria-hidden className="whitespace-nowrap text-base font-bold">
                    đặt <mark className="rounded-[7px] border-2 border-[var(--on-block)] bg-accent px-1.5 text-on-accent">deposit</mark>
                </span>
            </Skill>

            <BlockTile href="/play" color={C.money} className="col-span-2 h-24 items-center justify-between gap-3 px-[18px]">
                <TileText title="Chơi" hint="Chơi cũng là ôn từ" />
                <span aria-hidden className="flex shrink-0 gap-1.5">
                    {([['c', C.love, -6], ['h', '#C6F432', 4], ['ơ', '#FFFFFF', -3], ['i', C.study, 7]] as const).map(([l, color, r]) => (
                        <span key={l} className="grid h-10 w-[34px] place-items-center rounded-[9px] border-2 border-[var(--on-block)] text-[22px] font-extrabold" style={{ background: color, transform: `rotate(${r}deg)` }}>{l}</span>
                    ))}
                </span>
            </BlockTile>

            {small.map((s, i) => (
                <Small key={s.key} href={s.href} icon={s.icon} title={s.title} hint={s.hint} wide={small.length % 2 === 1 && i === small.length - 1} />
            ))}
            {drop && dropFresh > 0 && (
                <Small
                    onClick={() => {
                        loadNewDeck();
                        onLearnMore();
                    }}
                    icon={<TrendingUp className="h-6 w-6" />}
                    title={`Drop: ${drop.title}`}
                    hint={`${dropFresh} thẻ mới${drop.expiresAt ? ` · còn ${Math.max(0, Math.ceil((Date.parse(drop.expiresAt) - now) / DAY_MS))} ngày` : ''}`}
                    wide
                />
            )}

            <Link href="/guide" className="col-span-2 flex h-11 items-center justify-center gap-1.5 text-sm text-muted hover:text-ink lg:col-span-4">
                <Compass className="w-4 h-4" /> Lexica có gì, dùng gì khi nào
            </Link>
        </div>
    );
}

function Skill({ href, color, title, hint, children }: { href: string; color: string; title: string; hint: string; children: React.ReactNode }) {
    return (
        <BlockTile href={href} color={color} className="h-[148px] flex-col items-start justify-between px-4 py-3.5">
            <TileText title={title} hint={hint} />
            {children}
        </BlockTile>
    );
}

function Small({ href, onClick, icon, title, hint, wide }: { href?: string; onClick?: () => void; icon: React.ReactNode; title: string; hint: string; wide: boolean }) {
    return (
        <BlockTile href={href} onClick={onClick} className={`h-[66px] items-center lg:h-24 gap-2.5 px-3.5 ${wide ? 'col-span-2' : ''}`}>
            <span className="shrink-0">{icon}</span>
            <span className="min-w-0">
                <span className="block truncate text-base font-extrabold">{title}</span>
                <span className="block truncate text-[13px] text-muted">{hint}</span>
            </span>
        </BlockTile>
    );
}

function WaveArt() {
    return (
        <svg viewBox="0 0 127 48" className="h-11 w-[127px]" aria-hidden>
            {[10, 22, 40, 28, 48, 18, 34, 24, 42, 14, 26, 10].map((h, i) => <rect key={i} x={i * 11} y={(48 - h) / 2} width="6" height={h} rx="3" fill={INK} />)}
        </svg>
    );
}

function LinesArt() {
    const rows: [number, number, number, string][] = [[0, 0, 60, INK], [66, 0, 50, '#FFFFFF'], [0, 18, 34, '#FFFFFF'], [40, 18, 76, INK], [0, 36, 88, INK]];
    return (
        <svg viewBox="0 0 116 45" className="h-11 w-[116px]" aria-hidden>
            {rows.map(([x, y, w, fill]) => <rect key={`${x}-${y}`} x={x} y={y} width={w} height="9" rx="4" fill={fill} />)}
        </svg>
    );
}

function PenArt() {
    return (
        <svg viewBox="0 0 130 44" className="h-11 w-[130px]" aria-hidden>
            <path d="M4 34c12-30 22-30 18-6-2 14 12 8 18-6 4-10 14-8 10 4s8 12 16-2 14-8 12 2 10 8 18-2" fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round" />
            <path d="M98 24l20-20 8 8-20 20-11 3z" fill="#FFFFFF" stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />
        </svg>
    );
}
