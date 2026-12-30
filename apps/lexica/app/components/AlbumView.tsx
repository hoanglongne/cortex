'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ArrowRight, Gift, Hammer, Leaf, Lock, Shield, Snowflake, Sparkles, Sprout, Ticket, Trophy, Wand2, X } from 'lucide-react';
import { useLexicaStore } from '../store/lexicaStore';
import { getAlbumCards, getCard, getCurrentDrop, getQuotes, useContentVersion } from '../lib/content/repository';
import { buildSets, isOwned, seasonOpen, setProgress, type CollectionSet } from '../lib/engagement/collection';
import { CONCEPTS, editionPerks, markExplained, nextExplainer, nextGoal, PERK_LABEL, readExplained, secondExample, walletLines, walletVisible, type Concept } from '../lib/engagement/albumGuide';
import { scenarioFor } from '../lib/content/persona';
import InTheWild from './InTheWild';
import WordCard from './WordCard';
import { AudioService } from '../lib/audio/AudioService';
import type { UserCardProgress } from '../lib/eloAlgorithm';
import { EDITION_LABEL, EDITION_RANK, type BoxItem, type Edition, type EconomyState, type OwnedEdition, useEconomy } from '../lib/engagement/economy';
import { RevealModal, useReel } from './RevealReel';
import { Burst, GRADE_OF_EDITION, Shaker, useBuildUp, useLanding, useReelTick, type Grade } from './RevealFx';
import AuthGate from './AuthGate';
import { shareCardImage } from '../lib/engagement/shareCard';
import { TOPIC_BLOCK } from '../lib/brand';
import { capture } from '../lib/productAnalytics';
import { TOPICS, topicOf, type TopicId } from '../lib/engagement/collection';
import { Emblem } from './brand/Emblem';
import TopicIcon from './brand/TopicIcon';
import { buttonClass } from './ui';

const STATE_ICON = { seed: Sprout, sprout: Leaf, gold: Sparkles, mastered: Trophy } as const;
const STATE_LABEL = { seed: 'Mầm non', sprout: 'Đang nhớ', gold: 'Thuộc tốt', mastered: 'Thành thạo' } as const;
const EDITION_CLASS: Record<Edition, string> = {
    common: '',
    silver: 'lx-edition-silver',
    holo: 'lx-edition-holo',
    legendary: 'lx-edition-legendary',
};
const EDITIONS: Edition[] = ['common', 'silver', 'common', 'holo', 'common', 'silver', 'legendary', 'common'];

function daysLeft(iso?: string): number | null {
    if (!iso) return null;
    return Math.max(0, Math.ceil((Date.parse(iso) - Date.now()) / 86_400_000));
}

/** An edition on a coloured card: an inner frame and a small tag in its own colour. */
const EDITION_COLOR: Record<Exclude<Edition, 'common'>, string> = { silver: '#E3E6EB', holo: '#C6F432', legendary: '#F2C230' };

/** Short label printed on a card of this edition (none for Common). */
function editionTag(owned: OwnedEdition | undefined): string | null {
    if (!owned || owned.edition === 'common') return null;
    if (owned.edition === 'legendary') return owned.serial != null ? `No.${String(owned.serial).padStart(4, '0')}` : 'H.THOẠI';
    return owned.edition === 'silver' ? 'BẠC' : 'HOLO';
}

/** One album: a topic (its sets are the pages) or a season. */
interface Album {
    key: string;
    label: string;
    topic: TopicId | null;
    sets: CollectionSet[];
}

function toAlbums(sets: CollectionSet[]): Album[] {
    const seasons = sets.filter((s) => s.kind === 'season').map((s) => ({ key: s.id, label: s.label, topic: null, sets: [s] }));
    const topics = TOPICS.map((t) => ({ key: t.id, label: t.label, topic: t.id, sets: sets.filter((s) => s.kind === 'topic' && s.id.split('-')[0] === t.id) }));
    return [...seasons, ...topics].filter((a) => a.sets.length > 0);
}

/** The page to open first: the unfinished one with the most cards in it. */
function startPage(album: Album, progress: Record<string, UserCardProgress>): number {
    let best = 0;
    let most = -1;
    album.sets.forEach((set, i) => {
        const p = setProgress(set, progress);
        if (!p.complete && p.owned > most) {
            most = p.owned;
            best = i;
        }
    });
    return best;
}

const albumColor = (album: Album) => (album.topic ? TOPIC_BLOCK[album.topic] : TOPIC_BLOCK.love);

type Reveal =
    | { kind: 'mint'; cardId: string; edition: Edition; serial: number | null; boxes: number }
    | { kind: 'reroll'; cardId: string; rolled: Edition; kept: boolean; refund: number; edition: Edition }
    | { kind: 'box'; item: BoxItem };

export default function AlbumView() {
    const version = useContentVersion();
    const cardProgress = useLexicaStore((s) => s.cardProgress);
    const economy = useEconomy();
    // How many learners open the Album (docs/LEXICA_UI_B_ROLLOUT.md §8).
    useEffect(() => capture('album_open'), []);
    const [openId, setOpenId] = useState<string | null>(null);
    const [selected, setSelected] = useState<string | null>(null);
    const [reveal, setReveal] = useState<Reveal | null>(null);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');

    const sets = useMemo(() => {
        void version;
        const drop = getCurrentDrop();
        return buildSets(getAlbumCards(useLexicaStore.getState().cardProgress), drop ? { [drop.id]: drop.title } : {});
    }, [version]);

    const albums = useMemo(() => toAlbums(sets), [sets]);
    const opened = albums.find((a) => a.key === openId) ?? null;
    const top = useRef<HTMLDivElement>(null);
    const openAlbum = (key: string | null) => {
        setOpenId(key);
        // The two views differ a lot in height: start each from its top.
        requestAnimationFrame(() => top.current?.scrollIntoView({ block: 'start' }));
    };

    const totals = useMemo(() => {
        const all = sets.reduce((n, s) => n + s.cardIds.length, 0);
        let owned = 0;
        let complete = 0;
        for (const set of sets) {
            const p = setProgress(set, cardProgress);
            owned += p.owned;
            if (p.complete) complete++;
        }
        return { all, owned, complete };
    }, [sets, cardProgress]);

    // Completed sets are claimed by EngagementSync, wherever they were completed.
    const [seen, setSeen] = useState<Set<Concept>>(() => (typeof window === 'undefined' ? new Set() : readExplained()));
    const [showGuide, setShowGuide] = useState(false);
    const [showSignIn, setShowSignIn] = useState(false);

    const run = async (fn: () => Promise<void>) => {
        setBusy(true);
        setError('');
        try {
            await fn();
        } catch (err) {
            setError(err instanceof Error ? err.message : String(err));
        } finally {
            setBusy(false);
        }
    };

    const state = economy.state;
    const signedOut = economy.status === 'signed-out';
    const word = (id: string) => getCard(id)?.word ?? id;
    const goals = nextGoal({ sets, progress: cardProgress, economy: state, word });
    const explainer = nextExplainer(seen, {
        wallet: state?.wallet ?? null,
        readyToMint: state?.ready.length ?? 0,
        minted: state ? Object.keys(state.editions).length : 0,
    });
    const actions = {
        mint: (cardId: string) =>
            run(async () => {
                const r = await economy.mint(cardId);
                setReveal({ kind: 'mint', cardId, edition: r.edition, serial: r.serial, boxes: r.boxes_earned });
            }),
        reroll: (cardId: string) =>
            run(async () => {
                const r = await economy.reroll(cardId);
                setReveal({ kind: 'reroll', cardId, ...r });
            }),
        upgrade: (cardId: string) => run(() => economy.upgrade(cardId)),
        buyTicket: () => run(() => economy.buyTicket()),
        openBox: () =>
            run(async () => {
                const item = await economy.openBox();
                setReveal({ kind: 'box', item });
            }),
    };

    return (
        <div data-testid="album-view" ref={top} className="scroll-mt-4 md:scroll-mt-20">
            {opened ? (
                <AlbumPages key={opened.key} album={opened} progress={cardProgress} economy={state} onBack={() => openAlbum(null)} onSelect={setSelected} />
            ) : (
                <div className="space-y-4">
                    <div data-testid="album-next" className="lx-hard relative overflow-hidden rounded-[24px] p-4 pr-28 text-[var(--on-block)]" style={{ background: TOPIC_BLOCK.money }}>
                        <p className="flex items-baseline gap-2">
                            <span className="text-[40px] font-extrabold leading-none tracking-[-0.045em] tabular-nums">{totals.owned}</span>
                            <span className="whitespace-nowrap text-sm font-bold">/ {totals.all.toLocaleString('vi-VN')} thẻ</span>
                        </p>
                        <ul className="mt-3 space-y-1.5">
                            {goals.map((g) => (
                                <li key={g.text} className="text-[15px] font-bold leading-snug" data-prose>
                                    {g.text}
                                    {g.reward && (
                                        <span className="ml-1.5 inline-flex items-center gap-1 whitespace-nowrap rounded-lg border-2 border-[var(--on-block)] bg-white px-1.5 text-xs font-extrabold">
                                            <ArrowRight className="h-3 w-3" /> {g.reward}
                                        </span>
                                    )}
                                </li>
                            ))}
                        </ul>
                        <button onClick={() => setShowGuide(true)} className="mt-2 text-sm font-bold underline underline-offset-4" aria-label="Từ điển Album">
                            Album là gì?
                        </button>
                        <Emblem pose={totals.owned > 0 ? 'dung' : 'chao'} className="pointer-events-none absolute -bottom-5 -right-3 h-32 w-32" />
                    </div>

                    {explainer && (
                        <div data-testid="album-explainer" className="lx-soft flex items-start gap-3 rounded-2xl bg-surface p-4">
                            <p className="flex-1 text-sm text-ink-2">
                                <span className="font-extrabold text-ink">{explainer.name}:</span> {explainer.line}
                            </p>
                            <button onClick={() => setSeen(markExplained(explainer.id))} className="shrink-0 text-sm font-bold text-ink underline underline-offset-4">
                                Hiểu rồi
                            </button>
                        </div>
                    )}

                    {signedOut && (
                        <div>
                            <p className="px-1 text-sm text-muted">
                                Đăng nhập để nhận quà khi đủ bộ.{' '}
                                <button onClick={() => setShowSignIn(!showSignIn)} className="font-bold text-ink underline underline-offset-4">
                                    Đăng nhập
                                </button>
                            </p>
                            {showSignIn && (
                                <div className="mt-3">
                                    <AuthGate reason="Đăng nhập để sưu tầm thẻ trên mọi máy." redirectPath="/learned?view=album" />
                                </div>
                            )}
                        </div>
                    )}
                    {state && walletVisible(state) && <WalletBar state={state} busy={busy} onOpenBox={actions.openBox} onBuyTicket={actions.buyTicket} onMintNext={() => state.ready[0] && actions.mint(state.ready[0])} />}
                    {error && <p role="alert" className="lx-soft rounded-xl !border-danger bg-surface px-3 py-2 text-sm font-medium text-danger">{error}</p>}

                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                        {albums.map((a) => (
                            <AlbumCover key={a.key} album={a} progress={cardProgress} onOpen={() => openAlbum(a.key)} />
                        ))}
                    </div>
                </div>
            )}

            <AnimatePresence>
                {selected && (
                    <CardSheet
                        cardId={selected}
                        progress={cardProgress[selected]}
                        economy={state}
                        busy={busy}
                        onClose={() => setSelected(null)}
                        actions={actions}
                    />
                )}
            </AnimatePresence>
            <AnimatePresence>{reveal && <RevealView reveal={reveal} onClose={() => setReveal(null)} />}</AnimatePresence>
            <AnimatePresence>{showGuide && <AlbumDictionary onClose={() => setShowGuide(false)} />}</AnimatePresence>
        </div>
    );
}

function WalletBar({
    state,
    busy,
    onOpenBox,
    onBuyTicket,
    onMintNext,
}: {
    state: EconomyState;
    busy: boolean;
    onOpenBox: () => void;
    onBuyTicket: () => void;
    onMintNext: () => void;
}) {
    const w = state.wallet;
    const price = state.config.prices.ticket;
    return (
        <div className="lx-hard space-y-3 rounded-[24px] bg-surface p-3">
            <ul className="grid grid-cols-2 gap-2">
                {walletLines(state).map((line) => (
                    <li key={line.key} className="rounded-2xl border-2 border-[var(--outline)] p-3 text-[var(--on-block)]" style={{ background: WALLET_COLOR[line.key] }}>
                        <p className="flex items-center justify-between text-sm font-bold">
                            {line.name} {WALLET_ICON[line.key]}
                        </p>
                        <p className="mt-1 text-[28px] font-extrabold leading-none tracking-[-0.04em] tabular-nums">{line.amount}</p>
                        <p className="mt-1.5 text-xs font-medium leading-snug">{line.use}</p>
                    </li>
                ))}
            </ul>
            <div className="flex flex-wrap gap-2 empty:hidden">
                {state.ready.length > 0 && (
                    <button disabled={busy} onClick={onMintNext} className={buttonClass('primary', 'md', 'min-w-36 flex-1')}>
                        <Hammer className="h-4 w-4" /> Đúc thẻ ({state.ready.length})
                    </button>
                )}
                {w.boxes > 0 && (
                    <button disabled={busy} onClick={onOpenBox} className={buttonClass(state.ready.length > 0 ? 'secondary' : 'primary', 'md', 'min-w-36 flex-1')}>
                        <Gift className="h-4 w-4" /> Mở hộp
                    </button>
                )}
                {w.dust >= price && (
                    <button disabled={busy} onClick={onBuyTicket} className={buttonClass('secondary', 'md', 'min-w-36 flex-1')}>
                        <Ticket className="h-4 w-4" /> Đổi vé ({price} Bụi)
                    </button>
                )}
            </div>
            <details className="px-1 text-xs text-muted">
                <summary className="cursor-pointer">Tỉ lệ công khai</summary>
                <p className="mt-2 leading-relaxed">
                    Đúc: Huyền thoại {pct(state.config.mint_odds.legendary)} · Holo {pct(state.config.mint_odds.holo)} · Bạc {pct(state.config.mint_odds.silver)} · Thường còn lại.
                    <br />
                    Chắc chắn ra Holo trở lên sau {state.config.pity.holo_after} lần đúc không có Holo (còn {Math.max(0, state.config.pity.holo_after - w.since_holo)}).
                    <br />
                    Hộp: {state.config.box_table.map((b) => `${b.item === 'dust' ? `${b.amount} Bụi` : b.item === 'ticket' ? 'Vé quay lại' : 'Đóng băng'} ${pct(b.p)}`).join(' · ')}
                </p>
            </details>
        </div>
    );
}

const pct = (p: number) => `${(p * 100).toFixed(p < 0.01 ? 1 : 0)}%`;

const WALLET_COLOR = { boxes: TOPIC_BLOCK.food, dust: TOPIC_BLOCK.study, ticket: TOPIC_BLOCK.love, freeze: TOPIC_BLOCK.life } as const;

const WALLET_ICON = {
    boxes: <Gift className="w-4 h-4" />,
    dust: <Sparkles className="w-4 h-4" />,
    ticket: <Ticket className="w-4 h-4" />,
    freeze: <Snowflake className="w-4 h-4" />,
} as const;

/** The cover of one album: its topic colour and icon, how many cards are in it. */
function AlbumCover({ album, progress, onOpen }: { album: Album; progress: Record<string, UserCardProgress>; onOpen: () => void }) {
    const parts = album.sets.map((s) => setProgress(s, progress));
    const owned = parts.reduce((n, p) => n + p.owned, 0);
    const total = parts.reduce((n, p) => n + p.total, 0);
    const full = parts.filter((p) => p.complete).length;
    const season = album.topic === null ? album.sets[0] : null;
    const left = season ? daysLeft(season.expiresAt) : null;
    return (
        <button
            type="button"
            data-testid={`album-${album.key}`}
            onClick={onOpen}
            className={`lx-hard lx-press flex min-h-[148px] flex-col justify-between gap-3 rounded-[24px] p-3.5 text-left text-[var(--on-block)] ${season ? 'col-span-full' : ''}`}
            style={{ background: albumColor(album) }}
        >
            <span className="flex w-full items-start justify-between gap-2">
                {album.topic ? <TopicIcon topic={album.topic} className="h-11 w-11" /> : <Sparkles className="h-9 w-9" />}
                {full > 0 && <Badge>{full === parts.length ? 'Đủ bộ' : `${full} trang đủ`}</Badge>}
                {full === 0 && season && <Badge>{seasonOpen(season) ? (left !== null ? `còn ${left} ngày` : 'mùa này') : 'đã đóng'}</Badge>}
            </span>
            <span className="block w-full">
                <span className="block text-[clamp(16px,4.6vw,19px)] font-extrabold leading-tight tracking-[-0.03em]">{album.label}</span>
                <span className="mt-0.5 block text-sm font-medium tabular-nums">
                    {owned}/{total} thẻ
                </span>
                <span className="mt-2 block h-3 w-full overflow-hidden rounded-full border-2 border-[var(--on-block)] bg-white">
                    <span className="block h-full bg-[var(--on-block)]" style={{ width: `${total ? Math.max(owned > 0 ? 4 : 0, (owned / total) * 100) : 0}%` }} />
                </span>
            </span>
        </button>
    );
}

function Badge({ children }: { children: React.ReactNode }) {
    return <span className="whitespace-nowrap rounded-full border-2 border-[var(--on-block)] bg-white px-2 py-0.5 text-xs font-extrabold">{children}</span>;
}

/** An open album: its pages, and the cards of one page with a dashed slot for each card still missing. */
function AlbumPages({ album, progress, economy, onBack, onSelect }: { album: Album; progress: Record<string, UserCardProgress>; economy: EconomyState | null; onBack: () => void; onSelect: (id: string) => void }) {
    const [page, setPage] = useState(() => startPage(album, progress));
    const set = album.sets[page];
    const p = setProgress(set, progress);
    const closed = set.kind === 'season' && !seasonOpen(set);
    const allSilver = p.complete && economy !== null && set.cardIds.every((id) => economy.editions[id] && economy.editions[id].edition !== 'common');
    const missing = p.total - p.owned;
    return (
        <section className="lx-hard overflow-hidden rounded-[28px] bg-surface" data-testid="album-pages">
            <header className="border-b-2 border-[var(--outline)] p-4 text-[var(--on-block)]" style={{ background: albumColor(album) }}>
                <button type="button" onClick={onBack} className="-m-2 mb-1 inline-flex items-center gap-1 p-2 text-sm font-bold">
                    <ArrowLeft className="h-4 w-4" /> Các bộ khác
                </button>
                <div className="flex items-end justify-between gap-3">
                    <h2 className="text-[30px] font-extrabold leading-none tracking-[-0.04em]">{album.label}</h2>
                    {album.topic && <TopicIcon topic={album.topic} className="h-12 w-12 shrink-0" />}
                </div>
                {album.sets.length > 1 && (
                    <div role="tablist" aria-label="Trang" className="mt-4 flex flex-wrap gap-1.5">
                        {album.sets.map((s, i) => {
                            const full = setProgress(s, progress).complete;
                            return (
                                <button key={s.id} type="button" role="tab" aria-selected={i === page} aria-label={`Trang ${i + 1}${full ? ', đủ' : ''}`} onClick={() => setPage(i)} className={`h-10 min-w-10 rounded-xl border-2 border-[var(--on-block)] px-2 text-[15px] font-extrabold ${i === page ? 'bg-[var(--on-block)] text-white' : full ? 'bg-accent' : 'bg-white'}`}>
                                    {i + 1}
                                </button>
                            );
                        })}
                    </div>
                )}
            </header>
            <div className="p-3 sm:p-4">
                <p className="mb-3 flex items-center justify-between gap-2 px-1 text-sm font-bold text-ink">
                    <span>{p.complete ? (allSilver ? 'Đủ bộ, toàn Bạc trở lên' : 'Đủ bộ') : closed ? 'Mùa này đã đóng' : `Còn ${missing} từ là đủ bộ`}</span>
                    <span className="tabular-nums text-muted">
                        {p.owned}/{p.total}
                    </span>
                </p>
                {/* Cards you have, big; the ones still missing, small below, so a new page is not a wall of empty slots. */}
                <div className="grid grid-cols-3 gap-2.5 empty:hidden sm:grid-cols-5">
                    {set.cardIds.map((id) => {
                        const cp = progress[id];
                        return cp && isOwned(cp) ? <AlbumCard key={id} id={id} progress={cp} owned={economy?.editions[id]} ready={economy?.ready.includes(id) ?? false} onSelect={onSelect} /> : null;
                    })}
                </div>
                {missing > 0 && (
                    <ul className={`grid grid-cols-6 gap-1.5 sm:grid-cols-9 ${p.owned > 0 ? 'mt-4' : ''}`} aria-label={`${missing} thẻ chưa có`}>
                        {set.cardIds.map((id, i) =>
                            progress[id] && isOwned(progress[id]) ? null : (
                                <li key={id} className="flex aspect-[3/4] items-center justify-center rounded-lg border-2 border-dashed border-line-strong text-sm font-extrabold text-subtle tabular-nums">
                                    {closed ? <Lock className="h-4 w-4" /> : i + 1}
                                </li>
                            ),
                        )}
                    </ul>
                )}
            </div>
        </section>
    );
}

function AlbumCard({ id, progress, owned, ready, onSelect }: { id: string; progress: UserCardProgress; owned?: OwnedEdition; ready: boolean; onSelect: (id: string) => void }) {
    const card = getCard(id);
    const raw = card?.word ?? id;
    const word = raw === raw.toUpperCase() ? raw.toLowerCase() : raw;
    // Sized by its longest part, so a long word stays on one line in a slot about 90px wide.
    const longest = Math.max(...word.split(/[\s-]+/).map((w) => w.length));
    const size = Math.min(17, Math.max(9, Math.floor(68 / (longest * 0.56))));
    const Icon = STATE_ICON[progress.state];
    const tag = editionTag(owned);
    // Legendary is framed in ink with gold text: gold on the yellow Tiền bạc cards would not show.
    const legendary = owned?.edition === 'legendary';
    const frame = legendary ? '#16150F' : owned && owned.edition !== 'common' ? EDITION_COLOR[owned.edition] : null;
    return (
        <button
            type="button"
            onClick={() => onSelect(id)}
            className="lx-press flex aspect-[3/4] flex-col justify-between rounded-2xl border-2 border-[var(--outline)] p-2.5 text-left text-[var(--on-block)]"
            style={{ background: TOPIC_BLOCK[topicOf({ scenario: card?.scenario })], boxShadow: `${frame ? `inset 0 0 0 4px ${frame}, inset 0 0 0 5.5px var(--on-block), ` : ''}2px 2px 0 var(--outline)` }}
        >
            <span className="flex items-center justify-between gap-1">
                <Icon className="h-4 w-4 shrink-0" aria-label={STATE_LABEL[progress.state]} />
                {ready && <span className="rounded-md border-[1.5px] border-[var(--on-block)] bg-accent px-1 text-[10px] font-extrabold">Đúc</span>}
                {tag && <span className="whitespace-nowrap rounded-md border-[1.5px] border-[var(--on-block)] px-1 text-[9px] font-extrabold" style={{ background: frame ?? '#FFFFFF', color: legendary ? EDITION_COLOR.legendary : undefined }}>{tag}</span>}
            </span>
            <span className="font-extrabold leading-[1.1] tracking-[-0.02em]" style={{ fontSize: size }} data-prose>
                {word}
                <span className="mt-1 line-clamp-2 text-[11px] font-medium leading-[1.2] tracking-normal">{card?.translationHint}</span>
            </span>
        </button>
    );
}

function CardSheet({
    cardId,
    progress,
    economy,
    busy,
    onClose,
    actions,
}: {
    cardId: string;
    progress?: UserCardProgress;
    economy: EconomyState | null;
    busy: boolean;
    onClose: () => void;
    actions: { mint: (id: string) => void; reroll: (id: string) => void; upgrade: (id: string) => void };
}) {
    const card = getCard(cardId);
    const archetype = useLexicaStore((s) => s.userArchetype);
    if (!card || !progress) return null;
    const Icon = STATE_ICON[progress.state];
    const owned: OwnedEdition | undefined = economy?.editions[cardId];
    const ready = economy?.ready.includes(cardId);
    const waitingUntil = economy?.waiting[cardId];
    const prices = economy?.config.prices;
    const shownSentence = scenarioFor(card, archetype) || card.scenario || '';
    const second = secondExample(card, shownSentence);

    return (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4" onClick={onClose}>
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
            <motion.div
                initial={{ y: 40, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 40, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
                className="lx-hard relative max-h-[90vh] w-full max-w-md overflow-y-auto rounded-[28px] bg-surface p-5"
            >
                <div>
                    <div className="-mx-5 -mt-5 mb-4 border-b-2 border-[var(--outline)] px-5 py-6" style={{ background: TOPIC_BLOCK[topicOf({ scenario: card.scenario })] }}>
                    <WordCard
                        card={{ word: card.word, ipa: card.ipa, meaning: card.translationHint, example: shownSentence, scenario: card.scenario }}
                        edition={owned?.edition ?? 'common'}
                        serial={owned?.serial}
                        onSpeak={() => void AudioService.play(cardId, 'word')}
                        className="mx-auto w-56"
                    />
                    </div>
                    <p className="flex items-center justify-center gap-1.5 text-base font-extrabold text-ink">
                        <Icon className="h-4 w-4" /> {STATE_LABEL[progress.state]}
                    </p>
                    <p className="mt-0.5 text-center text-sm text-muted">Ôn đúng {progress.reviewCount} lần, sai {progress.wrongCount} lần</p>

                    {/* What each edition adds for learning; the ones this card has are lit. */}
                    <ul data-testid="edition-perks" className="mt-4 space-y-1.5 text-[13px]">
                        {(['silver', 'holo', 'legendary'] as const).map((ed) => {
                            const has = !!owned && EDITION_RANK[owned.edition] >= EDITION_RANK[ed];
                            const added = editionPerks(ed).filter((p) => !editionPerks(ed === 'silver' ? 'common' : ed === 'holo' ? 'silver' : 'holo').includes(p));
                            return (
                                <li key={ed} className={`flex items-start gap-2 ${has ? 'font-bold text-ink' : 'text-muted'}`}>
                                    <span aria-hidden className={`mt-0.5 h-4 w-4 shrink-0 rounded-md border-2 border-[var(--outline)] ${has ? '' : 'opacity-40'}`} style={{ background: EDITION_COLOR[ed] }} />
                                    <span>{EDITION_LABEL[ed]}: thêm {added.map((p) => PERK_LABEL[p]).join(', ')}</span>
                                </li>
                            );
                        })}
                    </ul>

                    {/* Silver and better: a second example sentence. */}
                    {owned && EDITION_RANK[owned.edition] >= EDITION_RANK.silver && second && (
                        <div className="mt-3 rounded-xl bg-surface-2 p-3 text-xs text-ink-2">
                            <p className="mb-1 text-xs font-extrabold text-ink">Câu ví dụ thứ 2</p>
                            <p className="italic leading-relaxed">&ldquo;{second}&rdquo;</p>
                        </div>
                    )}

                    {/* Holo and better: the word's origin, and a shield in "Liều hay Dừng". */}
                    {owned && EDITION_RANK[owned.edition] >= EDITION_RANK.holo && (
                        <p className="mt-3 flex items-center gap-1.5 text-xs font-bold text-ink">
                            <Shield className="w-3.5 h-3.5" /> Khiên: sai từ này trong &ldquo;Liều hay Dừng&rdquo; vẫn giữ hũ (1 lần mỗi ngày)
                        </p>
                    )}
                    {owned && (owned.edition === 'holo' || owned.edition === 'legendary') && card.surgeryModule && (
                        <div className="mt-3 rounded-xl bg-surface-2 p-3 text-xs text-ink-2 space-y-1">
                            <p className="text-xs font-extrabold text-ink">Gốc từ</p>
                            {[card.surgeryModule.prefix, card.surgeryModule.root, card.surgeryModule.suffix]
                                .filter(Boolean)
                                .map((part) => (
                                    <p key={part!.text}>
                                        <span className="font-mono text-ink">{part!.text}</span> · {part!.meaning}
                                    </p>
                                ))}
                        </div>
                    )}

                    {/* Legendary: real quotes with the word. */}
                    {owned?.edition === 'legendary' && <InTheWild word={card.word} quotes={getQuotes(cardId)} />}

                    <div className="mt-4 grid grid-cols-2 gap-2">
                        {ready && (
                            <button disabled={busy} onClick={() => actions.mint(cardId)} className={buttonClass('primary', 'lg', 'col-span-2')}>
                                <Hammer className="w-4 h-4" /> Đúc thẻ
                            </button>
                        )}
                        {!owned && !ready && waitingUntil && (
                            <p className="col-span-2 text-xs text-muted">Đúc được sau {daysLeft(waitingUntil)} ngày nữa (cần học từ ít nhất 7 ngày).</p>
                        )}
                        {!owned && !ready && !waitingUntil && economy && <MintNeeds state={progress.state} reviews={progress.reviewCount} rules={economy.config.mint_rules} />}
                        {owned && owned.edition !== 'legendary' && economy && economy.wallet.reroll_tickets > 0 && (
                            <button disabled={busy} onClick={() => actions.reroll(cardId)} className={buttonClass('secondary', 'md', 'text-sm')}>
                                <Wand2 className="w-4 h-4" /> Quay lại
                            </button>
                        )}
                        {owned?.edition === 'common' && prices && economy && economy.wallet.dust >= prices.upgrade_silver && (
                            <button disabled={busy} onClick={() => actions.upgrade(cardId)} className={buttonClass('secondary', 'md', 'text-sm')}>
                                Lên Bạc ({prices.upgrade_silver} Bụi)
                            </button>
                        )}
                        {owned && (
                            <button
                                onClick={() => void shareCardImage({ word: card.word, ipa: card.ipa, meaning: card.translationHint, scenario: card.scenario ?? '', edition: owned.edition, serial: owned.serial })}
                                className={buttonClass('secondary', 'md', 'text-sm')}
                            >
                                Chia sẻ ảnh
                            </button>
                        )}
                    </div>

                    <button onClick={onClose} className={buttonClass('secondary', 'md', 'mt-3 w-full')}>
                        Đóng
                    </button>
                </div>
            </motion.div>
        </div>
    );
}

const BOX_ITEMS: BoxItem[] = [
    { item: 'dust', amount: 20 },
    { item: 'ticket', amount: 1 },
    { item: 'dust', amount: 50 },
    { item: 'freeze', amount: 1 },
    { item: 'dust', amount: 150 },
];
const boxLabel = (b: BoxItem) => (b.item === 'dust' ? `${b.amount} Bụi` : b.item === 'ticket' ? 'Vé quay lại' : 'Đóng băng streak');

function RevealView({ reveal, onClose }: { reveal: Reveal; onClose: () => void }) {
    const isBox = reveal.kind === 'box';
    const editionResult = reveal.kind === 'mint' ? reveal.edition : reveal.kind === 'reroll' ? reveal.rolled : null;
    const lifted = useBuildUp();
    const edition = useReel<Edition>(EDITIONS, isBox || !lifted ? null : editionResult);
    const box = useReel<BoxItem>(BOX_ITEMS, isBox && lifted ? reveal.item : null);
    const done = isBox ? box.done : edition.done;
    // A reroll that is not better keeps the old edition: no fanfare for that.
    const grade: Grade = reveal.kind === 'box' ? (reveal.item.item === 'dust' && reveal.item.amount >= 150 ? 'rare' : reveal.item.item === 'dust' && reveal.item.amount <= 20 ? 'plain' : 'good') : reveal.kind === 'reroll' && reveal.kept ? 'plain' : GRADE_OF_EDITION[reveal.edition];
    useReelTick(isBox ? box.current : edition.current, lifted && !done);
    useLanding(done, grade);
    const card = reveal.kind !== 'box' ? getCard(reveal.cardId) : null;

    return (
        <RevealModal onClose={onClose} canClose={done}>
            <p className="text-muted text-sm mb-4">
                {done
                    ? reveal.kind === 'box' ? 'Mở hộp xong' : reveal.kind === 'mint' ? 'Đúc xong' : 'Quay xong'
                    : reveal.kind === 'mint' ? 'Đang đúc thẻ…' : reveal.kind === 'reroll' ? 'Đang quay lại…' : 'Đang mở hộp…'}
            </p>
            <div className="relative">
                {!lifted ? (
                    <Shaker className={isBox ? '' : 'mx-auto w-40'}>
                        {isBox ? (
                            <div className="lx-soft h-40 rounded-[18px] bg-surface-2 flex items-center justify-center">
                                <Gift className="h-14 w-14 text-accent" />
                            </div>
                        ) : (
                            <div className="w-40 aspect-[3/4] rounded-2xl border bg-surface-2 border-line-strong flex items-center justify-center">
                                <Sparkles className="h-9 w-9 text-accent" />
                            </div>
                        )}
                    </Shaker>
                ) : isBox ? (
                    <motion.div animate={done ? { scale: [1, 1.1, 1] } : undefined} transition={{ duration: 0.35 }} className="lx-soft h-40 rounded-[18px] bg-surface-2 flex items-center justify-center">
                        <p className={`text-2xl font-bold ${box.done ? 'text-accent' : 'text-ink-2'}`}>{box.current ? boxLabel(box.current) : ''}</p>
                    </motion.div>
                ) : (
                    <motion.div
                        animate={done ? { scale: [1, 1.12, 1] } : undefined}
                        transition={{ duration: 0.35 }}
                        className={`mx-auto w-40 aspect-[3/4] rounded-2xl border p-3 flex flex-col justify-between text-left bg-surface-2 border-line-strong ${edition.current ? EDITION_CLASS[edition.current] : ''} ${done && edition.current && EDITION_RANK[edition.current] >= 2 ? 'lx-reveal-sweep' : ''}`}
                    >
                        <span className={`font-mono text-[10px] uppercase tracking-wider ${edition.current && edition.current !== 'common' ? `lx-edition-label-${edition.current}` : 'text-muted'}`}>
                            {edition.current ? EDITION_LABEL[edition.current] : ''}
                        </span>
                        <span className="text-sm font-bold text-ink break-all">{card?.word}</span>
                    </motion.div>
                )}
                {done && <Burst grade={grade} />}
            </div>
            {done && (
                <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="mt-4 space-y-1">
                    {reveal.kind === 'mint' && (
                        <>
                            <p className="text-ink font-semibold">
                                {EDITION_LABEL[reveal.edition]}
                                {reveal.serial != null && ` · No.${String(reveal.serial).padStart(4, '0')}`}
                            </p>
                            {reveal.boxes > 0 && <p className="text-accent text-sm">Đúc đủ mốc: +{reveal.boxes} Hộp</p>}
                        </>
                    )}
                    {reveal.kind === 'reroll' &&
                        (reveal.kept ? (
                            <p className="text-muted text-sm">
                                Ra {EDITION_LABEL[reveal.rolled]}, không hơn bản đang có. Giữ {EDITION_LABEL[reveal.edition]}
                                {reveal.refund > 0 && `, hoàn ${reveal.refund} Bụi`}.
                            </p>
                        ) : (
                            <p className="text-ink font-semibold">Lên {EDITION_LABEL[reveal.edition]}!</p>
                        ))}
                    {reveal.kind === 'box' && <p className="text-ink font-semibold">Bạn nhận được {boxLabel(reveal.item)}</p>}
                </motion.div>
            )}
        </RevealModal>
    );
}

/** "Từ điển Album": one line per idea, opened from the ? button. */
function AlbumDictionary({ onClose }: { onClose: () => void }) {
    return (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4" onClick={onClose}>
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
            <motion.div
                initial={{ y: 40, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 40, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
                className="lx-hard relative max-h-[85vh] w-full max-w-md overflow-y-auto rounded-[28px] bg-surface p-5"
                role="dialog"
                aria-label="Từ điển Album"
            >
                <div className="flex items-center justify-between">
                    <p className="text-xl font-extrabold tracking-[-0.02em] text-ink">Từ điển Album</p>
                    <button onClick={onClose} className="text-muted hover:text-ink" aria-label="Đóng">
                        <X className="w-5 h-5" />
                    </button>
                </div>
                <dl className="mt-4 divide-y divide-line text-sm">
                    {CONCEPTS.map((c) => (
                        <div key={c.id} className="py-2 grid grid-cols-[4.5rem_1fr] gap-2">
                            <dt className="font-semibold text-ink">{c.name}</dt>
                            <dd className="text-ink-2">{c.line}</dd>
                        </div>
                    ))}
                    {(['silver', 'holo', 'legendary'] as const).map((ed) => (
                        <div key={ed} className="py-2 grid grid-cols-[4.5rem_1fr] gap-2">
                            <dt className="font-semibold text-ink">{EDITION_LABEL[ed]}</dt>
                            <dd className="text-ink-2">Ấn bản mở thêm: {editionPerks(ed).map((p) => PERK_LABEL[p]).join(', ')}.</dd>
                        </div>
                    ))}
                </dl>
            </motion.div>
        </div>
    );
}

/**
 * What is left before a card can be minted, in numbers: the server mints a
 * card at Thành thạo, with `min_reviews` right reviews, `min_days` after it
 * was first seen (lexica_mint).
 */
function MintNeeds({ state, reviews, rules }: { state: keyof typeof STATE_LABEL; reviews: number; rules: { min_days: number; min_reviews: number } }) {
    const left = Math.max(0, rules.min_reviews - reviews);
    const steps = [
        state !== 'mastered' ? `lên ${STATE_LABEL.mastered} (đang ${STATE_LABEL[state]})` : null,
        left > 0 ? `ôn đúng thêm ${left} lần (đã ${reviews}/${rules.min_reviews})` : null,
    ].filter(Boolean);
    return (
        <div className="col-span-2 text-xs text-muted">
            <p>Để đúc ấn bản, từ này cần {steps.length ? steps.join(' và ') : 'thêm vài ngày'}.</p>
            <div className="mt-1.5 h-3 overflow-hidden rounded-full border-2 border-[var(--outline)] bg-surface-2" role="progressbar" aria-valuenow={Math.min(reviews, rules.min_reviews)} aria-valuemax={rules.min_reviews} aria-label="Lần ôn đúng">
                <div className="h-full bg-ink" style={{ width: `${(Math.min(reviews, rules.min_reviews) / Math.max(1, rules.min_reviews)) * 100}%` }} />
            </div>
            <p className="mt-1">Từ cũng cần học ít nhất {rules.min_days} ngày.</p>
        </div>
    );
}
