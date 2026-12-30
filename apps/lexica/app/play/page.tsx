'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { useLexicaStore } from '../store/lexicaStore';
import { GAME_GOAL, goalMet, playsOn, wordsOn, weekSummary } from '../lib/games/daily';
import { localDate } from '../lib/engagement/ghost';
import { todaysPicks } from '../lib/games/picks';
import { blockedReason } from '../lib/games/playable';
import { emptyMemory, ruleOpening, stallAt, STALLS, type MarketMemory } from '../lib/games/market';
import { loadMemory } from '../lib/games/marketMemory';
import Stall from '../components/brand/Stall';
import { MIN_WORDS, usePool } from './usePool';
import GameIcon from '../components/brand/GameIcon';
import { Emblem } from '../components/brand/Emblem';
import { SectionHero } from '../components/ui/SectionHero';
import { TOPIC_BLOCK } from '../lib/brand';
import { GAME_COLOR, type GameId } from './theme';

type Entry = { id: GameId; name: string; hint: string; tag?: string };

/** The page in the order of docs/LEXICA_GAMES_DESIGN.md, section 3: the market first, then short practices by what you do in them. */
const GROUPS: { title: string; hint: string; games: Entry[] }[] = [
    {
        title: 'Luyện nhanh',
        hint: 'Một hai phút, ôn được nhiều từ',
        games: [
            { id: 'blitz', name: 'Chớp', hint: '60 giây, đúng liền thì điểm nhân lên. Sai mất 3 giây và bị hỏi lại' },
            { id: 'spell', name: 'Gõ', hint: 'Thấy nghĩa và chữ đầu, gõ cả từ' },
            { id: 'rain', name: 'Mưa từ', hint: 'Nghĩa rơi xuống, gõ tiếng Anh để phá trước khi chạm đất' },
        ],
    },
    {
        title: 'Nghe rồi làm theo',
        hint: 'Có người, có chuyện',
        games: [
            { id: 'voice', name: 'Tin nhắn thoại', hint: 'Bạn bè gửi voice, bạn chọn câu trả lời' },
            { id: 'order', name: 'Ghi order', hint: 'Khách gọi món rồi đổi ý, bạn ghi phiếu' },
            { id: 'airport', name: 'Loa sân bay', hint: 'Loa đổi cổng, đổi giờ, bạn sửa trên vé' },
        ],
    },
    {
        title: 'Luyện nghe',
        hint: 'Nghe kỹ từng chữ',
        games: [
            { id: 'dictate', name: 'Nghe chép', hint: 'Nghe một câu, gõ lại, thấy chỗ nghe sai' },
            { id: 'fill', name: 'Nghe và điền', hint: 'Nghe một đoạn ngắn, điền các chỗ trống' },
            { id: 'linked', name: 'Âm nối', hint: 'Gonna, wanna, a nice day: nghe rồi chọn câu đầy đủ' },
        ],
    },
    {
        title: 'Thử thách',
        hint: 'Ván dài hơn, thua được',
        games: [
            { id: 'run', name: 'Hành trình', hint: 'Bảy tầng, mỗi tầng chọn một trong hai cửa. Tim không tự hồi' },
            { id: 'boss', name: 'Trùm cuối', hint: 'Đánh bại trùm bằng cả 12 câu, sai mất tim' },
            { id: 'chain', name: 'Nối chuỗi', hint: 'Từ sau bắt đầu bằng chữ cuối từ trước, đấu với máy' },
        ],
    },
];

/** Older games with the same core (choose one of four). Four of them also come to the market as its guests. */
const MORE: Entry[] = [
    { id: 'cloze', name: 'Điền đoạn', hint: 'Câu thật trong bài đọc, điền từ còn thiếu', tag: 'Reading' },
    { id: 'upgrade', name: 'Nâng cấp câu', hint: 'Chọn cách nói trang trọng nhất cho một câu', tag: 'Writing' },
    { id: 'listen', name: 'Nghe và bắt từ', hint: 'Nghe một từ, chọn đúng chữ' },
    { id: 'liar', name: 'Từ nói dối', hint: 'Bốn cụm, một cụm bị tráo từ. Bắt nó' },
    { id: 'detective', name: 'Thám tử từ', hint: 'Đoán từ qua manh mối, ít manh mối nhiều điểm' },
    { id: 'match', name: 'Ghép', hint: 'Nối sáu cặp từ và nghĩa' },
    { id: 'grid', name: 'Bẫy chữ', hint: 'Tìm 5 từ giấu trong lưới chữ 4×4 từ nghĩa của chúng' },
];

const ALL: Entry[] = [...GROUPS.flatMap((g) => g.games), ...MORE];

/** The market's own block: the learner's stall as it is now, and what tonight brings. */
function MarketHero({ ready }: { ready: boolean }) {
    // Read after mount: the memory is on the device, the page is prerendered.
    const [memory, setMemory] = useState<MarketMemory>(emptyMemory);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- localStorage, once
    useEffect(() => setMemory(loadMemory()), []);
    const stall = stallAt(memory.fame);
    const bigger = STALLS[stall + 1];
    const rule = ruleOpening(memory.nights);
    return (
        <Link
            href={ready ? '/play/game?g=market' : '/play'}
            data-testid="game-tile-market"
            aria-disabled={!ready}
            className={`lx-hard lx-press block overflow-hidden rounded-[28px] p-5 text-[var(--on-block)] lg:flex lg:items-center lg:gap-6 ${ready ? '' : 'pointer-events-none opacity-50'}`}
            style={{ background: TOPIC_BLOCK.study }}
        >
            <span className="block lg:flex-1">
                <span className="block text-[36px] font-extrabold leading-none tracking-[-0.045em]">Chợ Đêm</span>
                <span data-prose className="mt-2 block text-[15px] font-medium leading-snug">Bày sạp bằng chính từ của bạn. Từ sắp quên bán giá cao nhất.</span>
            </span>
            <Stall size={stall} className="mx-auto mt-2 h-36 w-full lg:w-64" />
            <span className="mt-3 flex items-center justify-between gap-3 lg:flex-1">
                <span data-prose className="min-w-0 text-[15px] font-bold leading-snug">
                    {rule ? `Đêm nay có luật mới: ${rule.name}` : bigger && memory.nights > 0 ? `${STALLS[stall].name}, còn ${bigger.fame - memory.fame} phiên là lên ${bigger.name}` : memory.nights > 0 ? STALLS[stall].name : 'Đêm đầu dễ thôi, luật mở dần'}
                </span>
                <span className="lx-hard shrink-0 rounded-2xl bg-accent px-5 py-3 font-extrabold text-on-accent">Mở sạp</span>
            </span>
        </Link>
    );
}

/** "Chơi": games where playing is also reviewing (docs/LEXICA_GAMES_PLAN.md). */
export default function PlayPage() {
    const { known } = usePool();
    const learned = useLexicaStore((s) => s.learnedWords.size);
    const log = useLexicaStore((s) => s.gameLog);
    const [today] = useState(() => localDate());
    const met = goalMet(log ?? {}, today);
    const week = weekSummary(log ?? {}, today);
    const ready = known.length >= MIN_WORDS;
    const plays = playsOn(log ?? {}, today);
    const words = wordsOn(log ?? {}, today);
    const pct = Math.min(100, Math.round((words / GAME_GOAL) * 100));
    const branch = useLexicaStore((s) => s.path?.branch ?? null);
    const progress = useLexicaStore((s) => s.cardProgress);
    const [now] = useState(() => Date.now());
    const due = Object.values(progress).filter((p) => p.nextReviewAt <= now).length;
    const blocked = (id: string) => blockedReason(id, known);
    const picks = todaysPicks(today, branch, due, (id) => !blocked(id));

    return (
        <div className="min-h-screen bg-bg px-4 py-6 lg:py-8">
            <div className="max-w-xl lg:max-w-5xl mx-auto space-y-6">
                <SectionHero
                    color={TOPIC_BLOCK.money}
                    title="Chơi"
                    back="Luyện"
                    hint="Từ sai quay lại phần ôn, từ đúng được tính một lần nhớ."
                    art={<Emblem pose={met ? 'dung' : 'chao'} className="-mb-3 -mr-1 h-28 w-28" />}
                >
                    {/* Today's goal */}
                    <div data-testid="game-goal" className="mt-4">
                        <div className="h-5 overflow-hidden rounded-full border-2 border-[var(--on-block)] bg-white" role="progressbar" aria-label="Mục tiêu hôm nay" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
                            <motion.div className={`h-full bg-accent ${pct > 0 ? 'border-r-2 border-[var(--on-block)]' : ''}`} initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.6 }} />
                        </div>
                        <p className="mt-2 text-[15px] font-extrabold">
                            {met ? 'Xong mục tiêu hôm nay' : `Hôm nay ôn ${Math.min(words, GAME_GOAL)}/${GAME_GOAL} từ qua chơi`}
                        </p>
                        {week.plays > 0 && (
                            <p className="text-sm font-medium">
                                {plays} ván hôm nay · tuần này {week.plays} ván{week.best ? `, cao nhất ${week.best} điểm` : ''}
                            </p>
                        )}
                    </div>
                </SectionHero>

                {!ready && (
                    <p data-testid="play-locked" className="lx-soft rounded-[18px] bg-surface p-4 text-sm text-ink-2">
                        Cần học ít nhất {MIN_WORDS} từ để chơi (bạn có {learned}). <Link href="/today" className="text-accent underline">Học tiếp</Link>
                    </p>
                )}

                <MarketHero ready={ready} />

                <section aria-label="Hợp với bạn hôm nay" data-testid="game-picks">
                    <h2 className="mb-3 text-xl font-extrabold tracking-[-0.03em] text-ink">Hợp với bạn hôm nay</h2>
                    {/* Three blocks: the challenge of the day is wide, the other two sit side by side. */}
                    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                        {picks.map(({ id, why }, i) => {
                            const g = ALL.find((x) => x.id === id);
                            if (!g) return null;
                            return (
                                <Link
                                    key={id}
                                    href={ready ? `/play/game?g=${id}` : '/play'}
                                    aria-disabled={!ready}
                                    className={`lx-hard lx-press relative flex flex-col overflow-hidden rounded-[24px] p-4 text-[var(--on-block)] ${i === 0 ? 'col-span-2 min-h-[150px]' : 'min-h-[164px]'} ${ready ? '' : 'pointer-events-none opacity-50'}`}
                                    style={{ background: GAME_COLOR[id] }}
                                >
                                    <span data-prose className="block text-[13px] font-bold leading-tight">{why}</span>
                                    <span className={`mt-1 block font-extrabold leading-[1.05] tracking-[-0.04em] ${i === 0 ? 'text-[32px]' : g.name.length > 12 ? 'text-base' : g.name.length > 10 ? 'text-lg' : 'text-[23px]'}`}>{g.name}</span>
                                    {i === 0 && <span data-prose className="mt-2 block max-w-[68%] text-sm font-medium leading-snug">{g.hint}</span>}
                                    <GameIcon game={id} className={`pointer-events-none absolute ${i === 0 ? '-bottom-3 -right-2 h-28 w-28' : '-bottom-2 -right-1 h-20 w-20'}`} />
                                </Link>
                            );
                        })}
                    </div>
                </section>

                {GROUPS.map((g) => (
                    <section key={g.title} aria-label={g.title}>
                        <h2 className="text-xl font-extrabold tracking-[-0.03em] text-ink">{g.title}</h2>
                        <p className="mb-3 text-[15px] text-muted">{g.hint}</p>
                        <div className="grid grid-cols-3 gap-2.5 lg:gap-3">
                            {g.games.map(({ id, name, hint }) => {
                                const why = blocked(id);
                                const open = ready && !why;
                                return (
                                    <Link
                                        key={id}
                                        data-testid={`game-tile-${id}`}
                                        href={open ? `/play/game?g=${id}` : '/play'}
                                        aria-disabled={!open}
                                        aria-label={`${name}. ${(ready && why) || hint}`}
                                        className={`lx-soft lx-press flex flex-col overflow-hidden rounded-[20px] bg-surface ${open ? '' : 'pointer-events-none opacity-50'}`}
                                    >
                                        <span className="flex h-20 items-center justify-center border-b-2 border-[var(--outline)] text-[var(--on-block)]" style={{ background: GAME_COLOR[id] }}>
                                            <GameIcon game={id} className="h-12 w-12" />
                                        </span>
                                        <span className="flex flex-1 flex-col p-2.5 lg:p-4">
                                            <span data-prose className="text-[15px] font-extrabold leading-tight text-ink lg:text-lg">{name}</span>
                                            {ready && why
                                                ? <span className="mt-1 text-[13px] leading-snug text-muted">{why}</span>
                                                : <span data-prose className="mt-1 hidden text-sm leading-snug text-muted lg:block">{hint}</span>}
                                        </span>
                                    </Link>
                                );
                            })}
                        </div>
                    </section>
                ))}

                <details data-testid="more-games" className="lx-soft group/fold rounded-[20px] bg-surface">
                    <summary className="flex min-h-14 cursor-pointer list-none items-center gap-2 px-4 py-3">
                        <span className="min-w-0">
                            <span className="block text-[17px] font-extrabold text-ink">Game khác</span>
                            <span className="block text-sm text-muted">{MORE.length} game chọn đáp án và ghép chữ</span>
                        </span>
                        <ChevronDown className="ml-auto h-5 w-5 shrink-0 text-muted transition-transform group-open/fold:rotate-180" />
                    </summary>
                    <ul className="divide-y divide-line px-4 pb-2 lg:grid lg:grid-cols-2 lg:gap-x-8">
                        {MORE.map(({ id, name, hint, tag }) => {
                            const why = blocked(id);
                            const open = ready && !why;
                            return (
                                <li key={id}>
                                    <Link
                                        data-testid={`game-tile-${id}`}
                                        href={open ? `/play/game?g=${id}` : '/play'}
                                        aria-disabled={!open}
                                        className={`flex items-center gap-3 py-3 ${open ? '' : 'pointer-events-none opacity-50'}`}
                                    >
                                        <span className="lx-soft flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-[var(--on-block)]" style={{ background: GAME_COLOR[id] }}>
                                            <GameIcon game={id} className="h-7 w-7" />
                                        </span>
                                        <span className="min-w-0">
                                            <span className="block font-extrabold text-ink">{name}{tag && <span className="ml-2 text-[13px] font-bold text-muted">{tag}</span>}</span>
                                            <span className="block text-sm leading-snug text-ink-2">{(ready && why) || hint}</span>
                                        </span>
                                    </Link>
                                </li>
                            );
                        })}
                    </ul>
                </details>
            </div>
        </div>
    );
}
