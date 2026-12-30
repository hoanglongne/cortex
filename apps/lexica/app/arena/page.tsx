'use client';

import Link from 'next/link';
import { Suspense, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Swords } from 'lucide-react';
import { ARENA_SHAPES, ARENA_TEAMS, timeLeft, type ArenaPlayerView, type ArenaRoomOpen } from '@cortex/classroom';
import { Emblem } from '../components/brand/Emblem';
import { ARENA_TILE as TILE, QuizExit, QuizResult, QuizWait } from '../components/QuizParts';
import { Button, buttonClass } from '../components/ui';
import { BlockSection, fieldClass } from '../components/ui/BlockSection';
import { BlockTile, TileText } from '../components/ui/BlockTile';
import { SectionHero } from '../components/ui/SectionHero';
import { BRAND, TOPIC_BLOCK } from '../lib/brand';
import { useAuth } from '../context/AuthContext';
import AuthGate from '../components/AuthGate';
import { arenaJoin, arenaOpenRooms } from '../lib/classes';
import { capture } from '../lib/productAnalytics';
import { EVENTS } from '@cortex/events';
import { guestApi, startGuestSession } from '../lib/guestSupabase';
import { useArenaPlayer } from './useArenaPlayer';
import { applyArenaResults } from './applyResults';

const ROOM_KEY = 'lexica-arena-room';
const GUEST_ROOM_KEY = 'lexica-arena-guest-room';

function readRoom(key = ROOM_KEY): string | null {
    try {
        return sessionStorage.getItem(key);
    } catch {
        return null;
    }
}
function writeRoom(id: string | null, key = ROOM_KEY) {
    try {
        if (id) sessionStorage.setItem(key, id);
        else sessionStorage.removeItem(key);
    } catch {
        // private mode: a reload asks for the code again
    }
}

/**
 * "Đấu trường từ vựng", the student's phone (docs/TEACH_PLAN.md 4): join the
 * room the teacher opened for the class (one tap, or the 6-digit code), then
 * answer each question on the projector with four big buttons. Right or
 * wrong, points and rank (and the team's, in team mode) show once the
 * teacher closes the question. At the end, the words they missed go back
 * into their review.
 */
export default function ArenaPage() {
    return (
        <Suspense fallback={<div className="min-h-screen bg-bg" />}>
            <Arena />
        </Suspense>
    );
}

function Arena() {
    const { user, loading } = useAuth();
    const params = useSearchParams();
    const [room, setRoom] = useState<string | null>(null);
    // A guest (no account): the room they joined with a code and a name
    const [guestRoom, setGuestRoom] = useState<string | null>(null);
    const [ready, setReady] = useState(false);

    useEffect(() => {
        // After mount: sessionStorage is not there on the server
        const t = setTimeout(() => {
            setRoom(readRoom());
            setGuestRoom(readRoom(GUEST_ROOM_KEY));
            setReady(true);
        }, 0);
        return () => clearTimeout(t);
    }, []);

    const enter = (id: string | null) => {
        writeRoom(id);
        setRoom(id);
    };
    const enterAsGuest = (id: string | null) => {
        writeRoom(id, GUEST_ROOM_KEY);
        setGuestRoom(id);
    };

    const playing = user ? room !== null : guestRoom !== null;
    if (loading || !ready) return <div className="min-h-screen bg-bg" />;
    return (
        <div className="min-h-dvh bg-bg px-4 py-6">
            <div className="mx-auto flex min-h-[calc(100dvh-3rem)] max-w-xl flex-col">
                {playing && (
                    <Link href="/class" className="-m-2 self-start p-2 text-sm font-bold text-ink" onClick={() => enter(null)}>
                        ← Lớp học
                    </Link>
                )}
                {!user && guestRoom ? (
                    <Play roomId={guestRoom} onLeave={() => enterAsGuest(null)} asGuest />
                ) : !user ? (
                    <div className="space-y-5">
                        <ArenaHero />
                        <GuestJoin code={params.get('code')} onJoined={enterAsGuest} />
                        <AuthGate reason="Là học viên của lớp? Đăng nhập để vào đấu trường và giữ từ sai vào bài ôn." redirectPath="/arena" />
                    </div>
                ) : room ? (
                    <Play roomId={room} onLeave={() => enter(null)} />
                ) : (
                    <Join code={params.get('code')} onJoined={enter} />
                )}
            </div>
        </div>
    );
}

function ArenaHero() {
    return <SectionHero color={TOPIC_BLOCK.love} title="Đấu trường" wide back="Lớp học" fallback="/class" hint="Cả lớp cùng chơi: câu hỏi trên màn hình lớn, bạn trả lời trên điện thoại." art={<Emblem pose="dung" className="h-24 w-24 sm:h-28 sm:w-28" />} />;
}

/** Vào bằng mã và một cái tên, không cần tài khoản: chỉ vào được phòng mà giáo viên mở cho khách. */
function GuestJoin({ code: fromLink, onJoined }: { code: string | null; onJoined: (id: string) => void }) {
    const [code, setCode] = useState(fromLink?.replace(/\D/g, '').slice(0, 6) ?? '');
    const [name, setName] = useState('');
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');

    const go = async () => {
        setBusy(true);
        setError('');
        try {
            const started = await startGuestSession();
            if (started) return setError(started);
            const r = await guestApi.arenaJoinGuest(code, name);
            capture(EVENTS.arenaJoined, { guest: true }, { track: 'class' });
            onJoined(r.id);
        } catch (e) {
            setError(e instanceof Error ? e.message : String(e));
        } finally {
            setBusy(false);
        }
    };

    return (
        <BlockSection color={TOPIC_BLOCK.money} title="Vào chơi luôn" icon={<Swords />}>
            <p className="text-[15px] leading-snug text-muted">Không cần tài khoản. Nhập mã 6 chữ số trên màn hình của giáo viên và một cái tên để cả lớp thấy. Bạn chỉ chơi ván này, không lưu gì vào việc học.</p>
            <div className="mt-3 space-y-2.5">
                <input value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))} inputMode="numeric" autoComplete="off" placeholder="000000" aria-label="Mã phòng" className={`${fieldClass} h-16 w-full text-center text-[32px] font-extrabold tracking-[0.25em]`} />
                <input value={name} onChange={(e) => setName(e.target.value.slice(0, 20))} autoComplete="nickname" placeholder="Tên của bạn" aria-label="Tên của bạn" className={`${fieldClass} h-14 w-full text-lg font-bold placeholder:font-medium`} />
                <Button size="lg" onClick={() => void go()} disabled={busy || code.length !== 6 || name.trim().length === 0} className="w-full">
                    {busy ? '…' : 'Vào chơi'}
                </Button>
            </div>
            {error && (
                <p className="mt-3 font-medium text-danger" role="alert">
                    {error}
                </p>
            )}
        </BlockSection>
    );
}

function Join({ code: fromLink, onJoined }: { code: string | null; onJoined: (id: string) => void }) {
    const [rooms, setRooms] = useState<ArenaRoomOpen[] | null>(null);
    const [code, setCode] = useState(fromLink?.replace(/\D/g, '').slice(0, 6) ?? '');
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const tried = useRef(false);

    const join = async (c: string) => {
        setBusy(true);
        setError('');
        try {
            const r = await arenaJoin(c);
            capture(EVENTS.arenaJoined, {}, { track: 'class' });
            onJoined(r.id);
        } catch (e) {
            setError(e instanceof Error ? e.message : String(e));
        } finally {
            setBusy(false);
        }
    };

    useEffect(() => {
        let live = true;
        const load = () =>
            arenaOpenRooms()
                .then((r) => live && setRooms(r))
                .catch(() => live && setRooms([]));
        const first = setTimeout(load, 0);
        const t = setInterval(load, 5000);
        return () => {
            live = false;
            clearTimeout(first);
            clearInterval(t);
        };
    }, []);

    useEffect(() => {
        // A link with ?code= joins straight away, once
        if (tried.current || !fromLink || !/^\d{6}$/.test(fromLink)) return;
        tried.current = true;
        const t = setTimeout(() => void join(fromLink), 0);
        return () => clearTimeout(t);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [fromLink]);

    return (
        <div className="space-y-5">
            <ArenaHero />
            {rooms?.map((r) => (
                <BlockTile key={r.id} onClick={() => !busy && void join(r.code)} color={BRAND.lime} className="w-full items-center gap-4 p-5">
                    <Swords className="h-9 w-9 shrink-0" />
                    <TileText title={`Vào phòng ${r.class}`} hint={r.state === 'lobby' ? 'Cô/thầy đang chờ cả lớp vào' : 'Đang chơi: vào ngay vẫn kịp câu tiếp theo'} />
                </BlockTile>
            ))}
            <BlockSection color={TOPIC_BLOCK.money} title="Nhập mã phòng" icon={<Swords />}>
                <p className="text-[15px] text-muted">6 chữ số trên màn hình của giáo viên.</p>
                <input value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))} inputMode="numeric" autoComplete="off" placeholder="000000" aria-label="Mã phòng" className={`${fieldClass} mt-3 h-16 w-full text-center text-[32px] font-extrabold tracking-[0.25em]`} />
                <Button size="lg" tone={rooms && rooms.length > 0 ? 'secondary' : 'primary'} onClick={() => void join(code)} disabled={busy || code.length !== 6} className="mt-2.5 w-full">
                    {busy ? '…' : 'Vào'}
                </Button>
                {error && <p className="mt-3 font-medium text-danger">{error}</p>}
            </BlockSection>
            {rooms && rooms.length === 0 && <p className="px-1 text-center text-[15px] text-muted">Lớp của bạn chưa mở đấu trường nào. Khi giáo viên mở, phòng sẽ hiện ở đây.</p>}
        </div>
    );
}

function Play({ roomId, onLeave, asGuest = false }: { roomId: string; onLeave: () => void; asGuest?: boolean }) {
    const { view, receivedAt, error, answer } = useArenaPlayer(roomId, asGuest);
    const [clock, setClock] = useState(0);
    const [picked, setPicked] = useState<{ idx: number; choice: number } | null>(null);
    const [sendError, setSendError] = useState('');
    const open = view?.state === 'question';
    const [applied, setApplied] = useState<{ again: number; recalled: number; queued: number } | null>(null);
    const finished = view?.state === 'finished';
    useEffect(() => {
        if (!finished) return;
        capture(EVENTS.arenaFinished, {}, { track: 'class' });
        // A guest has no learning to put the missed words into
        if (asGuest) return;
        let live = true;
        applyArenaResults().then(
            (r) => live && setApplied(r),
            () => undefined,
        );
        return () => {
            live = false;
        };
    }, [finished, asGuest]);

    useEffect(() => {
        if (!open) return;
        const t = setInterval(() => setClock(Date.now()), 250);
        return () => clearInterval(t);
    }, [open]);

    if (!view) {
        return (
            <div className="space-y-3">
                <QuizWait error={error} text="Đang vào phòng…" />
                {error && (
                    <button onClick={onLeave} className={buttonClass('primary', 'lg', 'w-full')}>
                        Nhập mã khác
                    </button>
                )}
            </div>
        );
    }

    const q = view.question;
    const mineChoice = view.mine?.choice ?? (picked && q && picked.idx === q.idx ? picked.choice : null);
    const left = open ? timeLeft(view, receivedAt, Math.max(clock, receivedAt)) : 0;

    return (
        <div className="mt-4 flex flex-1 flex-col">
            <div className="flex items-center justify-between gap-3">
                <span className="min-w-0 truncate text-lg font-extrabold text-ink">{view.state === 'lobby' || view.state === 'finished' ? view.class : `Câu ${view.q_index + 1}/${view.total}`}</span>
                <span className="flex min-w-0 shrink-0 items-center gap-2 rounded-full border-2 border-[var(--outline)] bg-surface py-0.5 pl-3 pr-1 text-sm font-bold text-ink">
                    <span className="max-w-28 truncate">{view.name}</span>
                    <span className="rounded-full bg-ink px-2 py-0.5 tabular-nums text-bg">{view.score}</span>
                </span>
            </div>
            <div className="mt-2 flex flex-wrap gap-2 empty:hidden">
                {view.mode === 'survival' && view.alive !== undefined && (
                    <p className={`rounded-2xl border-2 border-[var(--outline)] px-3 py-1 text-sm font-bold ${view.alive ? 'bg-accent text-on-accent' : 'bg-surface text-ink'}`} data-prose>
                        {view.alive ? 'Bạn còn trụ' : 'Bạn đã rời nhóm đầu. Đúng liền 2 câu để quay lại'}
                        {view.survivors !== undefined ? ` · còn ${view.survivors} em` : ''}
                    </p>
                )}
                {view.mode === 'progress' && view.gain !== undefined && (
                    <p className="rounded-2xl border-2 border-[var(--outline)] bg-surface px-3 py-1 text-sm font-bold text-ink" data-prose>
                        So với mức thường của bạn: {view.gain >= 0 ? '+' : ''}
                        {view.gain} điểm mỗi câu
                    </p>
                )}
                {view.team && (
                    <p className={`rounded-2xl border-2 border-[var(--outline)] px-3 py-1 text-sm font-bold text-on-arena ${TILE[view.team - 1]}`} data-prose>
                        {ARENA_TEAMS[view.team]}
                        {view.team_rank && view.teams ? ` · hạng ${view.team_rank}/${view.teams}` : ''}
                    </p>
                )}
            </div>

            {view.state === 'lobby' && (
                <BigBlock color={TOPIC_BLOCK.people} pose="chao" title="Đã vào phòng">
                    <p>Nhìn lên màn hình và chờ cô/thầy bắt đầu.</p>
                    <p className="mt-4 inline-block rounded-full border-2 border-[var(--on-block)] bg-white px-3 py-1 font-extrabold">{view.players} em đã vào</p>
                </BigBlock>
            )}

            {view.state === 'question' && q && (
                <div className="mt-4 flex flex-1 flex-col">
                    <div className="flex items-start justify-between gap-3">
                        <p lang={q.kind === 'word' ? 'vi' : 'en'} data-prose className="min-w-0 break-words text-[26px] font-extrabold leading-[1.1] tracking-[-0.03em] text-ink">
                            {q.prompt}
                        </p>
                        <span className={`flex h-14 min-w-14 shrink-0 items-center justify-center rounded-full border-[2.5px] border-[var(--outline)] px-2 text-2xl font-extrabold tabular-nums ${left <= 5000 ? 'text-[var(--on-block)]' : 'bg-surface text-ink'}`} style={left <= 5000 ? { background: TOPIC_BLOCK.love } : undefined}>{Math.ceil(left / 1000)}</span>
                    </div>
                    <div className="mt-3 h-4 shrink-0 overflow-hidden rounded-full border-2 border-[var(--outline)] bg-surface">
                        <div className="h-full bg-accent transition-[width] duration-200" style={{ width: `${(left / (view.seconds * 1000)) * 100}%` }} />
                    </div>
                    {mineChoice !== null ? (
                        <div className="flex flex-1 flex-col items-center justify-center py-8 text-center">
                            <div className={`lx-hard flex h-32 w-32 -rotate-3 items-center justify-center rounded-[28px] text-6xl text-on-arena ${TILE[mineChoice]}`}>{ARENA_SHAPES[mineChoice]}</div>
                            <p className="mt-6 text-[32px] font-extrabold leading-none tracking-[-0.04em] text-ink">Đã gửi</p>
                            <p className="mt-2 text-muted">Chờ cả lớp trả lời…</p>
                        </div>
                    ) : left === 0 ? (
                        <BigBlock color={TOPIC_BLOCK.life} pose="ngu" title="Hết giờ" />
                    ) : (
                        <div className="mt-4 grid flex-1 grid-cols-2 gap-3">
                            {q.options.map((o, i) => (
                                <button
                                    key={i}
                                    onClick={async () => {
                                        setPicked({ idx: q.idx, choice: i });
                                        setSendError('');
                                        try {
                                            await answer(q.idx, i);
                                        } catch (e) {
                                            setPicked(null);
                                            setSendError(e instanceof Error ? e.message : String(e));
                                        }
                                    }}
                                    className={`lx-hard lx-press flex min-h-32 min-w-0 flex-col items-start justify-between rounded-[24px] p-4 text-left text-on-arena ${TILE[i]}`}
                                >
                                    <span aria-hidden className="text-4xl leading-none">
                                        {ARENA_SHAPES[i]}
                                    </span>
                                    <span lang={q.kind === 'word' ? 'en' : 'vi'} data-prose className="max-w-full break-words text-xl font-extrabold leading-tight tracking-[-0.02em]">
                                        {o}
                                    </span>
                                </button>
                            ))}
                        </div>
                    )}
                    {sendError && <p className="mt-3 text-center font-medium text-danger">{sendError}</p>}
                </div>
            )}

            {view.state === 'reveal' && q && <Reveal view={view} />}

            {view.state === 'finished' && (
                <div className="mt-4 space-y-4">
                    <QuizResult color={view.rank <= 3 ? TOPIC_BLOCK.money : TOPIC_BLOCK.study} pose="dung" title={finishTitle(view)} score={<span className="whitespace-nowrap text-[38px]">Hạng {view.rank}<span className="text-2xl tracking-[-0.03em]">/{view.players}</span></span>}>
                        {view.score} điểm
                        {applied && applied.again + applied.queued > 0 ? `. Em sai ${applied.again + applied.queued} từ, đã thêm vào bài ôn của em.` : ''}
                        {applied && applied.recalled > 0 ? ` ${applied.recalled} từ em trả lời nhanh được tính là đã nhớ.` : ''}
                    </QuizResult>
                    {view.top && view.top.length > 0 && (
                        <ol className="lx-hard divide-y-2 divide-[var(--outline)] overflow-hidden rounded-[24px] bg-surface">
                            {view.top.map((t) => (
                                <li key={`${t.rank}-${t.name}`} className="flex items-stretch">
                                    <span className="flex w-12 shrink-0 items-center justify-center border-r-2 border-[var(--outline)] py-2.5 text-xl font-extrabold tabular-nums text-[var(--on-block)]" style={{ background: t.rank === 1 ? BRAND.gold : t.rank === 2 ? TOPIC_BLOCK.life : TOPIC_BLOCK.food }}>{t.rank}</span>
                                    <span className="flex min-w-0 flex-1 items-center justify-between gap-3 px-3.5 font-bold text-ink">
                                        <span className="truncate">{t.name}</span>
                                        <span className="shrink-0 tabular-nums">{t.score}</span>
                                    </span>
                                </li>
                            ))}
                        </ol>
                    )}
                    <QuizExit href="/class" onClick={onLeave}>Về Lớp học</QuizExit>
                </div>
            )}
        </div>
    );
}

/** The one line that says how the game ended for this player, by game mode. */
function finishTitle(view: ArenaPlayerView): string {
    if (view.team && view.team_rank) return view.team_rank === 1 ? `${ARENA_TEAMS[view.team]} thắng!` : `${ARENA_TEAMS[view.team]} về thứ ${view.team_rank}`;
    if (view.mode === 'survival' && view.alive !== undefined) return view.alive ? 'Bạn là người sống sót!' : 'Bạn không còn trụ đến cuối';
    if (view.mode === 'progress' && view.gain !== undefined)
        return view.gain > 0 ? `Bạn hơn mức thường của mình ${view.gain} điểm mỗi câu` : view.gain === 0 ? 'Bạn đúng bằng mức thường của mình' : `Ván này thấp hơn mức thường của bạn ${-view.gain} điểm mỗi câu`;
    return 'Hết ván!';
}

/** A whole-screen message on the player's phone, readable at arm's length. */
function BigBlock({ color, pose, title, children }: { color: string; pose: 'chao' | 'dung' | 'sai' | 'ngu' | 'nghi'; title: string; children?: React.ReactNode }) {
    return (
        <div className="lx-hard mt-4 flex flex-1 flex-col items-center justify-center rounded-[32px] p-6 text-center text-[var(--on-block)]" style={{ background: color }}>
            <Emblem pose={pose} className="h-44 w-44" />
            <p className="mt-3 text-[40px] font-extrabold leading-none tracking-[-0.045em]" data-prose>{title}</p>
            {children && <div className="mt-3 text-lg font-medium leading-snug">{children}</div>}
        </div>
    );
}

function Reveal({ view }: { view: ArenaPlayerView }) {
    const q = view.question!;
    const right = q.answer !== undefined ? q.options[q.answer] : '';
    const m = view.mine;
    return (
        <BigBlock color={m?.correct ? BRAND.lime : m ? TOPIC_BLOCK.love : TOPIC_BLOCK.life} pose={m?.correct ? 'dung' : m ? 'sai' : 'ngu'} title={m?.correct ? 'Đúng rồi!' : m ? 'Chưa đúng' : 'Chưa kịp trả lời'}>
            {m?.correct ? (
                <>
                    <p className="text-[32px] font-extrabold leading-none tracking-[-0.03em]">+{m.points}</p>
                    {view.streak >= 2 && <p className="mt-2">Đúng {view.streak} câu liền</p>}
                </>
            ) : (
                <p>
                    Đáp án:{' '}
                    <b lang={q.kind === 'word' ? 'en' : 'vi'} className="font-extrabold">
                        {right}
                    </b>
                </p>
            )}
            <p className="mt-6 inline-block rounded-full border-2 border-[var(--on-block)] bg-white px-4 py-1.5 text-base font-extrabold tabular-nums">
                {view.score} điểm · hạng {view.rank}/{view.players}
            </p>
            {view.mode === 'survival' && view.alive !== undefined && <p className="mt-2 text-base">{view.alive ? 'Còn trụ' : 'Đã rời nhóm đầu'}</p>}
            {view.team && view.team_score !== undefined && (
                <p className="mt-2 text-base">
                    {ARENA_TEAMS[view.team]}: {view.team_score} điểm · hạng {view.team_rank}/{view.teams}
                </p>
            )}
        </BigBlock>
    );
}
