'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { popIn } from '../lib/motion';
import { ArrowRight, BookOpen, Flame, Hammer, LayoutGrid, Mic, PenLine, Sparkles, Swords } from 'lucide-react';
import { getCard, getPassages, sameWordIds } from '../lib/content/repository';
import { passageWith, readPassages } from '../lib/engagement/reading';
import { canOffer, pickCandidate } from '../lib/engagement/mySentence';
import { STATE_LABEL, type SessionState } from '../lib/engagement/session';
import { useLexicaStore } from '../store/lexicaStore';
import MySentencePanel from './MySentencePanel';
import { Emblem } from './brand/Emblem';
import { TOPIC_BLOCK } from '../lib/brand';

/**
 * End of a 10-card session: what moved, and a reason to do one more.
 * Sits where the card was, same size, so nothing else on the page shifts.
 */
export default function SessionRecap({
    session,
    readyToMint,
    nearest,
    teasers,
    onContinue,
    continueLabel,
}: {
    session: SessionState;
    readyToMint: number;
    nearest: { label: string; missing: number } | null;
    teasers: string[];
    onContinue: () => void;
    /** Set inside the Today session ("Tiếp: Đọc"); the side links are hidden there. */
    continueLabel?: string;
}) {
    // "Câu của bạn": one optional offer, on a word remembered in this session.
    const mySentences = useLexicaStore((st) => st.mySentences);
    const prompt = useLexicaStore((st) => st.mySentencePrompt);
    const setMySentence = useLexicaStore((st) => st.setMySentence);
    const skipMySentence = useLexicaStore((st) => st.skipMySentence);
    // Chosen once, so saving does not swap in another word.
    const [candidateId] = useState(() => (canOffer(prompt) ? pickCandidate(session.remembered ?? [], mySentences, getCard) : null));
    const [offer, setOffer] = useState<'idle' | 'open' | 'saved' | 'hidden'>('idle');
    const candidate = candidateId ? getCard(candidateId) : undefined;
    // "Đọc": a passage with one of the words remembered just now.
    const [passage] = useState(() => passageWith(getPassages(), [...(session.remembered ?? []), ...session.newCards].flatMap(sameWordIds), typeof window === 'undefined' ? new Set() : readPassages()));
    const later = () => {
        skipMySentence();
        setOffer('hidden');
    };

    const dust = session.lucky.filter((l) => l.item === 'dust').reduce((n, l) => n + l.amount, 0);
    const boxes = session.lucky.filter((l) => l.item === 'box').reduce((n, l) => n + l.amount, 0);

    return (
        <motion.div
            {...popIn}
            className="absolute z-[200] w-full top-1/2 -translate-y-1/2 px-2 sm:px-4"
        >
            <div className="lx-hard h-[460px] overflow-hidden rounded-[26px] bg-surface flex flex-col">
                <div className="relative shrink-0 border-b-2 border-[var(--outline)] p-5 pb-4 text-[var(--on-block)]" style={{ background: TOPIC_BLOCK.people }}>
                <p className="text-[34px] font-extrabold leading-none tracking-[-0.045em]">Xong phiên</p>
                <Emblem pose={session.known * 2 >= session.count ? 'dung' : 'nghi'} className="pointer-events-none absolute right-4 top-1 h-20 w-20" />

                {session.known > 0 ? (
                    <div className="relative mt-7 grid grid-cols-3 gap-2">
                        <Stat label="Đã nhớ" value={`${session.known}/${session.count}`} />
                        <Stat label="Từ mới" value={`+${session.newCards.length}`} />
                        <Stat label="Combo" value={`×${session.maxCombo}`} icon={session.maxCombo >= 5 ? <Flame className="w-4 h-4" /> : null} />
                    </div>
                ) : (
                    // Nothing remembered yet: what was met, not a row of zeros
                    <div className="relative mt-7 grid">
                        <Stat label="Đã gặp" value={`${session.count} từ`} />
                    </div>
                )}
                </div>

                <div className="space-y-1.5 text-[15px] overflow-y-auto min-h-0 flex-1 px-5 pt-3">
                    {candidate && offer === 'open' && (
                        <MySentencePanel
                            card={candidate}
                            onSave={(text, kind) => {
                                setMySentence(candidate.id, text, kind);
                                setOffer('saved');
                            }}
                            onLater={later}
                        />
                    )}
                    {candidate && offer === 'idle' && (
                        <div className="flex items-center gap-2 rounded-xl px-3 py-2 mb-1 lx-soft bg-surface-2">
                            <PenLine className="w-4 h-4 text-accent shrink-0" />
                            <p className="flex-1 text-ink">
                                Gắn <span className="font-bold lowercase">{candidate.word}</span> với đời bạn?
                            </p>
                            <button type="button" onClick={() => setOffer('open')} className="text-xs font-bold text-accent hover:underline">
                                Chọn câu
                            </button>
                            <button type="button" onClick={later} className="font-mono text-[11px] text-muted hover:text-ink">
                                Để sau
                            </button>
                        </div>
                    )}
                    {candidate && offer === 'saved' && (
                        <p className="flex items-center gap-2 text-accent mb-1">
                            <PenLine className="w-4 h-4" />
                            Đã lưu. Lần sau gặp <span className="font-bold lowercase">{candidate.word}</span>, bạn sẽ thấy câu của mình.
                        </p>
                    )}
                    {continueLabel && (
                        <div data-testid="learn-recap">
                            {session.newCards.length > 0 ? (
                                <>
                                    <p className="text-ink">{session.newCards.length} từ mới tới bước Hiểu:</p>
                                    <p className="mt-1 text-ink-2 lowercase">{session.newCards.map((id) => getCard(id)?.word ?? id).join(' · ')}</p>
                                    <p className="mt-3 text-xs text-muted">Vài ngày nữa ôn đúng hai lần là chúng lên Nhớ.</p>
                                </>
                            ) : (
                                <>
                                    <p className="text-ink">Bạn vừa gặp:</p>
                                    <p className="mt-1 text-ink-2 lowercase">{(session.missed ?? []).map((id) => getCard(id)?.word ?? id).join(' · ')}</p>
                                    <p className="mt-3 text-sm text-muted">Ít ai nhớ ngay lần đầu. Các từ này sẽ quay lại, gặp thêm một lần là quen dần.</p>
                                </>
                            )}
                        </div>
                    )}
                    {!continueLabel && session.known === 0 && <p className="text-ink-2">Chưa nhớ từ nào cũng không sao. Các từ này sẽ quay lại để bạn gặp thêm lần nữa.</p>}
                    {offer !== 'open' && !continueLabel && (
                        <>
                            {session.levelUps.slice(0, 4).map((l) => (
                                <p key={l.cardId} className="flex items-center gap-2 text-ink-2">
                                    <span className="font-bold text-ink lowercase">{getCard(l.cardId)?.word ?? l.cardId}</span>
                                    <span className="font-mono text-[11px] text-muted">→ {STATE_LABEL[l.to]}</span>
                                </p>
                            ))}
                            {session.levelUps.length > 4 && (
                                <p className="font-mono text-[11px] text-muted">+{session.levelUps.length - 4} thẻ lên hạng khác</p>
                            )}
                            {session.hardBeaten.length > 0 && (
                                <p className="flex items-center gap-2 text-ink">
                                    <Swords className="w-4 h-4 text-warning" />
                                    Hạ được từ khó: <span className="font-bold lowercase">{session.hardBeaten.map((id) => getCard(id)?.word ?? id).join(', ')}</span>
                                </p>
                            )}
                            {(dust > 0 || boxes > 0) && (
                                <p className="flex items-center gap-2 text-accent">
                                    <Sparkles className="w-4 h-4" />
                                    Thẻ may mắn: {[dust > 0 && `+${dust} Bụi`, boxes > 0 && `+${boxes} Hộp`].filter(Boolean).join(' · ')}
                                </p>
                            )}
                            {readyToMint > 0 && (
                                <Link href="/learned?view=album" className="flex items-center gap-2 text-ink hover:text-accent">
                                    <Hammer className="w-4 h-4 text-accent" />
                                    {readyToMint} thẻ sẵn sàng đúc
                                </Link>
                            )}
                            {nearest && (
                                <p className="flex items-center gap-2 text-ink-2">
                                    <LayoutGrid className="w-4 h-4 text-muted" />
                                    Còn {nearest.missing} từ là đủ bộ {nearest.label}
                                </p>
                            )}
                            {(session.newCards.length > 0 || (session.remembered ?? []).length > 0) && (
                                <Link href="/speak" className="flex items-center gap-2 text-ink hover:text-accent">
                                    <Mic className="w-4 h-4 text-muted" />
                                    Luyện nói các từ vừa học (2 phút)
                                </Link>
                            )}
                            {passage && (
                                <Link href={`/read/view?id=${encodeURIComponent(passage.id)}`} className="flex items-center gap-2 text-ink hover:text-accent">
                                    <BookOpen className="w-4 h-4 text-muted" />
                                    Đọc một đoạn có từ bạn vừa học
                                </Link>
                            )}
                        </>
                    )}
                </div>

                <div className="px-5 pb-5 pt-3 space-y-2">
                    {teasers.map((t) => (
                        <p key={t} className="font-mono text-[11px] text-accent">
                            {t}
                        </p>
                    ))}
                    <button
                        onClick={onContinue}
                        className="lx-hard lx-press w-full h-12 rounded-xl bg-accent hover:bg-accent-strong text-on-accent font-extrabold flex items-center justify-center gap-2 active:scale-[0.98] transition"
                    >
                        {continueLabel ?? 'Thêm 10 thẻ nữa'} <ArrowRight className="w-4 h-4" />
                    </button>
                    {!continueLabel && (
                        <Link href="/learned?view=album" className="block text-center font-mono text-[11px] text-muted hover:text-ink py-1">
                            Xem Album
                        </Link>
                    )}
                </div>
            </div>
        </motion.div>
    );
}

function Stat({ label, value, icon }: { label: string; value: string; icon?: React.ReactNode }) {
    return (
        <div className="rounded-[14px] border-2 border-[var(--on-block)] bg-white px-2.5 py-1.5">
            <p className="text-[13px] font-medium">{label}</p>
            <p className="text-[22px] font-extrabold leading-tight tracking-[-0.03em] flex items-center gap-1">
                {value}
                {icon}
            </p>
        </div>
    );
}
