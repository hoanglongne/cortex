'use client';

import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, Languages, Pause, Plus, SlidersHorizontal, Volume2, X } from 'lucide-react';
import { useLexicaStore } from '../store/lexicaStore';
import { getCard } from '../lib/content/repository';
import { splitByWords, wordCount, type Passage, type PassageQuestion } from '../lib/content/passages';
import { finishLine, finishPassage } from '../lib/engagement/reading';
import { isOwned, topicOf } from '../lib/engagement/collection';
import { localDate } from '../lib/engagement/ghost';
import { AudioService } from '../lib/audio/AudioService';
import { speechChunks } from '../lib/audio/speechChunks';
import { levelDef } from '../lib/levels';
import { parseTurns } from '../lib/content/dialogue';
import { usesWord } from '../lib/journey/outside';
import DialogueScene, { bubbleClass, SpeakerName } from './DialogueScene';
import BackLink from './BackLink';
import { Emblem } from './brand/Emblem';
import { Button, buttonClass, Chip, Option } from './ui';
import { TOPIC_BLOCK } from '../lib/brand';
import { passageColor } from '../lib/content/passageColor';
import { DialParagraph, DialSheet, DialSlider, useDialParagraphs, useDialRank, useDialSeen, useDialSheet } from './DialText';
import { useDialLevel } from '../lib/dial/level';

/** Reading speeds for "Nghe cả đoạn". */
const RATES = { slow: 0.65, normal: 0.9 } as const;

/**
 * One passage to read (docs/LEXICA_FEEDBACK_TASKS.md T7). Finishing it is a
 * light review of the known words and Gặp for every understood word in it.
 * The /read/[id] page and the Đọc stage of the Today session use it.
 */
export default function PassageReader({ passage, onDone }: { passage: Passage; onDone?: () => void }) {
    const progress = useLexicaStore((s) => s.cardProgress);
    const queued = useLexicaStore((s) => s.queuedCardIds);
    const queueCards = useLexicaStore((s) => s.queueCards);
    const lightReview = useLexicaStore((s) => s.lightReview);
    const markMet = useLexicaStore((s) => s.markMet);
    const recordSpeak = useLexicaStore((s) => s.recordSpeak);
    const [showTranslation, setShowTranslation] = useState(false);
    // Blend (docs/LEXICA_WOW_PLAN.md §2): read the Vietnamese translation with
    // words swapped to English; at 100 % it becomes the English original.
    const [dialOn, setDialOn] = useState(false);
    const [dialLevel, setDialLevel] = useDialLevel();
    const dialSheet = useDialSheet();
    const [rate, setRate] = useState<keyof typeof RATES>('slow');
    const [speaking, setSpeaking] = useState(false);
    const [selected, setSelected] = useState<string | null>(null);
    const [added, setAdded] = useState<string[]>([]);
    const [result, setResult] = useState<{ reviewed: number } | null>(null);
    const scrolled = useRef(false);
    const endRef = useRef<HTMLDivElement>(null);

    const targets = useMemo(
        () =>
            [...passage.newWords, ...passage.words]
                .map((cardId) => ({ id: cardId, word: getCard(cardId)?.word ?? '' }))
                .filter((t) => t.word),
        [passage],
    );
    // A dialogue is one line per turn ("Linh: ..."); a passage is paragraphs split by blank lines.
    const dialogue = passage.kind === 'dialogue';
    const split = (t: string) => (dialogue ? t.split(/\n+/) : t.split(/\n\s*\n/));
    const turns = dialogue ? split(passage.text).map(speakerOf) : [];
    const paragraphs = dialogue ? turns.map((t) => t.line) : split(passage.text);
    const translation = dialogue ? split(passage.translation).map((t) => speakerOf(t).line) : split(passage.translation);
    // A dialogue opens as a scene, turn by turn; "Cả bài" is the whole text at once.
    const [view, setView] = useState<'scene' | 'roleplay' | 'all'>(dialogue ? 'scene' : 'all');
    // The passage's new words first, then words due for review, then other learned words.
    const dialRankAll = useDialRank();
    const dialPriority = useMemo(() => {
        const m = new Map<string, number>();
        for (const id of passage.newWords) m.set(id, -1);
        for (const [id, r] of dialRankAll) if (!m.has(id)) m.set(id, r);
        return m;
    }, [passage.newWords, dialRankAll]);
    const dial = useDialParagraphs(translation, dialLevel, dialPriority, Infinity, dialSheet.hidden);
    const dialRef = useRef<HTMLElement>(null);
    useDialSeen(dialRef, dialOn);
    const [sceneDone, setSceneDone] = useState(false);
    const scenes = useMemo(() => (dialogue ? parseTurns(passage.text, passage.translation) : []), [dialogue, passage]);
    const whole = view === 'all';
    const wholeRef = useRef(whole);
    useEffect(() => {
        wholeRef.current = whole;
    }, [whole]);

    const finish = () => {
        if (result) return;
        const ids = finishPassage(passage, useLexicaStore.getState().cardProgress, localDate());
        lightReview(ids);
        // Gặp: every word of the deck the learner already understood, seen here in English.
        markMet(targets.map((t) => t.id));
        setResult({ reviewed: ids.length });
        AudioService.stop();
        setSpeaking(false);
    };

    // Reaching the end by scrolling counts as reading it; a passage that fits
    // on one screen is finished with the button instead.
    useEffect(() => {
        const onScroll = () => {
            if (window.scrollY > 40) scrolled.current = true;
        };
        window.addEventListener('scroll', onScroll, { passive: true });
        const el = endRef.current;
        const io = el
            ? new IntersectionObserver((entries) => {
                  // In a scene, the end of the page moves as turns appear: the scene finishes it.
                  if (entries.some((e) => e.isIntersecting) && scrolled.current && wholeRef.current) finish();
              })
            : null;
        if (el && io) io.observe(el);
        return () => {
            window.removeEventListener('scroll', onScroll);
            io?.disconnect();
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps -- one observer per passage
    }, []);

    useEffect(() => () => AudioService.stop(), []);

    const listen = () => {
        if (speaking) {
            AudioService.stop();
            setSpeaking(false);
            return;
        }
        // Short parts, one after another: the first starts in seconds instead of waiting for the whole text
        void AudioService.playSequence(speechChunks(paragraphs), RATES[rate], () => setSpeaking(false));
        setSpeaking(true);
    };

    // The mark after a word (a comma, a full stop) stays on its line: a button lets the text break right after it.
    const renderLine = (para: string) => {
        const segs = splitByWords(para, targets);
        const markOf = (k: number) => (segs[k]?.cardId ? '' : (/^[^\s\p{L}\p{N}]+/u.exec(segs[k]?.text ?? '')?.[0] ?? ''));
        return segs.map((seg, j) =>
            seg.cardId ? (
                <span key={j} className="whitespace-nowrap">
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            setSelected(seg.cardId!);
                        }}
                        data-word={seg.cardId}
                        className={isOwned(progress[seg.cardId]) ? 'underline decoration-ink/40 decoration-2 underline-offset-4 hover:decoration-ink' : 'rounded-md border-[1.5px] border-[var(--on-block)] px-1 font-bold leading-snug text-[var(--on-block)]'}
                        style={isOwned(progress[seg.cardId]) ? undefined : { background: color }}
                    >
                        {seg.text}
                    </button>
                    {markOf(j + 1)}
                </span>
            ) : (
                <span key={j}>{j > 0 && segs[j - 1].cardId ? seg.text.slice(markOf(j).length) : seg.text}</span>
            ),
        );
    };

    const color = passageColor(passage.topic);
    const minutes = Math.max(1, Math.round(wordCount(passage.text) / 120));

    const articleClass = `mt-3 ${dialogue ? 'space-y-3' : 'lx-soft space-y-5 rounded-[24px] bg-surface p-5'}`;

    const add = (cardId: string) => {
        if (queueCards([cardId]) > 0) setAdded((a) => [...a, cardId]);
    };

    return (
        <div className={onDone ? '' : 'min-h-screen bg-bg px-4 py-8'}>
            <div className="max-w-2xl mx-auto">
                <header className="lx-hard rounded-[28px] p-5 text-[var(--on-block)]" style={{ background: color }}>
                    {!onDone && <BackLink fallback="/read" label="Đọc" className="-m-2 mb-2 p-2 text-sm font-bold" />}
                    <h1 className="text-[30px] font-extrabold leading-[1.05] tracking-[-0.04em]" data-prose>{passage.title}</h1>
                    <p className="mt-2.5 text-[15px] font-medium">
                        {levelDef(passage.level).label} · {dialogue ? 'Hội thoại' : passage.topic} · {minutes} phút
                    </p>
                </header>

                {dialogue && (
                    <div className="lx-soft mt-4 grid grid-cols-3 gap-1 rounded-2xl bg-surface p-1" role="tablist" aria-label="Cách đọc hội thoại">
                        {(
                            [
                                ['scene', 'Từng lượt'],
                                ['roleplay', 'Đóng vai'],
                                ['all', 'Cả bài'],
                            ] as const
                        ).map(([id, label]) => (
                            <button
                                key={id}
                                role="tab"
                                aria-selected={view === id}
                                onClick={() => {
                                    AudioService.stop();
                                    setView(id);
                                }}
                                className={`h-10 whitespace-nowrap rounded-xl text-[15px] font-bold ${view === id ? 'bg-ink text-bg' : 'text-ink-2'}`}
                            >
                                {label}
                            </button>
                        ))}
                    </div>
                )}

                {whole && (
                    <div className="mt-4 space-y-2.5">
                        <div className="flex gap-2">
                            <Button tone="secondary" onClick={listen} className="min-w-0 flex-1">
                                {speaking ? <Pause className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
                                {speaking ? 'Dừng' : 'Nghe cả đoạn'}
                            </Button>
                            <div className="lx-soft flex shrink-0 gap-0.5 rounded-2xl bg-surface p-1" role="radiogroup" aria-label="Tốc độ đọc">
                                {(['slow', 'normal'] as const).map((r) => (
                                    <button key={r} role="radio" aria-checked={rate === r} onClick={() => setRate(r)} className={`h-full whitespace-nowrap rounded-xl px-3 text-sm font-bold ${rate === r ? 'bg-ink text-bg' : 'text-ink-2'}`}>
                                        {r === 'slow' ? 'Chậm' : 'Vừa'}
                                    </button>
                                ))}
                            </div>
                        </div>
                        <div className="flex gap-2">
                            <Chip on={showTranslation} onClick={() => setShowTranslation(!showTranslation)} className="flex h-10 items-center gap-1.5">
                                <Languages className="h-4 w-4" /> Nghĩa tiếng Việt
                            </Chip>
                            <Chip on={dialOn} onClick={() => { setDialOn(!dialOn); dialSheet.close(); }} className="flex h-10 items-center gap-1.5">
                                <SlidersHorizontal className="h-4 w-4" /> Blend
                            </Chip>
                        </div>
                    </div>
                )}

                <p className="mt-4 px-1 text-sm text-muted">
                    <span className="rounded-md border-[1.5px] border-[var(--on-block)] px-1 font-bold text-[var(--on-block)]" style={{ background: color }}>Từ mới</span>
                    {' · '}
                    <span className="underline decoration-ink/40 decoration-2 underline-offset-4">từ đã học</span> · bấm vào từ để xem nghĩa
                </p>

                {whole && dialOn ? (
                <section className="mt-4">
                    <div className="lx-soft rounded-[20px] bg-surface px-4 py-3">
                        <DialSlider level={dialLevel} onChange={setDialLevel} total={dialLevel < 100 ? dial.total : undefined} />
                        <p className="mt-1 text-xs text-subtle">0% là tiếng Việt, 100% là nguyên bản tiếng Anh.</p>
                    </div>
                    <article ref={dialRef} data-testid="passage-dial" className={articleClass}>
                        {paragraphs.map((para, i) => (
                            <div key={i} className={dialogue ? bubbleClass(turns[i].speaker === turns[0].speaker) : ''}>
                                {dialogue && turns[i].speaker && <SpeakerName name={turns[i].speaker!} color={turns[i].speaker === turns[0].speaker ? color : undefined} />}
                                <p className="text-[19px] leading-[1.7] text-ink">
                                    {dialLevel === 100 || !translation[i]
                                        ? renderLine(para)
                                        : <DialParagraph text={translation[i]} hits={dial.hits[i] ?? []} shown={dial.shown[i] ?? []} onOpen={dialSheet.setOpen} />}
                                </p>
                            </div>
                        ))}
                    </article>
                    <DialSheet hit={dialSheet.open} onClose={dialSheet.close} effect={dialSheet.effect} onKnown={dialSheet.onKnown} onVote={dialSheet.onVote} />
                </section>
                ) : whole ? (
                <article data-testid="passage-text" className={articleClass}>
                    {paragraphs.map((para, i) => (
                        <div key={i} className={dialogue ? bubbleClass(turns[i].speaker === turns[0].speaker) : ''}>
                            {dialogue && turns[i].speaker && <SpeakerName name={turns[i].speaker!} color={turns[i].speaker === turns[0].speaker ? color : undefined} />}
                            <p className="text-[19px] leading-[1.7] text-ink">{renderLine(para)}</p>
                            {showTranslation && translation[i] && <p className="mt-2 border-l-[3px] border-line-strong pl-3 text-[15px] leading-relaxed text-muted">{translation[i]}</p>}
                        </div>
                    ))}
                </article>
                ) : (
                    <div className="mt-4">
                        <DialogueScene
                            key={view}
                            turns={scenes}
                            color={color}
                            mode={view}
                            renderLine={renderLine}
                            onComplete={() => setSceneDone(true)}
                            onSaid={(line) => {
                                // Said clearly in role-play: the words of the passage in that line count as said (Dùng).
                                for (const t of targets) if (usesWord(line, t.word)) recordSpeak(t.id, 'clear');
                            }}
                        />
                    </div>
                )}

                <div ref={endRef} className="h-px" />

                {!result && !whole && !sceneDone ? null : !result ? (
                    <Button size="lg" onClick={finish} className="mt-6 w-full">
                        <Check className="h-5 w-5" /> Đọc xong
                    </Button>
                ) : (
                    <FinishCard reviewed={result.reviewed} added={added.length} questions={passage.questions ?? []} onDone={onDone} />
                )}
            </div>

            <AnimatePresence>
                {selected && (
                    <WordSheet
                        cardId={selected}
                        known={isOwned(progress[selected])}
                        queued={queued.includes(selected) || added.includes(selected) || Boolean(progress[selected])}
                        onAdd={() => add(selected)}
                        onClose={() => setSelected(null)}
                    />
                )}
            </AnimatePresence>
        </div>
    );
}

/** The mini card for a tapped word, with "Thêm vào phiên học". */
function WordSheet({ cardId, known, queued, onAdd, onClose }: { cardId: string; known: boolean; queued: boolean; onAdd: () => void; onClose: () => void }) {
    const card = getCard(cardId);
    if (!card) return null;
    return (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4" onClick={onClose}>
            <div className="absolute inset-0 bg-black/50" />
            <motion.div
                role="dialog"
                aria-label={card.word}
                initial={{ y: 40, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 40, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
                className="lx-hard relative w-full max-w-md overflow-hidden rounded-[28px] bg-surface"
            >
                <div className="flex items-end justify-between gap-3 border-b-2 border-[var(--outline)] p-5 text-[var(--on-block)]" style={{ background: TOPIC_BLOCK[topicOf(card)] }}>
                    <div className="min-w-0">
                        <p className="break-words text-[34px] font-extrabold lowercase leading-none tracking-[-0.04em]" lang="en">{card.word}</p>
                        {card.ipa && <p className="mt-2 text-[15px] font-medium">/{card.ipa}/</p>}
                    </div>
                    <button onClick={() => void AudioService.play(card.id, 'word')} className="lx-hard lx-press flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white" aria-label={`Nghe ${card.word}`}>
                        <Volume2 className="h-5 w-5" />
                    </button>
                </div>
                <button onClick={onClose} className="absolute right-3 top-3 p-1 text-[var(--on-block)]" aria-label="Đóng">
                    <X className="h-5 w-5 stroke-[2.6]" />
                </button>
                <div className="p-5">
                <p className="text-lg font-bold leading-snug text-ink">{card.translationHint}</p>
                {card.collocations && card.collocations.length > 0 && <p className="mt-1.5 text-[15px] text-ink-2">Hay đi với: {card.collocations.join(' · ')}</p>}
                <div className="mt-4">
                    {known ? (
                        <p className="text-sm text-muted">Bạn đã học từ này. Đọc xong đoạn này sẽ tính một lượt ôn.</p>
                    ) : queued ? (
                        <p className="flex items-center gap-2 font-bold text-ink">
                            <Check className="h-5 w-5" /> Đã thêm vào phiên học tới
                        </p>
                    ) : (
                        <Button onClick={onAdd} className="w-full">
                            <Plus className="h-5 w-5" /> Thêm vào phiên học
                        </Button>
                    )}
                </div>
                </div>
            </motion.div>
        </div>
    );
}

function FinishCard({ reviewed, added, questions, onDone }: { reviewed: number; added: number; questions: PassageQuestion[]; onDone?: () => void }) {
    return (
        <motion.div data-testid="read-finish" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-6 space-y-4">
            <div className="lx-hard flex items-center justify-between gap-3 rounded-[28px] p-5 text-[var(--on-block)]" style={{ background: TOPIC_BLOCK.people }}>
                <div className="min-w-0">
                    <p className="text-[30px] font-extrabold leading-none tracking-[-0.04em]">Xong một bài!</p>
                    <p className="mt-2 text-[15px] font-medium leading-snug" data-prose>{finishLine(reviewed, added)}</p>
                </div>
                <Emblem pose="dung" className="h-24 w-24 shrink-0" />
            </div>
            {questions.length > 0 && (
                <div className="lx-soft space-y-5 rounded-[24px] bg-surface p-5">
                    <p className="text-sm text-muted">Hai câu hỏi nhanh, không bắt buộc:</p>
                    {questions.map((q) => (
                        <Question key={q.question} q={q} />
                    ))}
                </div>
            )}
            {onDone ? (
                <Button size="lg" data-testid="stage-next" onClick={onDone} className="w-full">
                    Tiếp tục →
                </Button>
            ) : (
                <div className="grid grid-cols-2 gap-2.5">
                    <Link href="/read" className={buttonClass('primary')}>Đọc đoạn khác</Link>
                    <Link href="/" className={buttonClass('secondary')}>Học tiếp</Link>
                </div>
            )}
        </motion.div>
    );
}

function Question({ q }: { q: PassageQuestion }) {
    const [picked, setPicked] = useState<number | null>(null);
    return (
        <div>
            <p className="font-extrabold leading-snug text-ink">{q.question}</p>
            <div className="mt-2.5 space-y-2">
                {q.options.map((o, i) => (
                    <Option key={o} disabled={picked !== null} onClick={() => setPicked(i)} state={picked === null ? 'idle' : i === q.answer ? 'right' : i === picked ? 'wrong' : 'faded'}>
                        {o}
                    </Option>
                ))}
            </div>
        </div>
    );
}

/** "Linh: An iced latte..." → speaker and line; a line with no speaker keeps its text. */
function speakerOf(line: string): { speaker: string | null; line: string } {
    const m = /^([^:]{1,24}):\s*(.*)$/.exec(line.trim());
    return m ? { speaker: m[1], line: m[2] } : { speaker: null, line: line.trim() };
}
