'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Ear } from 'lucide-react';
import { SOUND_KINDS, SOUND_LABEL } from '@cortex/classroom-lexica';
import { FRIEND_NAME, type FriendId } from '../data/listenScenes';
import { TOPIC_BLOCK } from '../lib/brand';
import { localDate } from '../lib/engagement/ghost';
import { blockedReason } from '../lib/games/playable';
import { nextChat, nextTrip, readPlayed, SCENE_NAME, sceneForToday, type PlayedAt, type SceneKind } from '../lib/games/scenes';
import { practiceSuggestion } from '../lib/pronunciation/soundLog';
import { useLexicaStore } from '../store/lexicaStore';
import GameIcon from '../components/brand/GameIcon';
import { Emblem } from '../components/brand/Emblem';
import { WaveArt } from '../components/brand/PracticeArt';
import { buttonClass } from '../components/ui';
import { BlockTile, TileText } from '../components/ui/BlockTile';
import { SectionHero } from '../components/ui/SectionHero';
import { Person } from '../play/scenes/parts';
import { GAME_COLOR, type GameId } from '../play/theme';
import { MIN_WORDS, usePool } from '../play/usePool';

const SCENES: { id: SceneKind; hint: string }[] = [
    { id: 'voice', hint: 'Bạn bè gửi voice, bạn chọn câu trả lời' },
    { id: 'order', hint: 'Khách gọi món rồi đổi ý, bạn ghi phiếu' },
    { id: 'airport', hint: 'Loa đổi cổng, đổi giờ, bạn sửa trên vé' },
];

const CLOSE: { id: GameId; name: string; hint: string }[] = [
    { id: 'dictate', name: 'Nghe chép', hint: 'Nghe một câu, gõ lại, thấy chỗ nghe sai' },
    { id: 'fill', name: 'Nghe và điền', hint: 'Nghe một đoạn ngắn, điền các chỗ trống' },
    { id: 'linked', name: 'Âm nối', hint: 'Gonna, wanna: nghe rồi chọn câu đầy đủ' },
    { id: 'listen', name: 'Nghe và bắt từ', hint: 'Nghe một từ, chọn đúng chữ' },
];

/** What waits in the next scene, in one line, and who is speaking when it is a friend. */
function nextUp(kind: SceneKind, played: PlayedAt, learned: (id: string) => boolean): { line: string; who?: FriendId } {
    if (kind === 'voice') {
        const chat = nextChat(played, learned);
        return { line: `${FRIEND_NAME[chat.who]} vừa gửi tin thoại. ${chat.about}.`, who: chat.who };
    }
    if (kind === 'airport') return { line: `Chuyến bay đi ${nextTrip(played).to} sắp có thông báo.` };
    return { line: 'Quán đang đông, ba khách chờ bạn ghi món.' };
}

/**
 * "Nghe": everything for the ears on one page. Today's scene comes first (someone is
 * talking, the learner acts on it), then the other scenes, then close listening, then
 * telling near sounds apart. The exercises themselves are the games in app/play.
 */
export default function ListenPage() {
    const { known } = usePool();
    const branch = useLexicaStore((s) => s.path?.branch ?? null);
    const daysDone = useLexicaStore((s) => s.daysDone.length);
    const journeys = useLexicaStore((s) => s.journeys);
    const soundLog = useLexicaStore((s) => s.soundLog);
    // Read after mount: the log is on the device, the page is prerendered.
    const [played, setPlayed] = useState<PlayedAt | null>(null);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- localStorage, once
    useEffect(() => setPlayed(readPlayed()), []);
    const [today] = useState(() => localDate());
    const kind = sceneForToday(branch, daysDone);
    const up = useMemo(() => nextUp(kind, played ?? {}, (id) => Boolean(journeys[id])), [kind, played, journeys]);
    const sound = practiceSuggestion(soundLog ?? {}, today) ?? SOUND_KINDS[Number(today.slice(8)) % SOUND_KINDS.length];

    return (
        <div className="min-h-screen bg-bg px-4 py-6 lg:py-8">
            <div className="mx-auto max-w-xl space-y-7 lg:max-w-4xl">
                <SectionHero color={TOPIC_BLOCK.study} title="Nghe" back="Luyện" hint="Hai phút một chuyện, nghe xong là làm theo." art={<Emblem pose="nghe" className="-mb-2 -mr-2 h-28 w-28" />}>
                    <Link href={`/play/game?g=${kind}`} data-testid="listen-next" className="lx-press mt-4 block rounded-[22px] border-2 border-[var(--on-block)] bg-white p-4">
                        <span className="flex items-center gap-3.5">
                            {up.who && <Person who={up.who} className="h-16 w-16 shrink-0" />}
                            {!up.who && <GameIcon game={kind} className="h-14 w-14 shrink-0" />}
                            <span className="min-w-0">
                                <span className="block text-sm font-bold">{SCENE_NAME[kind]}</span>
                                <span data-prose className="mt-0.5 block text-lg font-extrabold leading-snug tracking-[-0.02em]">{up.line}</span>
                            </span>
                        </span>
                        <span className={buttonClass('primary', 'lg', 'mt-4 w-full justify-between')}>
                            Nghe luôn <span aria-hidden className="origin-right scale-75"><WaveArt /></span>
                        </span>
                    </Link>
                </SectionHero>

                <section aria-labelledby="listen-scenes">
                    <h2 id="listen-scenes" className="mb-3 text-2xl font-extrabold tracking-[-0.03em] text-ink">Nghe rồi làm theo</h2>
                    <div className="grid gap-3 lg:grid-cols-3">
                        {SCENES.map((s) => (
                            <BlockTile key={s.id} href={`/play/game?g=${s.id}`} data-testid={`listen-${s.id}`} color={GAME_COLOR[s.id]} className="min-h-[112px] items-center gap-3 p-4 pr-[104px]">
                                <TileText title={SCENE_NAME[s.id]} hint={s.hint} />
                                <GameIcon game={s.id} className="pointer-events-none absolute -bottom-2 -right-2 h-28 w-28" />
                            </BlockTile>
                        ))}
                    </div>
                </section>

                <section aria-labelledby="listen-close">
                    <h2 id="listen-close" className="text-2xl font-extrabold tracking-[-0.03em] text-ink">Nghe kỹ từng chữ</h2>
                    <p className="mb-3 text-[15px] text-muted">{known.length < MIN_WORDS ? `Mở khi bạn đã học ${MIN_WORDS} từ, vì bài nghe dùng chính từ của bạn.` : 'Bằng chính từ bạn đã học'}</p>
                    <ul className="grid gap-2.5 lg:grid-cols-2">
                        {CLOSE.map((g) => {
                            const why = blockedReason(g.id, known);
                            const open = known.length >= MIN_WORDS && !why;
                            return (
                                <li key={g.id}>
                                    <Link href={open ? `/play/game?g=${g.id}` : '/listen'} aria-disabled={!open} data-testid={`listen-${g.id}`} className={`lx-soft lx-press flex min-h-[76px] items-center gap-3.5 rounded-[22px] bg-surface p-3 ${open ? '' : 'pointer-events-none opacity-50'}`}>
                                        <span className="flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-2xl border-2 border-[var(--on-block)] text-[var(--on-block)]" style={{ background: GAME_COLOR[g.id] }}>
                                            <GameIcon game={g.id} className="h-8 w-8" />
                                        </span>
                                        <span className="min-w-0 flex-1">
                                            <span className="block text-lg font-extrabold leading-tight tracking-[-0.02em] text-ink">{g.name}</span>
                                            <span data-prose className="mt-0.5 block text-sm leading-snug text-muted">{why ?? g.hint}</span>
                                        </span>
                                        <ArrowRight className="h-5 w-5 shrink-0 text-ink" />
                                    </Link>
                                </li>
                            );
                        })}
                    </ul>
                </section>

                <BlockTile href={`/speak?sound=${sound}`} data-testid="listen-sounds" color={TOPIC_BLOCK.social} className="min-h-[104px] items-center gap-4 p-4">
                    <Ear className="h-12 w-12 shrink-0" strokeWidth={2.4} />
                    <TileText title="Âm gần giống" hint={`Hôm nay: ${SOUND_LABEL[sound]}. Nghe nhiều giọng, chọn đúng từ.`} />
                </BlockTile>
            </div>
        </div>
    );
}
