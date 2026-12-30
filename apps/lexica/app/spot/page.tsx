'use client';

import { NotFound } from '../components/brand/Art';
import Link from 'next/link';
import { Suspense, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { BookMarked, Check, ChevronDown, ClipboardPaste, ScanSearch } from 'lucide-react';
import { useLexicaStore } from '../store/lexicaStore';
import { getAllCards, getCard, getPassages, getQuotes, sameWordIds, useContentVersion } from '../lib/content/repository';
import { localDate } from '../lib/engagement/ghost';
import { spotWords } from '../lib/journey/outside';
import { collection, huntCaught, pickHunt, placeLabel, placeMap, PLACES, snippetAround, weekOf, type PlaceId } from '../lib/journey/sightings';
import { Button, buttonClass, Chip, EmptyState } from '../components/ui';
import { BlockSection, fieldClass } from '../components/ui/BlockSection';
import { SectionHero } from '../components/ui/SectionHero';
import { Emblem } from '../components/brand/Emblem';
import { topicOf } from '../lib/engagement/collection';
import { BRAND, TOPIC_BLOCK } from '../lib/brand';

/**
 * "Bắt gặp" (lib/journey/sightings.ts): learned words met outside the app.
 * One quiet page, in the order a learner meets it:
 * - Tuần này: five learned words to look out for; "Gặp rồi" asks where.
 * - Quét một đoạn: paste (or share, on Android) something met outside, see
 *   the learned words in it in any form; a sample shows how.
 * - Đã gặp: every word caught, with the sentence and where, filterable.
 * Catching a word counts as Gặp. `?tab=` from older links scrolls there.
 */
export default function SpotPage() {
    return (
        <Suspense fallback={<div className="min-h-screen bg-bg" />}>
            <Spot />
        </Suspense>
    );
}

/** One card per word: sightings of two cards of the same word count once. */
const wordId = (id: string) => sameWordIds(id)[0] ?? id;
const wordOf = (id: string) => getCard(id)?.word.toLowerCase();

function Spot() {
    const params = useSearchParams();
    const shared = [params.get('title'), params.get('text'), params.get('url')].filter(Boolean).join('\n');
    const asked = shared ? 'scan' : params.get('tab') === 'collection' ? 'collection' : params.get('tab') === 'paste' ? 'scan' : null;
    const hasWords = useLexicaStore((s) => Object.keys(s.journeys).length > 0);

    useEffect(() => {
        if (asked) document.getElementById(`spot-${asked}`)?.scrollIntoView({ block: 'start' });
    }, [asked]);

    return (
        <div className="min-h-screen bg-bg px-4 py-6">
            <div className="mx-auto max-w-xl space-y-5">
                {hasWords ? (
                    <>
                        <HuntSection />
                        <ScanSection initial={shared} />
                        <CollectionSection />
                    </>
                ) : (
                    <SectionHero color={TOPIC_BLOCK.social} title="Bắt gặp" hint="Học vài từ trước đã, rồi quay lại để ý chúng ngoài đời." back="Luyện" art={<Emblem pose="nghi" className="h-28 w-28" />}>
                        <Link href="/" className={buttonClass('primary', 'lg', 'mt-4 w-full')}>Học vài từ</Link>
                    </SectionHero>
                )}
            </div>
        </div>
    );
}

function PlaceChips({ onPick, value = null }: { onPick: (p: PlaceId) => void; value?: PlaceId | null }) {
    return (
        <div className="flex flex-wrap gap-2" role="group" aria-label="Bạn gặp ở đâu">
            {PLACES.map((p) => (
                <Chip key={p.id} type="button" on={value === p.id} onClick={() => onPick(p.id)}>
                    {p.label}
                </Chip>
            ))}
        </div>
    );
}

function HuntSection() {
    useContentVersion();
    const journeys = useLexicaStore((s) => s.journeys);
    const sightings = useLexicaStore((s) => s.sightings);
    const hunt = useLexicaStore((s) => s.hunt);
    const setHunt = useLexicaStore((s) => s.setHunt);
    const recordSightings = useLexicaStore((s) => s.recordSightings);
    const [today] = useState(() => localDate());
    const week = weekOf(today);
    const [open, setOpen] = useState<string | null>(null);

    // A new week (or a first visit) gets its five words.
    useEffect(() => {
        if (hunt?.week === week) return;
        const caughtBefore = new Set(sightings.map((s) => wordId(s.cardId)));
        const seed = Number(week.replace(/-/g, '')) % 997;
        const cardIds = pickHunt(journeys, wordOf, (id) => caughtBefore.has(wordId(id)), seed);
        if (cardIds.length) setHunt({ week, cardIds });
    }, [hunt?.week, week, journeys, sightings, setHunt]);

    if (!hunt || hunt.week !== week) return <div className="h-60 animate-pulse rounded-[28px] bg-surface" />;

    const caught = huntCaught(hunt, sightings, wordId);
    const since = new Date(`${hunt.week}T00:00:00`).getTime();
    const placeOf = (id: string) => sightings.find((s) => wordId(s.cardId) === wordId(id) && s.at >= since)?.place;
    const [y, m, d] = today.split('-').map(Number);
    const full = caught.size === hunt.cardIds.length;
    const daysLeft = 7 - ((new Date(y, m - 1, d).getDay() + 6) % 7);

    return (
        <div id="spot-hunt" data-testid="hunt" className="scroll-mt-4 space-y-4">
            <SectionHero
                color={TOPIC_BLOCK.social}
                title="Bắt gặp"
                back="Luyện"
                hint="Để ý 5 từ này ngoài app tuần này: tin nhắn, video, bài đọc."
                art={<Emblem pose={full ? 'dung' : 'nghe'} className="-mr-1 h-24 w-24 sm:h-28 sm:w-28" />}
            >
                <div className="mt-4 flex items-center gap-3">
                    <span className="flex flex-1 gap-1.5" aria-hidden>
                        {hunt.cardIds.map((id, i) => (
                            <span key={id} className={`h-4 flex-1 rounded-full border-2 border-[var(--on-block)] ${i < caught.size ? 'bg-[var(--on-block)]' : 'bg-white/60'}`} />
                        ))}
                    </span>
                    <span className="shrink-0 font-extrabold tabular-nums">
                        {caught.size}/{hunt.cardIds.length}
                    </span>
                </div>
                <p className="mt-2 text-sm font-medium" data-prose>{full ? 'Đủ cả tuần này. Thứ Hai có 5 từ mới.' : `Còn ${daysLeft} ngày. Mỗi lần gặp, từ lên bước Gặp.`}</p>
            </SectionHero>
            <ul className="lx-hard divide-y-2 divide-[var(--outline)] overflow-hidden rounded-[24px] bg-surface">
                {hunt.cardIds.map((id, i) => {
                    const card = getCard(id);
                    if (!card) return null;
                    const got = caught.has(id);
                    const where = got ? placeOf(id) : undefined;
                    return (
                        <li key={id} className="flex items-stretch">
                            <span className="flex w-14 shrink-0 items-center justify-center border-r-2 border-[var(--outline)] text-2xl font-extrabold text-[var(--on-block)]" style={{ background: got ? BRAND.lime : TOPIC_BLOCK[topicOf(card)] }}>
                                {got ? <Check className="h-7 w-7 stroke-[3]" /> : i + 1}
                            </span>
                            <div className="min-w-0 flex-1 px-3.5 py-3">
                                <div className="flex items-center gap-3">
                                    <div className="min-w-0 flex-1">
                                        <p lang="en" className="break-words text-xl font-extrabold lowercase leading-tight tracking-[-0.03em] text-ink">{card.word}</p>
                                        <p className="mt-0.5 text-sm leading-snug text-muted" data-prose>{got ? `Đã gặp${where ? ` · ${placeLabel(where)}` : ''}` : card.translationHint}</p>
                                    </div>
                                    {!got && (
                                        <button type="button" onClick={() => setOpen(open === id ? null : id)} aria-expanded={open === id} className={buttonClass('secondary', 'sm', `shrink-0 ${open === id ? '!border-ink !bg-ink !text-bg' : ''}`)}>
                                            Gặp rồi
                                        </button>
                                    )}
                                </div>
                                {open === id && !got && (
                                    <div className="mt-3 space-y-2">
                                        <p className="text-sm font-bold text-ink">Ở đâu?</p>
                                        <PlaceChips
                                            onPick={(place) => {
                                                recordSightings([{ cardId: id, at: Date.now(), place }]);
                                                setOpen(null);
                                            }}
                                        />
                                    </div>
                                )}
                            </div>
                        </li>
                    );
                })}
            </ul>
        </div>
    );
}

/** The passage with the most of the learner's words in it: "see what this does" in one tap. */
function useSample(): string | null {
    const version = useContentVersion();
    const journeys = useLexicaStore((s) => s.journeys);
    return useMemo(() => {
        void version;
        const mine = getAllCards().filter((c) => journeys[c.id]);
        let best: { text: string; n: number } | null = null;
        for (const p of getPassages()) {
            const n = new Set(spotWords(p.text, mine).map((s) => s.cardId)).size;
            if (n > 0 && (!best || n > best.n)) best = { text: p.text.split('\n\n').slice(0, 2).join('\n\n'), n };
        }
        if (best) return best.text;
        // No passage has their words yet: real quotes (books, news, songs) of the words they learned.
        const quotes = mine
            .flatMap((c) =>
                getQuotes(c.id)
                    .slice(0, 1)
                    .map((q) => q.text),
            )
            .slice(0, 3);
        if (quotes.length > 0) return quotes.join('\n\n');
        // Last: their words in the phrases they come in, as a short list.
        const phrases = mine.flatMap((c) => c.collocations?.slice(0, 1) ?? []).slice(0, 4);
        return phrases.length > 0 ? phrases.map((p) => `• ${p}`).join('\n') : null;
    }, [journeys, version]);
}

function ScanSection({ initial }: { initial: string }) {
    const [text, setText] = useState(initial);
    const [place, setPlace] = useState<PlaceId | null>(null);
    const [saved, setSaved] = useState<number | null>(null);
    const [sampleUsed, setSampleUsed] = useState(false);
    const [editing, setEditing] = useState(false);
    const version = useContentVersion();
    const journeys = useLexicaStore((s) => s.journeys);
    const recordSightings = useLexicaStore((s) => s.recordSightings);
    const sample = useSample();

    const spotted = useMemo(() => {
        void version;
        return spotWords(
            text,
            getAllCards().filter((c) => journeys[c.id]),
        );
    }, [text, journeys, version]);
    const ids = [...new Set(spotted.map((s) => s.cardId))];
    const words = ids.map(wordOf).filter(Boolean);
    const showText = text.trim() !== '' && spotted.length > 0 && !editing;

    const edit = (t: string, fromSample = false) => {
        setText(t);
        setEditing(false);
        setSaved(null);
        setSampleUsed(fromSample);
    };
    const paste = async () => {
        try {
            const t = await navigator.clipboard.readText();
            if (t.trim()) edit(t);
        } catch {
            // no permission: the learner pastes into the box
        }
    };
    const save = () => {
        const at = Date.now();
        recordSightings(
            ids.map((cardId) => {
                const first = spotted.find((s) => s.cardId === cardId)!;
                return { cardId, at, place: place ?? 'other', snippet: snippetAround(text, first.start, first.end) };
            }),
        );
        setSaved(ids.length);
    };
    const link = 'text-sm font-bold text-ink underline underline-offset-4';

    return (
        <BlockSection id="spot-scan" color={TOPIC_BLOCK.money} title="Quét một đoạn" icon={<ScanSearch />} className="scroll-mt-4" bodyClassName="space-y-3 p-4">
                {!text.trim() && (
                    <p className="text-[15px] leading-snug text-ink-2">Đọc được gì bằng tiếng Anh? Dán vào đây, app tìm từ bạn đã học, kể cả khi đổi dạng.</p>
                )}
                {showText ? (
                    <div data-testid="spot-result" className="max-h-72 overflow-y-auto whitespace-pre-wrap text-[17px] leading-relaxed text-ink">
                        <Highlighted text={text} spans={spotted} />
                    </div>
                ) : (
                    <textarea
                        value={text}
                        onChange={(e) => {
                            setText(e.target.value);
                            setSaved(null);
                            setSampleUsed(false);
                        }}
                        autoFocus={editing}
                        rows={4}
                        maxLength={5000}
                        placeholder="Email, caption, lời bài hát…"
                        aria-label="Đoạn văn"
                        className={`${fieldClass} w-full py-3 text-base`}
                    />
                )}
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                    {!text.trim() && (
                        <Button type="button" tone="secondary" onClick={() => void paste()}>
                            <ClipboardPaste className="h-5 w-5" /> Dán
                        </Button>
                    )}
                    {sample && !text.trim() && (
                        <button type="button" onClick={() => edit(sample, true)} className={link}>
                            Xem thử với đoạn mẫu
                        </button>
                    )}
                    {text.trim() && spotted.length > 0 && (
                        <button type="button" onClick={() => setEditing(!editing)} className={link}>
                            {editing ? 'Xem từ tìm được' : 'Sửa đoạn'}
                        </button>
                    )}
                    {text.trim() && (
                        <button type="button" onClick={() => edit('')} className={link}>
                            Xoá
                        </button>
                    )}
                </div>

                {text.trim() && (
                    <div className="-mx-4 border-t-2 border-[var(--outline)] px-4 pt-3 text-[15px]">
                        {spotted.length === 0 ? (
                            <p data-testid={showText ? undefined : 'spot-result'} className="text-muted">
                                Chưa thấy từ nào bạn đã học trong đoạn này.
                            </p>
                        ) : sampleUsed ? (
                            <p className="text-muted">
                                Đoạn mẫu có {ids.length} từ của bạn: <span className="font-bold text-ink">{words.join(', ')}</span>. Đoạn bạn tự gặp mới được lưu lại.
                            </p>
                        ) : saved === null ? (
                            <div className="space-y-3">
                                <p className="text-ink-2">
                                    Tìm được {ids.length} từ: <span className="font-bold text-ink">{words.join(', ')}</span>. Bạn gặp đoạn này ở đâu?
                                </p>
                                <PlaceChips value={place} onPick={setPlace} />
                                <Button onClick={save} className="w-full">
                                    Lưu {ids.length} từ đã gặp
                                </Button>
                            </div>
                        ) : (
                            <p className="flex items-center gap-1.5 font-bold text-ink">
                                <Check className="h-5 w-5" /> Đã lưu {saved} từ.
                            </p>
                        )}
                    </div>
                )}
        </BlockSection>
    );
}

const SHOWN = 5;

function CollectionSection() {
    useContentVersion();
    const sightings = useLexicaStore((s) => s.sightings);
    const [place, setPlace] = useState<PlaceId | null>(null);
    const [all, setAll] = useState(false);
    const map = useMemo(() => placeMap(sightings, wordId).filter((m) => m.sightings > 0), [sightings]);
    const items = useMemo(() => collection(place ? sightings.filter((s) => s.place === place) : sightings, wordId), [sightings, place]);
    const total = useMemo(() => collection(sightings, wordId).length, [sightings]);
    const shown = all ? items : items.slice(0, SHOWN);

    return (
        <BlockSection id="spot-collection" color={TOPIC_BLOCK.study} title="Đã gặp" icon={<BookMarked />} aside={total > 0 ? `${total} từ` : undefined} className="scroll-mt-4" bodyClassName="">
            {sightings.length === 0 ? (
                <EmptyState className="!border-0 !shadow-none" art={<NotFound />} title="Chưa có từ nào" text="Từ bạn gặp ngoài đời sẽ nằm ở đây, kèm câu và nơi bạn gặp." />
            ) : (
                <>
                    {map.length > 1 && (
                        <div data-testid="place-map" className="flex gap-2 overflow-x-auto px-4 pb-1 pt-4 [scrollbar-width:none]" role="group" aria-label="Lọc theo nơi gặp">
                            <Chip type="button" className="shrink-0" onClick={() => setPlace(null)} on={place === null}>
                                Tất cả
                            </Chip>
                            {map.map((m) => (
                                <Chip key={m.place} type="button" className="shrink-0" onClick={() => setPlace(place === m.place ? null : m.place)} on={place === m.place}>
                                    {placeLabel(m.place)} · {m.words}
                                </Chip>
                            ))}
                        </div>
                    )}
                    <ul data-testid="collection" className="divide-y-[1.5px] divide-line px-4">
                        {shown.map((c) => {
                            const card = getCard(c.cardId);
                            if (!card) return null;
                            return (
                                <li key={c.cardId} className="py-3.5">
                                    <p lang="en" className="text-lg font-extrabold lowercase leading-tight tracking-[-0.02em] text-ink">{card.word}</p>
                                    <p className="text-sm text-muted" data-prose>
                                        {c.places.map(placeLabel).join(', ')}
                                        {c.count > 1 ? ` · ${c.count} lần` : ''}
                                    </p>
                                    {c.snippets.slice(0, 1).map((s) => (
                                        <p key={s} lang="en" className="mt-1.5 line-clamp-2 border-l-[3px] border-ink pl-3 text-[15px] leading-snug text-ink-2">
                                            “{s}”
                                        </p>
                                    ))}
                                    {c.snippets.length === 0 && <p className="mt-0.5 text-[15px] text-ink-2">{card.translationHint}</p>}
                                </li>
                            );
                        })}
                    </ul>
                    {items.length > SHOWN && (
                        <button type="button" onClick={() => setAll(!all)} className="flex h-12 w-full items-center justify-center gap-1 border-t-2 border-[var(--outline)] text-sm font-bold text-ink">
                            {all ? 'Thu gọn' : `Xem cả ${items.length} từ`} <ChevronDown className={`h-4 w-4 transition-transform ${all ? 'rotate-180' : ''}`} />
                        </button>
                    )}
                </>
            )}
        </BlockSection>
    );
}

function Highlighted({ text, spans }: { text: string; spans: { start: number; end: number }[] }) {
    const parts: React.ReactNode[] = [];
    let at = 0;
    for (const s of spans) {
        if (s.start < at) continue;
        parts.push(text.slice(at, s.start));
        parts.push(
            <mark key={s.start} className="rounded-md border-[1.5px] border-[var(--on-block)] bg-[var(--topic-money)] px-1 font-bold text-[var(--on-block)]">
                {text.slice(s.start, s.end)}
            </mark>,
        );
        at = s.end;
    }
    parts.push(text.slice(at));
    return <>{parts}</>;
}
