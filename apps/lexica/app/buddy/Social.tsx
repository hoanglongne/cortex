'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Bell, BellOff, BookOpen, CalendarClock, Eye, EyeOff, Gift, Loader2, MessageCircleQuestion, Shield, Swords, Target } from 'lucide-react';
import { getCard, getDeckCards } from '../lib/content/repository';
import { useLexicaStore } from '../store/lexicaStore';
import { capture } from '../lib/productAnalytics';
import { DUEL_MAX, DUEL_MIN, duelCreate, duelGameQuestions } from '../lib/duels';
import { quizPicks } from '../lib/buddyDue';
import type { BuddyInfo } from '../lib/buddy';
import {
    buddyHideWords,
    buddyWordsFeed,
    cleanNote,
    dateCancel,
    dateCheckin,
    dateCreate,
    dateIcs,
    dateList,
    dateSlots,
    examSlots,
    type DateKind,
    dateStatus,
    giftInbox,
    giftOpen,
    giftReport,
    giftSend,
    ASK_FLAGS,
    askAnswer,
    askRate,
    askVerdict,
    type AskFlag,
    buddyDueGet,
    askInbox,
    askReport,
    askSend,
    ASK_MAX,
    milestone,
    rememberGift,
    teamWords,
    type AsksBox,
    GIFT_NOTE_MAX,
    noteProblem,
    questLine,
    shieldGive,
    type GiftsBox,
    type Quest,
    type StudyDate,
    type WordsFeed,
} from '../lib/buddySocial';
import { Button, buttonClass, Chip } from '../components/ui';
import { BlockSection, fieldClass } from '../components/ui/BlockSection';
import { BRAND, TOPIC_BLOCK } from '../lib/brand';
import { useKnownWords } from './DuelsSection';
import { ORATIO_URL } from '../lib/cortexConfig';
import { EVENTS } from '@cortex/events';
import { disablePush, enablePush, pushEnabled, pushSupport } from '../lib/push';

const wordOf = (id: string) => getCard(id)?.word ?? null;
const errText = (e: unknown) => (e instanceof Error ? e.message : String(e));

/** "Hôm nay bạn học gì": the words my buddies learned today, and a switch to hide mine. */
export function TodayWordsCard({ reloadKey }: { reloadKey: number }) {
    const queueCards = useLexicaStore((s) => s.queueCards);
    const [feed, setFeed] = useState<WordsFeed | null>(null);
    const [msg, setMsg] = useState('');
    useEffect(() => {
        let live = true;
        buddyWordsFeed().then((f) => live && setFeed(f), () => live && setFeed({ hidden: false, items: [] }));
        return () => {
            live = false;
        };
    }, [reloadKey]);
    if (!feed) return null;
    const items = feed.items.filter((it) => it.words.some((id) => wordOf(id)));
    const toggle = async () => {
        const next = !feed.hidden;
        setFeed({ ...feed, hidden: next });
        try {
            await buddyHideWords(next);
        } catch (e) {
            setFeed({ ...feed });
            setMsg(errText(e));
        }
    };
    const hideSwitch = (
        <button onClick={() => void toggle()} className="flex items-center gap-1.5 py-1 text-sm font-bold text-ink" aria-pressed={feed.hidden}>
            {feed.hidden ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />} {feed.hidden ? 'Đang ẩn từ của bạn' : 'Bạn bè thấy từ của bạn'}
        </button>
    );
    // No buddy learned anything yet: just the switch, no empty card
    if (items.length === 0) return <div className="flex justify-end px-1">{hideSwitch}</div>;
    return (
        <BlockSection color={TOPIC_BLOCK.people} title="Hôm nay bạn học gì" icon={<BookOpen />}>
                <ul className="divide-y-[1.5px] divide-line">
                    {items.map((it) => {
                        const words = it.words.map((id) => ({ id, w: wordOf(id) })).filter((x): x is { id: string; w: string } => Boolean(x.w));
                        return (
                            <li key={it.user_id} className="py-3.5 first:pt-0">
                                <p className="text-ink">
                                    <span className="font-extrabold">{it.name ?? 'Bạn học'}</span> <span className="text-muted">học {words.length} từ</span>
                                </p>
                                <div className="mt-2 flex flex-wrap gap-1.5">
                                    {words.slice(0, 12).map((x) => (
                                        <span key={x.id} lang="en" className="rounded-lg border-[1.5px] border-[var(--outline)] bg-surface-2 px-2 py-0.5 text-[15px] font-bold text-ink">
                                            {x.w}
                                        </span>
                                    ))}
                                </div>
                                <Button
                                    tone="secondary"
                                    size="sm"
                                    onClick={() => {
                                        const n = queueCards(words.map((x) => x.id));
                                        capture('buddy_learn_too', { words: words.length, queued: n });
                                        setMsg(n > 0 ? `Đã thêm ${n} từ vào hàng học của bạn.` : 'Bạn đã có hoặc đã biết các từ này rồi.');
                                    }}
                                    className="mt-2.5"
                                >
                                    Mình cũng học
                                </Button>
                            </li>
                        );
                    })}
                </ul>
            {msg && <p className="mb-2 text-sm font-bold text-ink">{msg}</p>}
            <div className="border-t-[1.5px] border-line pt-2">{hideSwitch}</div>
        </BlockSection>
    );
}

/** Gifts I got (open one to add the word to my learning) and what I sent. */
export function GiftsCard({ reloadKey }: { reloadKey: number }) {
    const queueCards = useLexicaStore((s) => s.queueCards);
    const [box, setBox] = useState<GiftsBox | null>(null);
    const [msg, setMsg] = useState('');
    const load = useCallback(() => giftInbox().then(setBox, () => setBox({ received: [], sent: [] })), []);
    useEffect(() => {
        const t = setTimeout(() => void load(), 0);
        return () => clearTimeout(t);
    }, [load, reloadKey]);
    if (!box || (box.received.length === 0 && box.sent.length === 0)) return null;
    const open = async (id: string, card: string, from: string | null) => {
        try {
            await giftOpen(id);
            rememberGift(card, from ?? 'bạn học');
            const n = queueCards([card]);
            capture('buddy_gift_opened', { queued: n });
            setMsg(n > 0 ? 'Đã thêm từ vào hàng học của bạn.' : 'Từ này bạn đã có rồi.');
            void load();
        } catch (e) {
            setMsg(errText(e));
        }
    };
    return (
        <BlockSection color={TOPIC_BLOCK.love} title="Quà từ vựng" icon={<Gift />} bodyClassName="px-4 pb-3 pt-1">
            <ul className="divide-y-[1.5px] divide-line">
                {box.received.slice(0, 6).map((g) => (
                    <li key={g.id} className="py-3">
                        <div className="flex items-center justify-between gap-3">
                            <p className="min-w-0 leading-snug text-ink">
                                <span className="font-extrabold">{g.from_name ?? 'Bạn học'}</span> tặng bạn từ <span lang="en" className="font-extrabold text-ink underline decoration-2 underline-offset-4">{wordOf(g.card_id) ?? '...'}</span>
                            </p>
                            <button onClick={() => void open(g.id, g.card_id, g.from_name)} className={buttonClass(g.opened ? 'secondary' : 'primary', 'sm', 'shrink-0')}>
                                {g.opened ? 'Thêm lại' : 'Nhận'}
                            </button>
                        </div>
                        {g.note && <p className="mt-1.5 text-[15px] text-ink-2">“{g.note}”</p>}
                        {g.note && (
                            <button onClick={() => void giftReport(g.id).then(load)} className="mt-1 text-[13px] font-medium text-muted hover:text-danger">
                                Báo cáo lời nhắn
                            </button>
                        )}
                    </li>
                ))}
            </ul>
            {box.sent.length > 0 && (
                <p className="mt-1 text-sm text-muted">
                    Bạn đã tặng {box.sent.length} từ gần đây, {box.sent.filter((s) => s.opened).length} từ đã được nhận.
                </p>
            )}
            {msg && <p className="mt-1 text-sm font-bold text-ink">{msg}</p>}
        </BlockSection>
    );
}

/** Under a buddy card: give a word, or pick words to quiz the buddy with. */
type GiveMode = 'gift' | 'quiz' | 'ask';
/** `modes`: which actions to offer. An anonymous buddy gets the quiz only. */
export function GivePanel({ buddy, onDone, modes = ['gift', 'ask', 'quiz'] }: { buddy: BuddyInfo; onDone: () => void; modes?: GiveMode[] }) {
    const router = useRouter();
    const known = useKnownWords();
    const [mode, setMode] = useState<'gift' | 'quiz' | 'ask' | null>(null);
    const [picked, setPicked] = useState<string[]>([]);
    const [note, setNote] = useState('');
    const [busy, setBusy] = useState(false);
    const [msg, setMsg] = useState('');
    const choices = useMemo(() => known.filter((id) => wordOf(id)).slice(0, 24), [known]);
    // The words this buddy has due soon (#278): asking them right before they fade
    const [due, setDue] = useState<string[] | null>(null);
    useEffect(() => {
        if (mode !== 'quiz' || due !== null) return;
        let live = true;
        buddyDueGet(buddy.id).then((ids) => live && setDue(quizPicks(ids, (id) => Boolean(wordOf(id)), DUEL_MAX - 2)), () => live && setDue([]));
        return () => {
            live = false;
        };
    }, [mode, due, buddy.id]);
    const shown = useMemo(() => [...new Set([...(due ?? []).filter((id) => picked.includes(id)), ...choices])], [due, picked, choices]);
    const pick = (id: string) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : mode === 'gift' || mode === 'ask' ? [id] : p.length < DUEL_MAX - 2 ? [...p, id] : p));
    const start = (m: 'gift' | 'quiz' | 'ask') => {
        setMode(m);
        setPicked([]);
        setMsg('');
    };
    const send = async () => {
        setBusy(true);
        setMsg('');
        try {
            if (mode === 'gift') {
                await giftSend(buddy.id, picked[0], note);
                capture('buddy_gift_sent', { note: Boolean(cleanNote(note)) });
                setMsg(`Đã tặng ${wordOf(picked[0])} cho ${buddy.nickname}.`);
                setMode(null);
                onDone();
            } else if (mode === 'ask') {
                await askSend(buddy.id, picked[0]);
                capture('buddy_ask_sent', {});
                setMsg(`Đã nhờ ${buddy.nickname} đặt câu với từ ${wordOf(picked[0])}.`);
                setMode(null);
                onDone();
            } else {
                const qs = duelGameQuestions('words', picked, getDeckCards(), picked.length);
                if (qs.length < DUEL_MIN) throw new Error(`Chọn thêm từ: mới ra được ${qs.length} câu, cần ít nhất ${DUEL_MIN}.`);
                const r = await duelCreate(buddy.id, qs);
                capture('buddy_quiz_sent', { words: picked.length, due: picked.filter((id) => due?.includes(id)).length });
                router.push(`/buddy/duel?id=${encodeURIComponent(r.id)}`);
            }
        } catch (e) {
            setMsg(errText(e));
        } finally {
            setBusy(false);
        }
    };
    const problem = mode === 'gift' ? noteProblem(note) : null;
    const ready = mode === 'gift' || mode === 'ask' ? picked.length === 1 && !problem : picked.length >= DUEL_MIN;
    return (
        <div className="mt-2">
            <div className="flex flex-wrap gap-2">
                {modes.includes('gift') && (
                    <Chip on={mode === 'gift'} onClick={() => start('gift')} className="flex h-10 items-center gap-1.5">
                        <Gift className="h-4 w-4" /> Tặng từ
                    </Chip>
                )}
                {modes.includes('ask') && (
                    <Chip on={mode === 'ask'} onClick={() => start('ask')} className="flex h-10 items-center gap-1.5">
                        <MessageCircleQuestion className="h-4 w-4" /> Nhờ đặt câu
                    </Chip>
                )}
                {modes.includes('quiz') && (
                    <Chip on={mode === 'quiz'} onClick={() => start('quiz')} className="flex h-10 items-center gap-1.5">
                        <Swords className="h-4 w-4" /> Đố bạn
                    </Chip>
                )}
            </div>
            {mode && (
                <div className="mt-3 space-y-3 rounded-[20px] border-2 border-[var(--outline)] bg-surface-2 p-3.5">
                    <p className="text-[15px] leading-snug text-ink-2">{mode === 'gift' ? 'Chọn một từ bạn đã học để tặng.' : mode === 'ask' ? `Chọn một từ bạn muốn thấy ${buddy.nickname} đặt câu.` : `Chọn ${DUEL_MIN} đến ${DUEL_MAX - 2} từ để ra đề cho ${buddy.nickname}.`}</p>
                    {mode === 'quiz' && due && due.length > 0 && (
                        <button onClick={() => setPicked(due)} data-testid="quiz-due" className="lx-soft lx-press min-h-11 w-full rounded-2xl bg-surface px-3.5 py-2 text-left text-[15px] text-ink">
                            <span className="font-semibold">Từ sắp quên của {buddy.nickname}</span> <span className="text-muted">({due.length}). Chạm để chọn</span>
                        </button>
                    )}
                    {shown.length === 0 ? (
                        <p className="text-sm font-medium text-danger">Bạn chưa học từ nào. Học vài từ rồi quay lại nhé.</p>
                    ) : (
                        <div className="flex flex-wrap gap-1.5">
                            {shown.map((id) => (
                                <button key={id} onClick={() => pick(id)} aria-pressed={picked.includes(id)} lang="en" className={`rounded-xl border-[1.5px] px-2.5 py-1.5 text-[15px] font-bold ${picked.includes(id) ? 'border-ink bg-ink text-bg' : 'border-[var(--outline)] bg-surface text-ink'}`}>
                                    {wordOf(id)}
                                </button>
                            ))}
                        </div>
                    )}
                    {mode === 'gift' && (
                        <label className="block">
                            <span className="sr-only">Lời nhắn</span>
                            <input value={note} onChange={(e) => setNote(e.target.value.slice(0, GIFT_NOTE_MAX))} placeholder="Một dòng nhắn (không bắt buộc)" maxLength={GIFT_NOTE_MAX} className={`${fieldClass} h-11 w-full !bg-surface text-base`} />
                            <span className="mt-1 block text-[13px] text-muted">{note.length}/{GIFT_NOTE_MAX}. Không gửi đường dẫn hay email.</span>
                        </label>
                    )}
                    <Button onClick={() => void send()} disabled={!ready || busy} className="w-full">
                        {busy && <Loader2 className="w-4 h-4 animate-spin" />} {mode === 'gift' ? 'Tặng' : mode === 'ask' ? 'Nhờ bạn ấy' : `Ra đề (${picked.length})`}
                    </Button>
                    {problem && <p className="text-sm font-medium text-danger">{problem}</p>}
                </div>
            )}
            {msg && <p className={`mt-2 text-sm font-bold ${mode ? 'text-danger' : 'text-ink'}`}>{msg}</p>}
        </div>
    );
}

/** The week's monster: the group's damage, and who can be shielded. */
export function QuestCard({ quest, last, meId, today, days, onShield }: { quest: Quest; last: Quest | null; meId: string; today: string; days: string[]; onShield: () => void }) {
    const [msg, setMsg] = useState('');
    const [total, setTotal] = useState<number | null>(null);
    useEffect(() => {
        let live = true;
        teamWords().then((t) => live && setTotal(Number(t.total)), () => undefined);
        return () => {
            live = false;
        };
    }, [quest.members.length]);
    const ms = total === null || quest.members.length < 2 ? null : milestone(total);
    const pct = Math.round((1 - quest.left) * 100);
    const shield = async (id: string) => {
        // The latest day so far not yet covered for this person and is not shielded yet
        const m = quest.members.find((x) => x.id === id);
        const day = [...days].filter((d) => d <= today).reverse().find((d) => !m?.shielded.includes(d));
        if (!day) return;
        try {
            await shieldGive(id, day);
            capture('buddy_shield', {});
            setMsg('Đã đỡ một ngày cho bạn ấy.');
            onShield();
        } catch (e) {
            setMsg(errText(e));
        }
    };
    return (
        <BlockSection color={quest.state === 'won' ? BRAND.lime : TOPIC_BLOCK.food} title="Mục tiêu cả nhóm" icon={<Target />} aside={`${Math.min(quest.damage, quest.hp)}/${quest.hp} điểm`}>
            <div className="h-7 overflow-hidden rounded-full border-2 border-[var(--outline)] bg-surface-2" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Tiến độ của nhóm">
                <div className={`h-full bg-accent transition-all ${pct > 0 && pct < 100 ? 'border-r-2 border-[var(--outline)]' : ''}`} style={{ width: `${pct}%` }} />
            </div>
            <p className="mt-2.5 text-[17px] font-bold leading-snug text-ink" data-prose>{questLine(quest)}</p>
            {last?.state === 'won' && <p className="mt-1 text-sm text-muted">Tuần trước cả nhóm đã đạt mục tiêu.</p>}
            <ul className="mt-3 divide-y-[1.5px] divide-line border-t-[1.5px] border-line">
                {quest.members.map((m) => (
                    <li key={m.id} className="flex min-h-14 items-center gap-3 py-2">
                        <span className="min-w-0 flex-1 truncate font-bold text-ink">{m.id === meId ? `${m.name} (bạn)` : m.name}</span>
                        <span className="shrink-0 text-sm text-muted">{m.damage} điểm{m.shielded.length ? ` · được đỡ ${m.shielded.length} ngày` : ''}</span>
                        {m.id !== meId && quest.state === 'fighting' && (
                            <button onClick={() => void shield(m.id)} aria-label={`Đỡ một ngày cho ${m.name}`} title="Mỗi tuần bạn đỡ được một ngày cho một bạn" className="lx-soft lx-press flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-surface text-ink">
                                <Shield className="h-5 w-5" />
                            </button>
                        )}
                    </li>
                ))}
            </ul>
            {ms && total !== null && (
                <p className="mt-2 text-[15px] leading-snug text-ink-2">
                    Cùng nhau đã học <span className="font-extrabold text-ink">{total}</span> từ{ms.passed ? ` (qua mốc ${ms.passed})` : ''}
                    {ms.next ? `. Còn ${ms.next - total} từ nữa tới mốc ${ms.next}.` : '.'}
                </p>
            )}
            {quest.members.length > 1 && <p className="mt-2 text-[13px] leading-snug text-muted">Mỗi ngày: tối đa 10 điểm cho từ mới, 15 điểm khi đạt mục tiêu ngày. Mỗi tuần bạn đỡ được một ngày cho một bạn (tính như ngày đó đã đạt).</p>}
            {msg && <p className="mt-1 text-sm font-bold text-ink">{msg}</p>}
        </BlockSection>
    );
}

/** Study dates: book a time with a buddy; during the window both tap "vào học". */
export function DatesCard({ buddies, reloadKey }: { buddies: BuddyInfo[]; reloadKey: number }) {
    const router = useRouter();
    const [list, setList] = useState<StudyDate[] | null>(null);
    const [adding, setAdding] = useState<DateKind | null>(null);
    const [who, setWho] = useState('');
    const [msg, setMsg] = useState('');
    const [now, setNow] = useState(() => Date.now());
    const load = useCallback(() => dateList().then(setList, () => setList([])), []);
    useEffect(() => {
        const t = setTimeout(() => void load(), 0);
        const tick = setInterval(() => setNow(Date.now()), 30_000);
        return () => {
            clearTimeout(t);
            clearInterval(tick);
        };
    }, [load, reloadKey]);
    if (!list) return null;
    const slots = adding === 'speaking' ? examSlots(new Date(now)) : dateSlots(new Date(now));
    const book = async (at: Date) => {
        const buddy = who || buddies[0]?.id;
        if (!buddy) return;
        try {
            await dateCreate(buddy, at, adding ?? 'study');
            capture('buddy_date_created', { kind: adding ?? 'study' });
            setAdding(null);
            setMsg('');
            void load();
        } catch (e) {
            setMsg(errText(e));
        }
    };
    const shown = list.filter((d) => dateStatus(d, now) !== 'missed' || now - Date.parse(d.at) < 24 * 3_600_000);
    const download = (d: StudyDate) => {
        const url = URL.createObjectURL(new Blob([dateIcs(d, d.with_name ?? 'bạn học')], { type: 'text/calendar' }));
        const a = document.createElement('a');
        a.href = url;
        a.download = 'lexica-hoc-chung.ics';
        a.click();
        URL.revokeObjectURL(url);
    };
    return (
        <BlockSection color={TOPIC_BLOCK.social} title="Giờ học chung" icon={<CalendarClock />}>
            {buddies.length > 0 && (
                <div className="mb-1 flex flex-wrap gap-2">
                    <Chip on={adding === 'study'} onClick={() => setAdding((v) => (v === 'study' ? null : 'study'))}>Hẹn giờ</Chip>
                    {ORATIO_URL && <Chip on={adding === 'speaking'} onClick={() => setAdding((v) => (v === 'speaking' ? null : 'speaking'))}>Thi thử Speaking</Chip>}
                </div>
            )}
            {adding && (
                <div className="mt-3 space-y-2.5 rounded-[20px] border-2 border-[var(--outline)] bg-surface-2 p-3.5">
                    {adding === 'speaking' && <p className="text-[15px] leading-snug text-ink-2">Cả hai vào Giờ thi của Oratio đúng giờ này, nói với người thật, rồi chấm cho nhau.</p>}
                    {buddies.length > 1 && (
                        <select value={who || buddies[0].id} onChange={(e) => setWho(e.target.value)} aria-label="Hẹn với" className={`${fieldClass} h-11 w-full !bg-surface`}>
                            {buddies.map((b) => (
                                <option key={b.id} value={b.id}>
                                    {b.nickname}
                                </option>
                            ))}
                        </select>
                    )}
                    <div className="flex flex-wrap gap-2">
                        {slots.map((s) => (
                            <Chip key={s.label} onClick={() => void book(s.at)}>
                                {s.label}
                            </Chip>
                        ))}
                    </div>
                </div>
            )}
            {shown.length === 0 ? (
                <p className="mt-2 text-[15px] leading-snug text-muted">{buddies.length === 0 ? 'Kết bạn rồi hẹn nhau học cùng một giờ.' : 'Chưa có hẹn. Hẹn một giờ, đến giờ cả hai vào học thì tính là học cùng nhau.'}</p>
            ) : (
                <ul className="divide-y-[1.5px] divide-line">
                    {shown.map((d) => {
                        const st = dateStatus(d, now);
                        const when = new Date(d.at);
                        return (
                            <li key={d.id} className="py-3">
                                <div className="flex items-center justify-between gap-3">
                                    <p className="min-w-0 text-ink">
                                        <span className="font-extrabold">{d.with_name ?? 'Bạn học'}</span>
                                        <span className="block text-sm leading-snug text-muted">
                                            {d.kind === 'speaking' ? 'Thi thử Speaking · ' : ''}{when.toLocaleDateString('vi-VN', { weekday: 'short', day: 'numeric', month: 'numeric' })} {when.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })} ·{' '}
                                            {st === 'together' ? 'Đã học cùng nhau' : st === 'missed' ? 'Không kịp học cùng' : st === 'open' ? (d.their_in ? `${d.with_name ?? 'Bạn ấy'} đang học` : 'Đến giờ rồi') : 'Sắp tới'}
                                        </span>
                                    </p>
                                    {st === 'open' && !d.my_in && (
                                        <button
                                            onClick={async () => {
                                                try {
                                                    await dateCheckin(d.id);
                                                    capture('buddy_date_checkin', { both: Boolean(d.their_in), kind: d.kind ?? 'study' });
                                                    if (d.kind === 'speaking' && ORATIO_URL) {
                                                        capture(EVENTS.crossAppClick, { from: 'lexica', to: 'oratio', where: 'buddy_date' }, { track: 'speaking' });
                                                        window.location.href = ORATIO_URL;
                                                    }
                                                    else router.push('/today');
                                                } catch (e) {
                                                    setMsg(errText(e));
                                                }
                                            }}
                                            className={buttonClass('primary', 'sm', 'shrink-0')}
                                        >
                                            {d.kind === 'speaking' ? 'Vào thi' : 'Vào học'}
                                        </button>
                                    )}
                                    {st === 'soon' && (
                                        <span className="flex shrink-0 flex-col items-end gap-1 text-sm font-bold">
                                            <button onClick={() => download(d)} className="text-ink underline underline-offset-4">
                                                Thêm vào lịch
                                            </button>
                                            <button onClick={() => void dateCancel(d.id).then(load)} className="text-muted hover:text-danger">
                                                Huỷ
                                            </button>
                                        </span>
                                    )}
                                </div>
                            </li>
                        );
                    })}
                </ul>
            )}
            {msg && <p className="mt-1 text-sm font-medium text-danger">{msg}</p>}
        </BlockSection>
    );
}

/** Words my buddies asked me to use in a sentence, and the sentences I got back for mine. */
export function AsksCard({ reloadKey }: { reloadKey: number }) {
    const [box, setBox] = useState<AsksBox | null>(null);
    const [text, setText] = useState<Record<string, string>>({});
    const [msg, setMsg] = useState('');
    const [rating, setRating] = useState<Record<string, AskFlag[]>>({});
    const load = useCallback(() => askInbox().then(setBox, () => setBox({ to_answer: [], answers: [], waiting: 0 })), []);
    useEffect(() => {
        const t = setTimeout(() => void load(), 0);
        return () => clearTimeout(t);
    }, [load, reloadKey]);
    if (!box || (box.to_answer.length === 0 && box.answers.length === 0 && (box.rated ?? []).length === 0 && box.waiting === 0)) return null;
    // Each tap saves the new set of marks; the server keeps the last one
    const rate = async (id: string, flag: AskFlag, saved: AskFlag[] | null | undefined) => {
        const now = rating[id] ?? saved ?? [];
        const next = now.includes(flag) ? now.filter((f) => f !== flag) : [...now, flag];
        setRating((r) => ({ ...r, [id]: next }));
        try {
            await askRate(id, next);
            capture('buddy_ask_rated', { verdict: askVerdict(next), flags: next.length });
        } catch (e) {
            setRating((r) => ({ ...r, [id]: now }));
            setMsg(errText(e));
        }
    };
    const answer = async (id: string) => {
        const t = text[id] ?? '';
        const problem = noteProblem(t);
        if (problem) return setMsg(problem);
        try {
            await askAnswer(id, t);
            capture('buddy_ask_answered', {});
            setMsg('Đã gửi câu của bạn.');
            void load();
        } catch (e) {
            setMsg(errText(e));
        }
    };
    return (
        <BlockSection color={TOPIC_BLOCK.study} title="Đặt câu cho nhau" icon={<MessageCircleQuestion />} bodyClassName="px-4 pb-3 pt-1">
            <ul className="divide-y-[1.5px] divide-line">
                {box.to_answer.map((a) => (
                    <li key={a.id} className="space-y-2.5 py-3.5">
                        <p className="leading-snug text-ink">
                            <span className="font-extrabold">{a.from_name ?? 'Bạn học'}</span> nhờ bạn đặt một câu với từ <span lang="en" className="font-extrabold text-ink underline decoration-2 underline-offset-4">{wordOf(a.card_id) ?? '...'}</span>
                        </p>
                        <div className="flex gap-2">
                            <input value={text[a.id] ?? ''} onChange={(e) => setText({ ...text, [a.id]: e.target.value.slice(0, ASK_MAX) })} placeholder="Câu của bạn" maxLength={ASK_MAX} lang="en" aria-label="Câu của bạn" className={`${fieldClass} h-11 min-w-0 flex-1 text-base`} />
                            <Button onClick={() => void answer(a.id)} disabled={(text[a.id] ?? '').trim().length < 3}>
                                Gửi
                            </Button>
                        </div>
                    </li>
                ))}
                {box.answers.slice(0, 5).map((a) => (
                    <li key={a.id} className="py-3">
                        <p className="text-sm text-muted">
                            {a.from_name ?? 'Bạn học'} đặt câu với <span lang="en">{wordOf(a.card_id) ?? '...'}</span>:
                        </p>
                        <p lang="en" className="mt-1 text-[17px] font-bold leading-snug text-ink">“{a.answer}”</p>
                        <div role="group" aria-label="Chấm câu này" className="mt-2.5 flex flex-wrap items-center gap-2">
                            {ASK_FLAGS.map((f) => {
                                const on = (rating[a.id] ?? a.rating ?? []).includes(f.id);
                                return (
                                    <button key={f.id} aria-pressed={on} onClick={() => void rate(a.id, f.id, a.rating)} className={`h-9 whitespace-nowrap rounded-xl border-[1.5px] border-[var(--outline)] px-3 text-sm font-bold ${on ? 'text-[var(--on-block)]' : 'bg-surface text-ink-2'}`} style={on ? { background: f.good ? BRAND.lime : BRAND.pink } : undefined}>
                                        {f.label}
                                    </button>
                                );
                            })}
                            <button onClick={() => void askReport(a.id).then(load)} className="h-9 px-1.5 text-sm font-medium text-muted hover:text-danger">
                                Báo cáo
                            </button>
                        </div>
                    </li>
                ))}
                {(box.rated ?? []).slice(0, 3).map((r) => (
                    <li key={'r' + r.id} data-testid="ask-verdict" className="py-3">
                        <p className="text-sm text-muted">
                            {r.from_name ?? 'Bạn học'} chấm câu của bạn với <span lang="en">{wordOf(r.card_id) ?? '...'}</span>:
                        </p>
                        <p className="mt-1 font-bold text-ink">{askVerdict(r.rating)}</p>
                    </li>
                ))}
            </ul>
            {box.waiting > 0 && <p className="text-sm text-muted">Đang chờ {box.waiting} câu trả lời từ bạn bè.</p>}
            {msg && <p className="mt-1 text-sm font-bold text-ink">{msg}</p>}
        </BlockSection>
    );
}

/** "Nhắc mình": notifications for a study date, a gift or a question. Hidden when the server has no keys. */
export function PushCard() {
    const [support] = useState(() => pushSupport());
    const [on, setOn] = useState<boolean | null>(null);
    const [msg, setMsg] = useState('');
    useEffect(() => {
        let live = true;
        pushEnabled().then((v) => live && setOn(v));
        return () => {
            live = false;
        };
    }, []);
    if (support === 'unsupported' || on === null) return null;
    if (support === 'ios-install') {
        return <p className="lx-soft rounded-[20px] bg-surface p-4 text-sm leading-snug text-muted">Muốn nhận nhắc trên iPhone: bấm Chia sẻ, chọn “Thêm vào Màn hình chính”, rồi mở Lexica từ biểu tượng đó (iOS 16.4 trở lên).</p>;
    }
    return (
        <section className="lx-soft flex items-center justify-between gap-3 rounded-[20px] bg-surface p-4">
            <p className="min-w-0 text-sm text-ink-2">
                <span className="flex items-center gap-1.5 text-base font-extrabold text-ink">
                    {on ? <Bell className="h-5 w-5" /> : <BellOff className="h-5 w-5 text-muted" />} {on ? 'Đang bật nhắc' : 'Nhắc mình'}
                </span>
                <span className="mt-0.5 block text-sm leading-snug text-muted">{on ? 'Có quà, câu hỏi từ bạn, hay sắp đến giờ học chung là máy báo.' : 'Báo khi bạn tặng từ, nhờ đặt câu, hoặc sắp đến giờ học chung. Tối đa vài lần mỗi ngày, im lặng từ 22 giờ đến 8 giờ.'}</span>
                {msg && <span className="mt-1 block text-sm font-medium text-danger">{msg}</span>}
            </p>
            <button
                onClick={async () => {
                    setMsg('');
                    if (on) {
                        await disablePush();
                        setOn(false);
                        return;
                    }
                    const r = await enablePush();
                    if (r === 'ok') {
                        capture('push_enabled', {});
                        setOn(true);
                    } else setMsg(r === 'denied' ? 'Bạn đã từ chối. Bật lại trong cài đặt thông báo của trình duyệt.' : 'Chưa bật được, thử lại sau.');
                }}
                className={buttonClass('secondary', 'sm', 'shrink-0')}
            >
                {on ? 'Tắt' : 'Bật nhắc'}
            </button>
        </section>
    );
}
