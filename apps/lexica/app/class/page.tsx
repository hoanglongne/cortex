'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ClipboardCheck, Crown, LogOut, School, Swords, Trophy } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import AuthGate from '../components/AuthGate';
import { Emblem } from '../components/brand/Emblem';
import { Button, buttonClass } from '../components/ui';
import { BlockSection, fieldClass } from '../components/ui/BlockSection';
import { BlockTile, TileText } from '../components/ui/BlockTile';
import { SectionHero } from '../components/ui/SectionHero';
import { BRAND, STEP_COLOR, TOPIC_BLOCK } from '../lib/brand';
import { STEP_LABEL, STEPS } from '../lib/journey/steps';
import { useLexicaStore } from '../store/lexicaStore';
import { capture } from '../lib/productAnalytics';
import { EVENTS } from '@cortex/events';
import { arenaOpenRooms, myTests, assignedCounts, daysUntil, joinClass, claimStudent, leaderboard, leaveClass, lessonOf, type ArenaRoomOpen, type ClassInfo, type LeaderRow, type MyTest } from '../lib/classes';
import { dungFromScore, lexicaModule } from '@cortex/classroom-lexica';
import { TEACH_URL } from '../lib/cortexConfig';
import { refreshClasses, reportNow } from '../lib/classSync';
import { BRANCH_LABEL } from '../lib/journey/path';
import { getCard } from '../lib/content/repository';
import { applyArenaResults } from '../arena/applyResults';

/**
 * "Lớp học" for a student (docs/LEXICA_DIRECTION.md, "Trung tâm"): join a
 * class with the teacher's code, see the words assigned by lesson and how far
 * they got, and the class ranked by words they can use (Dùng).
 */
/** "hạn hôm nay", "còn 3 ngày", "quá hạn". */
function dueLabel(dueOn: string): string {
    const d = daysUntil(dueOn);
    return d < 0 ? 'đã qua hạn' : d === 0 ? 'hạn hôm nay' : d === 1 ? 'hạn ngày mai' : `còn ${d} ngày`;
}

export default function ClassPage() {
    const { user, loading } = useAuth();
    const [classes, setClasses] = useState<ClassInfo[] | null>(null);
    const [error, setError] = useState('');

    const load = useCallback(async () => {
        setClasses(await refreshClasses(true));
        // Words missed in a class quiz go back into review (once per quiz)
        applyArenaResults().catch(() => undefined);
    }, []);

    useEffect(() => {
        if (!user) return;
        const t = setTimeout(() => void load(), 0);
        return () => clearTimeout(t);
    }, [user, load]);

    if (loading) return <div className="min-h-screen bg-bg" />;
    const mine = (classes ?? []).filter((c) => c.role === 'student');
    const teaching = (classes ?? []).some((c) => c.role === 'teacher');

    return (
        <div className="min-h-screen bg-bg px-4 py-6">
            <div className="mx-auto max-w-2xl space-y-5">
                <SectionHero
                    color={TOPIC_BLOCK.social}
                    title="Lớp học"
                    back="Tôi"
                    fallback="/me"
                    hint={!user ? 'Vào lớp của trung tâm, học đúng bài được giao.' : mine.length > 0 ? 'Từ của lớp luôn được chia trước trong phiên Hôm nay.' : classes === null ? 'Đang tải lớp của bạn…' : 'Bạn chưa ở lớp nào. Nhập mã lớp giáo viên gửi để bắt đầu.'}
                    art={<Emblem pose="ban" className="h-24 w-24 sm:h-28 sm:w-28" />}
                >
                    {teaching && TEACH_URL && (
                        <a href={TEACH_URL} className="mt-3 inline-block text-sm font-bold underline underline-offset-4">Trang giáo viên</a>
                    )}
                </SectionHero>

                {!user ? (
                    <AuthGate reason="Đăng nhập để vào lớp của trung tâm và gửi tiến độ cho giáo viên." redirectPath="/class" />
                ) : (
                    <>
                        <OpenArenas />
                        <ClassTests />
                        {mine.map((c) => <ClassCard key={c.id} cls={c} onLeft={load} />)}
                        <JoinForm first={mine.length === 0} onJoined={load} onError={setError} />
                        {error && <p className="px-1 font-medium text-danger">{error}</p>}
                    </>
                )}
            </div>
        </div>
    );
}

/** A live quiz the teacher opened for one of the classes: one tap to join (app/arena). */
function OpenArenas() {
    const [rooms, setRooms] = useState<ArenaRoomOpen[]>([]);
    useEffect(() => {
        let live = true;
        const load = () =>
            arenaOpenRooms()
                .then((r) => live && setRooms(r))
                .catch(() => undefined);
        const first = setTimeout(load, 0);
        const t = setInterval(load, 15000);
        return () => {
            live = false;
            clearTimeout(first);
            clearInterval(t);
        };
    }, []);
    return (
        <>
            {rooms.map((r) => (
                <BlockTile key={r.id} href={`/arena?code=${r.code}`} color={TOPIC_BLOCK.love} className="w-full items-center gap-4 p-5">
                    <Swords className="h-9 w-9 shrink-0" />
                    <TileText title="Vào đấu trường" hint={`${r.class} đang chơi quiz từ vựng trên lớp`} />
                </BlockTile>
            ))}
        </>
    );
}

/** Class tests (T3): the ones still to do first, then scores of the ones handed in. */
function ClassTests() {
    const [tests, setTests] = useState<MyTest[]>([]);
    useEffect(() => {
        let live = true;
        const t = setTimeout(() => {
            myTests()
                .then((r) => live && setTests(r))
                .catch(() => undefined);
        }, 0);
        return () => {
            live = false;
            clearTimeout(t);
        };
    }, []);
    const todo = tests.filter((t) => t.status !== 'submitted' && !t.closed);
    const done = tests.filter((t) => t.status === 'submitted').slice(0, 5);
    if (todo.length + done.length === 0) return null;
    return (
        <BlockSection color={TOPIC_BLOCK.food} title="Bài kiểm tra" icon={<ClipboardCheck />} bodyClassName="">
            <ul className="divide-y-[1.5px] divide-line">
                {todo.map((t) => (
                    <li key={t.id} className="flex items-center justify-between gap-3 px-4 py-3.5">
                        <span className="min-w-0">
                            <span className="block text-[17px] font-extrabold leading-tight text-ink" data-prose>{t.title}</span>
                            <span className="mt-0.5 block text-sm text-muted" data-prose>
                                {t.class} · {t.total} câu{t.due_on ? ` · ${dueLabel(t.due_on)}` : ''}
                            </span>
                        </span>
                        <Link href={`/class/test?id=${encodeURIComponent(t.id)}`} className={buttonClass('primary', 'md', 'shrink-0')}>{t.status === 'started' ? 'Làm tiếp' : 'Làm bài'}</Link>
                    </li>
                ))}
                {done.map((t) => (
                    <li key={t.id}>
                        <Link href={`/class/test?id=${encodeURIComponent(t.id)}`} className="flex items-center justify-between gap-3 px-4 py-3">
                            <span className="min-w-0 truncate font-medium text-ink-2">{t.title}</span>
                            <span className="shrink-0 font-extrabold tabular-nums text-ink">
                                {t.correct}/{t.total}
                            </span>
                        </Link>
                    </li>
                ))}
            </ul>
        </BlockSection>
    );
}

function JoinForm({ first, onJoined, onError }: { /** Not in a class yet: joining is the main thing on the page. */ first: boolean; onJoined: () => void; onError: (e: string) => void }) {
    const { profile } = useAuth();
    const [code, setCode] = useState('');
    const [name, setName] = useState(profile?.nickname ?? '');
    const [busy, setBusy] = useState(false);
    const join = async () => {
        if (!code.trim() || !name.trim()) return;
        setBusy(true);
        onError('');
        try {
            const joined = await joinClass(code, name);
            capture(EVENTS.classJoined, { via: 'code' }, { track: 'class', classId: joined.class_id });
            setCode('');
            onJoined();
            void reportNow();
        } catch (e) {
            onError(e instanceof Error ? e.message : String(e));
        } finally {
            setBusy(false);
        }
    };
    return (
        <BlockSection color={TOPIC_BLOCK.money} title={first ? 'Vào lớp bằng mã' : 'Vào thêm lớp'} icon={<School />}>
            <div className="grid gap-2.5 sm:grid-cols-[1fr_1fr_auto]">
                <input value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="Mã lớp" maxLength={6} className={`${fieldClass} h-14 min-w-0 text-center text-2xl font-extrabold tracking-[0.2em] placeholder:text-base placeholder:font-medium placeholder:tracking-normal`} aria-label="Mã lớp" />
                <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Tên hiện trong lớp" maxLength={40} className={`${fieldClass} h-14 min-w-0 text-base font-bold placeholder:font-medium`} aria-label="Tên hiện trong lớp" />
                <Button size="lg" tone={first ? 'primary' : 'secondary'} onClick={() => void join()} disabled={busy || code.trim().length < 6 || !name.trim()}>
                    {busy ? 'Đang vào…' : 'Vào lớp'}
                </Button>
            </div>
            <p className="mt-3 text-sm leading-snug text-muted">Giáo viên sẽ thấy tên bạn, 4 con số Hiểu, Nhớ, Gặp, Dùng, và số lần sai theo từng nhóm âm. Không thấy gì khác: không có bản ghi giọng nói.</p>
            <ClaimForm onClaimed={onJoined} onError={onError} />
        </BlockSection>
    );
}

/** A student the center made (attendance, parent reports) takes their place over with the code the teacher gave. */
function ClaimForm({ onClaimed, onError }: { onClaimed: () => void; onError: (e: string) => void }) {
    const [open, setOpen] = useState(false);
    const [code, setCode] = useState('');
    const [busy, setBusy] = useState(false);
    const [done, setDone] = useState(false);
    if (done) return <p className="mt-3 text-[15px] font-bold text-ink">Xong, lớp của bạn đã hiện ở trên. Điểm danh giáo viên đã ghi vẫn được giữ.</p>;
    if (!open)
        return (
            <button onClick={() => setOpen(true)} className="mt-3 text-sm font-bold text-ink underline underline-offset-4">
                Tôi có mã nhận hồ sơ
            </button>
        );
    const claim = async () => {
        setBusy(true);
        onError('');
        try {
            await claimStudent(code);
            setCode('');
            setDone(true);
            onClaimed();
            void reportNow();
        } catch (e) {
            onError(e instanceof Error ? e.message : String(e));
        } finally {
            setBusy(false);
        }
    };
    return (
        <div className="mt-4 space-y-2.5 border-t-[1.5px] border-line pt-4">
            <p className="text-sm leading-snug text-muted">Trung tâm đã thêm tên bạn vào lớp? Nhập mã 8 ký tự giáo viên đưa để nhận lại chỗ của mình, kèm điểm danh đã ghi.</p>
            <div className="grid gap-2 sm:grid-cols-[1fr_auto]">
                <input value={code} onChange={(e) => setCode(e.target.value.toLowerCase())} placeholder="Mã nhận hồ sơ (8 ký tự)" maxLength={8} className={`${fieldClass} h-12 min-w-0 text-base font-bold tracking-wider placeholder:font-medium placeholder:tracking-normal`} aria-label="Mã nhận hồ sơ" />
                <Button tone="secondary" className="!h-12" onClick={() => void claim()} disabled={busy || code.trim().length < 8}>
                    {busy ? 'Đang nhận…' : 'Nhận hồ sơ'}
                </Button>
            </div>
        </div>
    );
}

function ClassCard({ cls, onLeft }: { cls: ClassInfo; onLeft: () => void }) {
    const router = useRouter();
    const journeys = useLexicaStore((s) => s.journeys);
    const cardProgress = useLexicaStore((s) => s.cardProgress);
    const queueCards = useLexicaStore((s) => s.queueCards);
    const [board, setBoard] = useState<LeaderRow[] | null>(null);
    const mine = assignedCounts(journeys, cls, cardProgress);
    const lessons = cls.assignments.filter((a) => a.app === 'lexica').map((a) => ({ a, words: lessonOf(a) }));
    const branch = lexicaModule.parseSettings(cls.settings.lexica).branch;

    useEffect(() => {
        leaderboard(cls.id)
            .then(setBoard)
            .catch(() => setBoard([]));
    }, [cls.id]);

    const learnNow = () => {
        queueCards(lessons.flatMap((l) => l.words.card_ids));
        router.push('/today');
    };

    return (
        <section data-testid="class-card" className="lx-hard overflow-hidden rounded-[28px] bg-surface">
            <div className="flex items-start justify-between gap-3 border-b-2 border-[var(--outline)] p-5 text-[var(--on-block)]" style={{ background: TOPIC_BLOCK.study }}>
                <div className="min-w-0">
                    <h2 className="break-words text-[28px] font-extrabold leading-[1.05] tracking-[-0.04em]" data-prose>{cls.name}</h2>
                    <p className="mt-1.5 text-[15px] font-medium">
                        {BRANCH_LABEL[branch]} · {cls.members} học viên
                    </p>
                </div>
                <button
                    onClick={() => {
                        if (window.confirm(`Rời lớp ${cls.name}? Giáo viên sẽ không thấy tiến độ của bạn nữa.`)) void leaveClass(cls.id).then(() => {
                            capture(EVENTS.classLeft, {}, { track: 'class', classId: cls.id });
                            onLeft();
                        });
                    }}
                    className="-m-2 flex shrink-0 items-center gap-1 p-2 text-sm font-bold"
                >
                    <LogOut className="h-4 w-4" /> Rời lớp
                </button>
            </div>

            {lessons.length > 0 && (
                <div className="p-4">
                    <div className="flex overflow-hidden rounded-[18px] border-2 border-[var(--outline)] text-[var(--on-block)]">
                        {STEPS.map((k, i) => (
                            <span key={k} className={`min-w-0 flex-1 py-2 text-center ${i > 0 ? 'border-l-2 border-[var(--outline)]' : ''}`} style={{ background: STEP_COLOR[k] }}>
                                <b className="block text-2xl font-extrabold leading-tight tabular-nums">{mine[k] ?? 0}</b>
                                <span className="text-sm font-bold">{STEP_LABEL[k]}</span>
                            </span>
                        ))}
                    </div>
                    <p className="mt-2 text-sm text-muted">Trên {mine.total} từ lớp giao.</p>
                    <Button size="lg" onClick={learnNow} className="mt-3 w-full">
                        Học từ của lớp
                    </Button>
                    <ul className="mt-4 divide-y-[1.5px] divide-line border-t-[1.5px] border-line">
                        {lessons.slice(0, 5).map(({ a, words }) => (
                            <li key={a.id} className="py-3">
                                <p className="flex items-start justify-between gap-3">
                                    <span className="min-w-0 font-extrabold leading-snug text-ink">{a.title}</span>
                                    {a.due_on && (
                                        <span className={`shrink-0 whitespace-nowrap rounded-full border-[1.5px] border-[var(--outline)] px-2.5 py-0.5 text-[13px] font-bold ${daysUntil(a.due_on) <= 1 ? 'text-[var(--on-block)]' : 'text-ink'}`} style={daysUntil(a.due_on) <= 1 ? { background: BRAND.gold } : undefined}>
                                            {dueLabel(a.due_on)}
                                        </span>
                                    )}
                                </p>
                                <p lang="en" className="mt-0.5 text-sm leading-snug text-muted">{words.card_ids.map((id) => getCard(id)?.word.toLowerCase()).filter(Boolean).slice(0, 6).join(', ')}{words.card_ids.length > 6 ? '…' : ''}</p>
                            </li>
                        ))}
                    </ul>
                </div>
            )}

            {board && board.length > 0 && (
                <div className="border-t-2 border-[var(--outline)] p-4">
                    <h3 className="flex items-center gap-2 text-lg font-extrabold tracking-[-0.02em] text-ink">
                        <Trophy className="h-5 w-5" /> Xếp hạng theo từ Dùng
                    </h3>
                    <ol className="mt-2.5 space-y-1.5">
                        {board.slice(0, 10).map((r, i) => (
                            <li key={`${r.name}-${i}`} className={`flex items-center gap-2.5 rounded-2xl px-3 py-2 ${i === 0 ? 'border-2 border-[var(--outline)] text-[var(--on-block)]' : r.me ? 'border-2 border-[var(--outline)] text-ink' : 'text-ink'}`} style={i === 0 ? { background: BRAND.gold } : undefined}>
                                <span className="w-5 text-center font-extrabold tabular-nums">{i + 1}</span>
                                <span className="min-w-0 flex-1 truncate font-bold">
                                    {r.name}
                                    {r.me ? ' (bạn)' : ''}
                                </span>
                                {i === 0 && <Crown className="h-5 w-5" />}
                                <span className="shrink-0 font-extrabold tabular-nums">{dungFromScore(r.score)}</span>
                            </li>
                        ))}
                    </ol>
                </div>
            )}
        </section>
    );
}
