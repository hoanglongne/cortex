'use client';

import { BuddyEmpty } from '../components/brand/Art';
import { Suspense, useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { Bell, Check, ChevronDown, Copy, Flame, Loader2, Pencil, Share2, Swords, Trophy, UserPlus, UserX, Zap } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLexicaStore } from '../store/lexicaStore';
import AuthGate from '../components/AuthGate';
import {
    acceptInvite,
    checkAndUpdateDuoStreak,
    createInviteCode,
    getMyBuddies,
    getWeek,
    inviteLink,
    lastDays,
    MAX_BUDDIES,
    nudgeText,
    removeBuddy,
    weekRanking,
    type BuddyInfo,
    type DailyActivity,
} from '../lib/buddy';
import { upsertProfile } from '../lib/auth';
import { localDate } from '../lib/engagement/ghost';
import { DUEL_GAMES, duelInbox, type DuelGame } from '../lib/duels';
import DuelsSection, { useStartDuel } from './DuelsSection';
import RacesSection from './RacesSection';
import AnonCard from './AnonCard';
import PlanCard from './PlanCard';
import ExplainSection from './ExplainSection';
import { CheerButtons, CheersBanner } from './TeamCard';
import { cheersToday, type CheerKind, type CheersToday } from '../lib/cheers';
import { askInbox, buddyBlock, dateList, dateStatus, giftInbox, questWeek, shiftDate, shieldsTeam, weekDates, weekStart, type Quest, type Shield } from '../lib/buddySocial';
import { capture } from '../lib/productAnalytics';
import { AsksCard, DatesCard, GiftsCard, GivePanel, PushCard, QuestCard, TodayWordsCard } from './Social';
import { Button, buttonClass, Chip, EmptyState } from '../components/ui';
import { BlockSection, fieldClass } from '../components/ui/BlockSection';
import { SectionHero } from '../components/ui/SectionHero';
import { Emblem } from '../components/brand/Emblem';
import { BRAND, TOPIC_BLOCK } from '../lib/brand';

type Week = Record<string, Record<string, DailyActivity>>;

const DAY_SHORT = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
const weekday = (date: string) => {
    const [y, m, d] = date.split('-').map(Number);
    return DAY_SHORT[new Date(y, m - 1, d, 12).getDay()];
};

/** Shares through the phone's share sheet, or copies when there is none. Returns what happened. */
async function share(text: string, url?: string): Promise<'shared' | 'copied' | 'failed'> {
    try {
        if (navigator.share) {
            await navigator.share(url ? { text, url } : { text });
            return 'shared';
        }
        await navigator.clipboard.writeText(url ? `${text} ${url}` : text);
        return 'copied';
    } catch {
        return 'failed';
    }
}

export default function BuddyPage() {
    return (
        <Suspense fallback={<div className="min-h-screen bg-bg" />}>
            <Buddy />
        </Suspense>
    );
}

/**
 * Study Buddy: up to five friends learning side by side. Each sees the
 * others' week, keeps a duo streak when both reach the day's goal, can
 * nudge a friend who has not studied yet, and a friendly weekly ranking.
 * Invites go by code or by link (/buddy?code=…).
 */
function Buddy() {
    const params = useSearchParams();
    const { user, profile, loading: authLoading, refreshProfile } = useAuth();
    const currentStreak = useLexicaStore((s) => s.currentStreak);
    const daysDone = useLexicaStore((s) => s.daysDone);
    const dailyProgress = useLexicaStore((s) => s.dailyProgress);
    const dailyGoal = useLexicaStore((s) => s.dailyGoal);

    const [buddies, setBuddies] = useState<BuddyInfo[]>([]);
    const [week, setWeek] = useState<Week>({});
    const [loading, setLoading] = useState(false);
    const [showAdd, setShowAdd] = useState(() => Boolean(params.get('code')));
    const [editingName, setEditingName] = useState(false);
    const [nameInput, setNameInput] = useState('');
    const [savingName, setSavingName] = useState(false);
    const [today] = useState(() => localDate());

    const goalMet = daysDone.includes(today) || dailyProgress >= dailyGoal;
    const duel = useStartDuel();
    const [duelGame, setDuelGame] = useState<DuelGame>('words');
    const [cheers, setCheers] = useState<CheersToday | null>(null);
    const [shields, setShields] = useState<Shield[]>([]);
    const [social, setSocial] = useState(0);
    const [tab, setTab] = useState<'friends' | 'inbox' | 'week'>('friends');
    const [waiting, setWaiting] = useState(0);
    const [anonPaired, setAnonPaired] = useState(false);

    const load = useCallback(async (userId: string) => {
        setLoading(true);
        try {
            const list = await getMyBuddies(userId);
            setBuddies(list);
            // Two weeks back: this week's monster and last week's result
            setWeek(await getWeek([userId, ...list.map((b) => b.id)], 14));
            shieldsTeam(shiftDate(weekStart(localDate()), -7)).then(setShields, () => undefined);
            capture('buddy_view', { buddies: list.length });
            for (const b of list) void checkAndUpdateDuoStreak(b.pairId, userId, b.id);
            cheersToday().then(setCheers, () => undefined);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        if (!user) return;
        const t = setTimeout(() => void load(user.id), 0);
        return () => clearTimeout(t);
    }, [user, load]);

    // What waits for me in the inbox: gifts to take, sentences to write, duels to play, a date that is on
    useEffect(() => {
        if (!user || buddies.length === 0) return;
        let live = true;
        Promise.allSettled([giftInbox(), askInbox(), duelInbox(), dateList()]).then(([g, a, d, t]) => {
            if (!live) return;
            const gifts = g.status === 'fulfilled' ? g.value.received.filter((x) => !x.opened).length : 0;
            const asks = a.status === 'fulfilled' ? a.value.to_answer.length : 0;
            const duels = d.status === 'fulfilled' ? d.value.filter((x) => x.state === 'open' && !x.i_finished && !x.mine).length : 0;
            const dates = t.status === 'fulfilled' ? t.value.filter((x) => dateStatus(x, Date.now()) === 'open' && !x.my_in).length : 0;
            setWaiting(gifts + asks + duels + dates);
        });
        return () => {
            live = false;
        };
    }, [user, buddies.length, social]);

    const saveName = async () => {
        if (!user || !nameInput.trim()) return;
        setSavingName(true);
        await upsertProfile(user.id, nameInput.trim().slice(0, 20));
        await refreshProfile();
        setSavingName(false);
        setEditingName(false);
    };

    if (authLoading) {
        return (
            <div className="min-h-screen bg-bg flex items-center justify-center">
                <Loader2 className="w-8 h-8 text-accent animate-spin" />
            </div>
        );
    }

    if (!user) {
        return (
            <div className="min-h-screen bg-bg px-4 py-6">
                <div className="mx-auto max-w-md space-y-4">
                    <SectionHero color={TOPIC_BLOCK.people} title="Bạn học" back="Tôi" fallback="/me" hint="Học cùng tối đa 5 người bạn: thấy tuần học của nhau, giữ chuỗi đôi, nhắc nhau mỗi ngày." art={<Emblem pose="ban" className="h-24 w-24" />} />
                    <AuthGate reason={params.get('code') ? 'Đăng nhập để nhận lời mời của bạn.' : 'Cần tài khoản để kết nối với bạn bè.'} redirectPath={`/buddy${params.get('code') ? `?code=${params.get('code')}` : ''}`} />
                </div>
            </div>
        );
    }

    const me = { id: user.id, name: profile?.nickname ?? 'Bạn' };
    const ranking = weekRanking([me, ...buddies.map((b) => ({ id: b.id, name: b.nickname }))], week);
    const days = lastDays(7);
    const people = [me, ...buddies.map((b) => ({ id: b.id, name: b.nickname }))];
    const thisMonday = weekStart(today);
    const lastQuest = questWeek({ people, week, dates: weekDates(shiftDate(thisMonday, -7)), shields, ended: true });
    const quest: Quest = questWeek({ people, week, dates: weekDates(thisMonday), shields, me: user.id, forceToday: goalMet ? today : false, });

    return (
        <div className="min-h-screen bg-bg pb-8">
            <div className="max-w-md lg:max-w-2xl mx-auto px-4 lg:px-8 pt-6 space-y-4">
                {/* Me: name, streak, today, this week */}
                <SectionHero
                    color={TOPIC_BLOCK.people}
                    title="Bạn học"
                    back="Tôi"
                    fallback="/me"
                    hint={goalMet ? 'Hôm nay bạn đã đạt mục tiêu. Bạn bè sẽ thấy điều đó.' : 'Xong phiên Hôm nay là đạt mục tiêu ngày, giữ chuỗi đôi với bạn bè.'}
                    art={<Emblem pose={goalMet ? 'dung' : 'ban'} className="h-24 w-24 sm:h-28 sm:w-28" />}
                >
                    <div className="mt-4 rounded-[20px] border-2 border-[var(--on-block)] bg-white p-3.5">
                        <div className="flex min-h-11 items-center justify-between gap-2">
                            {editingName ? (
                                <div className="flex min-w-0 items-center gap-1">
                                    <input
                                        autoFocus
                                        value={nameInput}
                                        onChange={(e) => setNameInput(e.target.value)}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') void saveName();
                                            if (e.key === 'Escape') setEditingName(false);
                                        }}
                                        maxLength={20}
                                        aria-label="Tên hiển thị"
                                        className="h-11 w-40 min-w-0 rounded-xl border-2 border-[var(--on-block)] bg-white px-3 text-base font-bold outline-none"
                                    />
                                    <button onClick={() => void saveName()} disabled={savingName || !nameInput.trim()} className="p-2 disabled:opacity-40" aria-label="Lưu tên">
                                        {savingName ? <Loader2 className="h-5 w-5 animate-spin" /> : <Check className="h-5 w-5 stroke-[3]" />}
                                    </button>
                                </div>
                            ) : (
                                <button
                                    onClick={() => {
                                        setNameInput(profile?.nickname ?? '');
                                        setEditingName(true);
                                    }}
                                    className="flex min-w-0 items-center gap-2 text-left text-lg font-extrabold tracking-[-0.02em]"
                                >
                                    <span className="min-w-0 truncate">{profile?.nickname ?? 'Đặt tên của bạn'}</span> <Pencil className="h-4 w-4 shrink-0" />
                                </button>
                            )}
                            <span className="flex shrink-0 items-center gap-1 font-extrabold">
                                <Flame className="h-5 w-5" /> {currentStreak} ngày
                            </span>
                        </div>
                        <WeekDots days={days} acts={week[user.id]} today={today} forceToday={goalMet} onWhite />
                    </div>
                </SectionHero>

                {/* One thing at a time: the friends, what waits in the inbox, the week */}
                <nav className="lx-soft flex gap-1 rounded-2xl bg-surface p-1" role="tablist" aria-label="Bạn học">
                    {([['friends', 'Bạn học'], ['inbox', 'Hộp thư'], ['week', 'Tuần này']] as const).map(([id, label]) => (
                        <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)} className={`h-11 flex-1 whitespace-nowrap rounded-xl text-[15px] font-extrabold ${tab === id ? 'bg-ink text-bg' : 'text-ink-2'}`}>
                            {label}
                            {id === 'inbox' && waiting > 0 && <span className="ml-1.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full border-[1.5px] border-[var(--on-block)] bg-[var(--topic-love)] px-1 text-xs font-extrabold text-[var(--on-block)]">{waiting}</span>}
                        </button>
                    ))}
                </nav>

                {tab === 'inbox' && (
                    <div className="space-y-4">
                        <CheersBanner cheers={cheers} />
                        <PushCard />
                        {(buddies.length > 0 || anonPaired) && <DuelsSection reloadKey={buddies.length + social} startError={duel.error} />}
                        {buddies.length > 0 && <GiftsCard reloadKey={buddies.length + social} />}
                        {(buddies.length > 0 || anonPaired) && <RacesSection reloadKey={buddies.length + social} />}
                        {(buddies.length > 0 || anonPaired) && <ExplainSection reloadKey={buddies.length + social + (anonPaired ? 1000 : 0)} />}
                        {buddies.length > 0 && <AsksCard reloadKey={buddies.length + social} />}
                        <DatesCard buddies={buddies} reloadKey={buddies.length} />
                        {buddies.length > 0 && <PlanCard buddies={buddies} reloadKey={buddies.length + social} />}
                        {buddies.length > 0 && <TodayWordsCard reloadKey={buddies.length + social} />}
                    </div>
                )}

                {tab === 'week' && (
                    <div className="space-y-4">
                        <QuestCard quest={quest} last={lastQuest.members.length > 1 && lastQuest.damage > 0 ? lastQuest : null} meId={user.id} today={today} days={weekDates(thisMonday)} onShield={() => void load(user.id)} />
                        {/* Weekly ranking, only with friends */}
                        {buddies.length > 0 && (
                            <BlockSection color={BRAND.gold} title="Tuần này" icon={<Trophy />} bodyClassName="">
                                <ol className="divide-y-[1.5px] divide-line">
                                    {ranking.map((r, i) => (
                                        <li key={r.id} className={`flex items-center gap-3 px-4 py-3 ${r.id === user.id ? 'bg-surface-2' : ''}`}>
                                            <span className="w-6 text-2xl font-extrabold leading-none tabular-nums text-ink">{i + 1}</span>
                                            <span className="min-w-0 flex-1 truncate font-bold text-ink">{r.id === user.id ? `${r.name} (bạn)` : r.name}</span>
                                            <span className="shrink-0 text-sm tabular-nums text-muted">
                                                {r.days}/7 ngày · {r.words} từ
                                            </span>
                                        </li>
                                    ))}
                                </ol>
                            </BlockSection>
                )}

                    </div>
                )}

                {tab === 'friends' && (
                    <div className="space-y-4">
                <div className="flex items-center justify-between gap-3 px-1">
                    <h2 className="whitespace-nowrap text-xl font-extrabold text-ink">
                        {buddies.length}/{MAX_BUDDIES} bạn
                    </h2>
                    {buddies.length < MAX_BUDDIES && (
                        <Button size={buddies.length === 0 ? 'md' : 'sm'} tone={buddies.length === 0 && !showAdd ? 'primary' : 'secondary'} aria-expanded={showAdd} onClick={() => setShowAdd((v) => !v)}>
                            <UserPlus className="h-5 w-5" /> Thêm bạn
                        </Button>
                    )}
                </div>

                <AnimatePresence>
                    {showAdd && (
                        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="-mx-1 overflow-hidden px-1 pb-1.5">
                            <AddBuddy userId={user.id} initialCode={params.get('code') ?? ''} onAdded={() => void load(user.id)} />
                        </motion.div>
                    )}
                </AnimatePresence>

                {loading && buddies.length === 0 ? (
                    <div className="flex justify-center py-8">
                        <Loader2 className="w-6 h-6 text-accent animate-spin" />
                    </div>
                ) : buddies.length === 0 ? (
                    <EmptyState art={<BuddyEmpty className="h-28 w-44 text-ink" />} title="Chưa có bạn học nào" text="Bấm “Thêm bạn”, gửi link mời qua Zalo hoặc Messenger. Bạn ấy mở link là kết nối." />
                ) : (
                    <div className="space-y-4">
                        <div className="flex flex-wrap items-center gap-2 px-1" role="group" aria-label="Chọn game thách đấu">
                            <span className="w-full text-sm font-bold text-muted">Thách đấu bằng</span>
                            {DUEL_GAMES.map((g) => (
                                <Chip key={g.id} onClick={() => setDuelGame(g.id)} on={duelGame === g.id}>
                                    {g.label}
                                </Chip>
                            ))}
                        </div>
                        {buddies.map((b, i) => (
                            <BuddyCard
                                key={b.id}
                                color={BUDDY_COLORS[i % BUDDY_COLORS.length]}
                                buddy={b}
                                days={days}
                                week={week[b.id]}
                                today={today}
                                myGoalMet={goalMet}
                                onGift={() => setSocial((n) => n + 1)}
                                onDuel={() => void duel.start(b, duelGame)}
                                cheerSent={cheers?.sent[b.id]}
                                onCheer={(k) => setCheers((c) => ({ received: c?.received ?? [], sent: { ...(c?.sent ?? {}), [b.id]: k } }))}
                                duelBusy={duel.busy === b.id}
                                onBlock={async () => {
                                    await buddyBlock(b.id).catch(() => undefined);
                                    setBuddies((list) => list.filter((x) => x.pairId !== b.pairId));
                                }}
                                onRemove={async () => {
                                    await removeBuddy(b.pairId);
                                    setBuddies((list) => list.filter((x) => x.pairId !== b.pairId));
                                }}
                            />
                        ))}
                    </div>
                )}
                {duel.error && <p className="px-1 text-sm font-medium text-danger" role="alert">{duel.error}</p>}
                <AnonCard hasBuddies={buddies.length > 0} onChange={setAnonPaired} />
                    </div>
                )}
            </div>
        </div>
    );
}

/** Each friend keeps one colour in the list. */
const BUDDY_COLORS = [TOPIC_BLOCK.work, TOPIC_BLOCK.love, TOPIC_BLOCK.money, TOPIC_BLOCK.study, TOPIC_BLOCK.food];

/** Seven days, oldest first: ticked when the day's goal was met, a dot when they only studied a little. `onWhite`: inside the coloured top block. */
function WeekDots({ days, acts, today, forceToday = false, onWhite = false }: { days: string[]; acts: Record<string, DailyActivity> | undefined; today: string; forceToday?: boolean; onWhite?: boolean }) {
    return (
        <ol className="mt-3 grid grid-cols-7 gap-1.5" aria-label="7 ngày qua">
            {days.map((d) => {
                const a = acts?.[d];
                const studied = Boolean(a && (a.words_swiped > 0 || a.goal_met)) || (d === today && forceToday);
                const met = Boolean(a?.goal_met) || (d === today && forceToday);
                return (
                    <li key={d} className="flex flex-col items-center gap-1" title={`${weekday(d)} ${Number(d.slice(8))}/${Number(d.slice(5, 7))}: ${met ? 'đạt mục tiêu' : studied ? 'có học' : 'chưa học'}`}>
                        <span className={`flex aspect-square w-full max-w-10 items-center justify-center rounded-xl border-2 border-[var(--outline)] ${met ? 'bg-accent text-on-accent' : onWhite ? 'bg-white' : 'bg-surface-2'}`}>
                            {met ? <Check className="h-5 w-5 stroke-[3]" /> : studied ? <span className={`h-2.5 w-2.5 rounded-full ${onWhite ? 'bg-[var(--on-block)]' : 'bg-ink'}`} /> : null}
                        </span>
                        <span className={`text-xs ${d === today ? 'font-extrabold' : onWhite ? 'font-medium' : 'text-muted'}`}>{d === today ? 'Nay' : weekday(d)}</span>
                    </li>
                );
            })}
        </ol>
    );
}

function AddBuddy({ userId, initialCode, onAdded }: { userId: string; initialCode: string; onAdded: () => void }) {
    const [code, setCode] = useState<string | null>(null);
    const [shared, setShared] = useState('');
    const [joinCode, setJoinCode] = useState(initialCode.toUpperCase().slice(0, 6));
    const [status, setStatus] = useState<'idle' | 'loading' | 'error' | 'success'>('idle');
    const [error, setError] = useState('');

    const create = async () => setCode(await createInviteCode(userId));
    const send = async () => {
        if (!code) return;
        const r = await share('Học từ vựng tiếng Anh cùng mình trên Lexica nhé! Mở link để thành bạn học:', inviteLink(code, window.location.origin));
        setShared(r === 'copied' ? 'Đã chép link, dán vào tin nhắn cho bạn nhé.' : r === 'shared' ? 'Đã gửi.' : 'Không gửi được, chép mã ở trên nhé.');
    };
    const join = async () => {
        if (joinCode.length < 6) return;
        setStatus('loading');
        const r = await acceptInvite(joinCode, userId);
        if (r.success) {
            setStatus('success');
            setJoinCode('');
            onAdded();
        } else {
            setStatus('error');
            setError(r.error ?? 'Có lỗi, thử lại nhé.');
        }
    };

    return (
        <BlockSection color={TOPIC_BLOCK.money} title="Mời một người bạn" icon={<UserPlus />} bodyClassName="">
            <div className="p-4">
                {code ? (
                    <div className="space-y-2.5">
                        <div className="flex gap-2">
                            <div className="flex h-14 min-w-0 flex-1 items-center justify-center rounded-2xl border-2 border-[var(--outline)] bg-surface-2 text-2xl font-extrabold tracking-[0.2em] text-ink">{code}</div>
                            <button onClick={() => void navigator.clipboard.writeText(code)} className="lx-soft lx-press flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-surface text-ink" aria-label="Chép mã">
                                <Copy className="h-5 w-5" />
                            </button>
                        </div>
                        <Button size="lg" onClick={() => void send()} className="w-full">
                            <Share2 className="h-5 w-5" /> Gửi link mời
                        </Button>
                        <p className="text-center text-sm text-muted">{shared || 'Mã và link dùng được trong 48 giờ, cho một người.'}</p>
                    </div>
                ) : (
                    <Button size="lg" tone={joinCode ? 'secondary' : 'primary'} onClick={() => void create()} className="w-full">
                        Tạo link mời
                    </Button>
                )}
            </div>
            <div className="border-t-2 border-[var(--outline)] p-4">
                <p className="font-extrabold text-ink">Có mã từ bạn bè?</p>
                <div className="mt-2.5 flex gap-2">
                    <input
                        value={joinCode}
                        onChange={(e) => {
                            setJoinCode(e.target.value.toUpperCase());
                            setStatus('idle');
                        }}
                        onKeyDown={(e) => e.key === 'Enter' && void join()}
                        placeholder="ABC123"
                        maxLength={6}
                        aria-label="Mã mời"
                        className={`${fieldClass} h-14 min-w-0 flex-1 text-center text-2xl font-extrabold uppercase tracking-[0.2em]`}
                    />
                    <Button size="lg" tone={joinCode ? 'primary' : 'secondary'} onClick={() => void join()} disabled={joinCode.length < 6 || status === 'loading'}>
                        {status === 'loading' ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Kết bạn'}
                    </Button>
                </div>
                {status === 'error' && <p className="mt-2 text-sm font-medium text-danger">{error}</p>}
                {status === 'success' && <p className="mt-2 text-[15px] font-bold text-ink">Đã kết nối! Từ giờ hai bạn thấy tuần học của nhau.</p>}
            </div>
        </BlockSection>
    );
}

function BuddyCard({ color, buddy, days, week, today, myGoalMet, onGift, onDuel, duelBusy, cheerSent, onCheer, onBlock, onRemove }: { color: string; buddy: BuddyInfo; days: string[]; week: Record<string, DailyActivity> | undefined; today: string; myGoalMet: boolean; onGift: () => void; onDuel: () => void; duelBusy: boolean; cheerSent: CheerKind | undefined; onCheer: (kind: CheerKind) => void; onBlock: () => void; onRemove: () => void }) {
    const [confirm, setConfirm] = useState(false);
    const [more, setMore] = useState(false);
    const [nudged, setNudged] = useState('');
    const buddyMet = Boolean(buddy.today?.goal_met);
    const studied = Boolean(buddy.today && (buddy.today.words_swiped > 0 || buddy.today.goal_met));
    const both = myGoalMet && buddyMet;

    return (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="lx-hard overflow-hidden rounded-[24px] bg-surface">
            <div className="flex items-center gap-3 border-b-2 border-[var(--outline)] px-4 py-3 text-[var(--on-block)]" style={{ background: color }}>
                <span aria-hidden className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 border-[var(--on-block)] bg-white text-2xl font-extrabold uppercase">{[...buddy.nickname][0]}</span>
                <div className="min-w-0 flex-1">
                    <p className="truncate text-xl font-extrabold leading-tight tracking-[-0.03em]">{buddy.nickname}</p>
                    <p className="text-sm font-bold">{buddyMet ? 'Đạt mục tiêu' : studied ? 'Đang học' : 'Chưa học hôm nay'}</p>
                </div>
                <span className="flex shrink-0 flex-col items-center leading-none" title="Số ngày cả hai cùng đạt mục tiêu liên tiếp">
                    <span className="flex items-center gap-0.5 text-2xl font-extrabold tabular-nums"><Zap className="h-5 w-5" />{buddy.duoStreak}</span>
                    <span className="mt-0.5 text-xs font-bold">chuỗi đôi</span>
                </span>
            </div>
            <div className="p-4">
                {both && <p className="-mt-1 mb-1 text-sm font-bold text-ink" data-prose>Cả hai đều đạt mục tiêu hôm nay: chuỗi đôi +1</p>}
                <div className="-mt-3"><WeekDots days={days} acts={week} today={today} /></div>
                <div className="mt-4 flex items-center justify-between gap-2">
                    <Button tone="secondary" onClick={onDuel} disabled={duelBusy}>
                        {duelBusy ? <Loader2 className="h-5 w-5 animate-spin" /> : <Swords className="h-5 w-5" />} Thách đấu
                    </Button>
                    <CheerButtons buddyId={buddy.id} sent={cheerSent} onSent={onCheer} />
                </div>
                <button onClick={() => setMore((v) => !v)} aria-expanded={more} className="-mb-2 mt-2 flex h-10 items-center gap-1 text-sm font-bold text-ink">
                    <ChevronDown className={`h-4 w-4 transition-transform ${more ? 'rotate-180' : ''}`} /> {more ? 'Thu gọn' : 'Tặng từ, đố bạn, nhắc, xoá'}
                </button>
                {more && (
                    <div className="mt-2">
                        <GivePanel buddy={buddy} onDone={onGift} />
                        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t-[1.5px] border-line pt-3">
                            {!studied ? (
                                <Button
                                    tone="secondary"
                                    size="sm"
                                    onClick={async () => {
                                        const r = await share(nudgeText(buddy.nickname, window.location.origin));
                                        setNudged(r === 'copied' ? 'Đã chép lời nhắc' : r === 'shared' ? 'Đã nhắc' : '');
                                    }}
                                >
                                    <Bell className="h-4 w-4" /> {nudged || 'Nhắc bạn học'}
                                </Button>
                            ) : (
                                <span />
                            )}
                            {confirm ? (
                                <span className="flex flex-wrap items-center gap-2">
                                    <button onClick={() => setConfirm(false)} className={buttonClass('secondary', 'sm')}>
                                        Huỷ
                                    </button>
                                    <button onClick={onBlock} className={buttonClass('secondary', 'sm')} title="Gỡ bạn và không cho kết bạn lại">
                                        Chặn
                                    </button>
                                    <button onClick={onRemove} className={buttonClass('danger', 'sm')}>
                                        <UserX className="h-4 w-4" /> Xoá bạn này
                                    </button>
                                </span>
                            ) : (
                                <button onClick={() => setConfirm(true)} className="h-9 px-1 text-sm font-bold text-muted hover:text-danger">
                                    Xoá hoặc chặn
                                </button>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </motion.div>
    );
}
