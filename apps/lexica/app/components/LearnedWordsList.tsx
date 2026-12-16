'use client';

import { FanCards } from './brand/Art';
import { useMemo, useCallback, useState, useEffect } from 'react';
import {
    Sprout,
    Leaf,
    Sparkles,
    Trophy,
    Volume2,
    ChevronRight,
    X,
    FlaskConical,
    Scissors,
    TrendingUp,
    Search,
} from 'lucide-react';
import { useLexicaStore } from '../store/lexicaStore';
import { getCard, getCardByWord } from '../lib/content/repository';
import {
    filterRows,
    sortRows,
    STATE_ORDER,
    summarize,
    toRows,
    type FilterKey,
    type SortKey,
    type StateKey,
} from '../lib/journey/wordList';
import { AudioService } from '../lib/audio/AudioService';
import { type VocabCardData as BaseCardData } from '../types/vocab';
import { type UserCardProgress } from '../lib/eloAlgorithm';
import SurgeryLab from './SurgeryLab';
import UpgradeLab from './UpgradeLab';
import { AnimatePresence } from 'framer-motion';
import { StepDots } from './StepNumbers';
import { EmptyState } from './ui';

type CardWithProgress = Omit<BaseCardData, 'state'> & {
    progress?: UserCardProgress;
};

const PAGE_SIZE = 30;
const SORTS: { id: SortKey; label: string }[] = [
    { id: 'recent', label: 'Mới học' },
    { id: 'az', label: 'A đến Z' },
    { id: 'weak', label: 'Yếu nhất' },
    { id: 'due', label: 'Sắp đến hạn ôn' },
];

const STATE_ICON = {
    seed: Sprout,
    sprout: Leaf,
    gold: Sparkles,
    mastered: Trophy,
} as const;
const STATE_COLOR = {
    seed: 'text-muted',
    sprout: 'text-accent',
    gold: 'text-accent',
    mastered: 'text-warning',
} as const;
const BAR_COLOR = {
    seed: 'bg-subtle',
    sprout: 'bg-accent/60',
    gold: 'bg-accent',
    mastered: 'bg-warning',
} as const;
const STATE_LABEL = {
    seed: 'Mầm non',
    sprout: 'Đang nhớ',
    gold: 'Thuộc tốt',
    mastered: 'Thành thạo',
} as const;
const LEVEL_LABEL: Record<string, string> = {
    beginner: 'Cơ bản',
    intermediate: 'Trung cấp',
    advanced: 'Nâng cao',
    expert: 'Chuyên gia',
};
const LEVEL_COLOR: Record<string, string> = {
    beginner: 'bg-surface text-muted border-line',
    intermediate: 'lx-soft bg-surface-2',
    advanced: 'lx-soft bg-surface-2',
    expert: 'lx-soft bg-surface-2',
};

function formatNextReviewFull(nextReviewAt?: number, isMastered?: boolean) {
    if (isMastered) return 'Đã thành thạo';
    if (!nextReviewAt) return 'Chưa có lịch ôn';
    const nextReviewDate = new Date(nextReviewAt);
    const now = new Date();
    if (nextReviewAt <= now.getTime()) return 'Cần ôn ngay hôm nay';
    if (nextReviewDate.toDateString() === now.toDateString()) {
        return `Ôn lại lúc ${nextReviewDate.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}`;
    }
    return `Ôn lại ${nextReviewDate.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' })}`;
}

function formatNextReview(nextReviewAt?: number, isMastered?: boolean) {
    if (isMastered) return 'Đã thuộc';
    if (!nextReviewAt) return 'Chưa có lịch ôn';
    const nextReviewDate = new Date(nextReviewAt);
    const now = new Date();
    if (nextReviewAt <= now.getTime()) return 'Hôm nay';
    if (nextReviewDate.toDateString() === now.toDateString()) {
        return nextReviewDate.toLocaleTimeString('vi-VN', {
            hour: '2-digit',
            minute: '2-digit',
        });
    }
    return nextReviewDate.toLocaleDateString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
    });
}

function highlightWord(sentence: string, word: string) {
    const regex = new RegExp(`(${word})`, 'gi');
    const parts = sentence.split(regex);
    return parts.map((part, i) =>
        regex.test(part) ? (
            <span key={i} className="text-accent font-bold">
                {part}
            </span>
        ) : (
            <span key={i}>{part}</span>
        ),
    );
}

function WordDetailModal({ card, onClose }: { card: CardWithProgress; onClose: () => void }) {
    const state = card.progress?.state || 'seed';
    const StateIcon = STATE_ICON[state];
    const stateColor = STATE_COLOR[state];
    const [labMode, setLabMode] = useState<'none' | 'surgery' | 'upgrade'>('none');
    const [now, setNow] = useState<number>(() => Date.now());

    useEffect(() => {
        const interval = setInterval(() => setNow(Date.now()), 60000);
        return () => clearInterval(interval);
    }, []);

    const speakWord = () => {
        void AudioService.play(card.id, 'word');
    };

    return (
        <div
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 pb-6 sm:pb-4"
            onClick={onClose}
        >
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
            <div
                className="lx-hard relative w-full max-w-md bg-surface rounded-[22px] p-6"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Close */}
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 text-muted hover:text-ink transition-colors"
                >
                    <X className="w-5 h-5" />
                </button>

                {/* Word header */}
                <div className="mb-5">
                    <div className="flex items-center gap-3 mb-1">
                        <span className="text-3xl font-bold text-ink tracking-wide">{card.word}</span>
                        <StepDots journey={useLexicaStore.getState().journeys[card.id]} />
                        <button onClick={speakWord} className="text-muted hover:text-accent transition-colors">
                            <Volume2 className="w-5 h-5" />
                        </button>
                    </div>
                    {card.ipa && <p className="text-muted font-mono text-sm mb-2">/{card.ipa}/</p>}
                    <p className="text-ink-2 text-base">{card.translationHint}</p>
                </div>

                {/* Badges */}
                <div className="flex flex-wrap gap-2 mb-5">
                    <span
                        className={`px-2.5 py-1 rounded-full border text-xs font-medium ${LEVEL_COLOR[card.level] || 'bg-surface-2 text-ink-2 border-line-strong'}`}
                    >
                        {LEVEL_LABEL[card.level] || card.level}
                    </span>
                    <span
                        className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface border border-line text-xs font-medium ${stateColor}`}
                    >
                        <StateIcon className="w-3 h-3" />
                        {STATE_LABEL[state]}
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-surface border border-line text-xs text-muted font-mono">
                        ELO {card.elo}
                    </span>
                </div>

                {/* Example sentence */}
                <div className="lx-soft bg-surface/60 rounded-xl p-4 mb-5">
                    <p className="text-xs text-muted uppercase font-mono font-medium mb-2">Ví dụ</p>
                    <p className="text-ink text-sm leading-relaxed italic">
                        &ldquo;{highlightWord(card.scenario ?? '', card.word)}&rdquo;
                    </p>
                </div>

                {/* SRS info */}
                <div className="flex items-center justify-between text-sm">
                    <span className="text-muted">Lịch ôn tập</span>
                    <span
                        className={
                            card.progress?.state === 'mastered'
                                ? 'text-warning'
                                : card.progress?.nextReviewAt && card.progress.nextReviewAt <= (now || 0)
                                  ? 'text-warning'
                                  : 'text-muted'
                        }
                    >
                        {formatNextReviewFull(card.progress?.nextReviewAt, card.progress?.state === 'mastered')}
                    </span>
                </div>

                {/* Deep Dive Labs */}
                {(card.surgeryModule || card.upgradeModule) && (
                    <div className="mt-8 pt-6 border-t border-line">
                        <div className="flex items-center gap-2 text-ink font-bold text-xs uppercase font-mono mb-4">
                            <FlaskConical className="w-4 h-4 text-accent" />
                            Hiểu sâu hơn
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            {card.surgeryModule && (
                                <button
                                    onClick={() => setLabMode('surgery')}
                                    className="flex flex-col items-center gap-2 p-4 rounded-xl border-2 hover:border-ink transition-all group lx-soft bg-surface-2"
                                >
                                    <Scissors className="w-5 h-5 text-accent group-hover:scale-110 transition-transform" />
                                    <span className="text-xs font-bold text-accent uppercase font-mono tracking-tight">
                                        Mổ xẻ từ
                                    </span>
                                </button>
                            )}
                            {card.upgradeModule && (
                                <button
                                    onClick={() => setLabMode('upgrade')}
                                    className="flex flex-col items-center gap-2 p-4 rounded-xl bg-warning/20 border-2 border-warning/50 hover:bg-warning/30 hover:border-warning transition-all group"
                                >
                                    <TrendingUp className="w-5 h-5 text-warning group-hover:scale-110 transition-transform" />
                                    <span className="text-xs font-bold text-warning uppercase font-mono tracking-tight">
                                        Từ nâng cấp
                                    </span>
                                </button>
                            )}
                        </div>
                    </div>
                )}
            </div>

            {/* Lab Overlays */}
            <AnimatePresence>
                {labMode === 'surgery' && card.surgeryModule && (
                    <div
                        className="fixed inset-0 z-[120] bg-bg/90 backdrop-blur-md flex items-center justify-center p-4"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <SurgeryLab
                            word={card.word}
                            module={card.surgeryModule}
                            onSuccess={() => setLabMode('none')}
                            onFail={() => {}}
                            onClose={() => setLabMode('none')}
                        />
                    </div>
                )}
                {labMode === 'upgrade' && card.upgradeModule && (
                    <div
                        className="fixed inset-0 z-[120] bg-bg/90 backdrop-blur-md flex items-center justify-center p-4"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <UpgradeLab
                            word={card.word}
                            module={card.upgradeModule}
                            onSuccess={() => setLabMode('none')}
                            onFail={() => {}}
                            onClose={() => setLabMode('none')}
                        />
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}

export default function LearnedWordsList() {
    const learnedWordsSize = useLexicaStore((state) => state.learnedWords.size);
    const cardProgress = useLexicaStore((state) => state.cardProgress);
    const journeys = useLexicaStore((state) => state.journeys);
    const [selectedCard, setSelectedCard] = useState<CardWithProgress | null>(null);
    const [now, setNow] = useState<number>(() => Date.now());
    const [text, setText] = useState('');
    const [filter, setFilter] = useState<FilterKey>('all');
    const [level, setLevel] = useState('');
    const [sort, setSort] = useState<SortKey>('recent');
    const [shown, setShown] = useState(PAGE_SIZE);

    useEffect(() => {
        const interval = setInterval(() => setNow(Date.now()), 60000);
        return () => clearInterval(interval);
    }, []);

    const learnedWords = useMemo(() => {
        return useLexicaStore.getState().getLearnedWordsList();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [learnedWordsSize]);

    const rows = useMemo(
        () => toRows(learnedWords, getCard, cardProgress, journeys),
        [learnedWords, cardProgress, journeys],
    );
    const summary = useMemo(() => summarize(rows, now), [rows, now]);
    const visible = useMemo(
        () => sortRows(filterRows(rows, { text, filter, level }, now), sort, now),
        [rows, text, filter, level, sort, now],
    );
    const levels = Object.keys(summary.byLevel);
    const filtered = text.trim() !== '' || filter !== 'all' || level !== '';

    const pageCards = useMemo(
        () =>
            visible.slice(0, shown).map((r) => {
                const card = getCard(r.id);
                return card ? ({ ...card, progress: cardProgress[r.id] } as CardWithProgress) : null;
            }),
        [visible, shown, cardProgress],
    );

    const change =
        <T,>(set: (v: T) => void) =>
        (v: T) => {
            set(v);
            setShown(PAGE_SIZE);
        };
    const setFilterAndReset = change(setFilter);

    const speakWord = useCallback((e: React.MouseEvent, word: string) => {
        e.stopPropagation();
        const card = getCardByWord(word);
        if (card) void AudioService.play(card.id, 'word');
        else void AudioService.playText(word, 'en');
    }, []);

    if (rows.length === 0) {
        return (
            <EmptyState
                art={<FanCards />}
                title="Chưa học từ nào"
                text="Học xong phiên đầu, từ của bạn sẽ nằm ở đây."
            />
        );
    }

    const chip = (id: FilterKey, label: string, count?: number) => (
        <button
            key={id}
            type="button"
            aria-pressed={filter === id}
            data-testid={`filter-${id}`}
            onClick={() => setFilterAndReset(filter === id ? 'all' : id)}
            className={`h-9 shrink-0 rounded-full border px-3 text-sm font-medium transition-colors ${filter === id ? '!border-ink bg-ink text-bg' : 'border-line text-ink-2 hover:border-line-strong'}`}
        >
            {label}
            {count !== undefined && <span className="ml-1.5 font-mono text-xs opacity-70">{count}</span>}
        </button>
    );

    return (
        <div>
            {selectedCard && <WordDetailModal card={selectedCard} onClose={() => setSelectedCard(null)} />}

            {/* The shape of the list: how many words are at each stage. Tapping a stage filters to it. */}
            <section
                data-testid="list-overview"
                aria-label="Tổng quan từ đã học"
                className="lx-soft mb-3 rounded-[18px] bg-surface p-3"
            >
                <div
                    className="flex h-2.5 w-full overflow-hidden rounded-full bg-surface-2"
                    role="img"
                    aria-label={STATE_ORDER.map((k) => `${summary.byState[k]} ${STATE_LABEL[k].toLowerCase()}`).join(
                        ', ',
                    )}
                >
                    {STATE_ORDER.map((k) => (
                        <span
                            key={k}
                            className={BAR_COLOR[k]}
                            style={{
                                width: `${(summary.byState[k] / summary.total) * 100}%`,
                            }}
                        />
                    ))}
                </div>
                <div className="mt-3 grid grid-cols-4 gap-1.5">
                    {STATE_ORDER.map((k) => {
                        const Icon = STATE_ICON[k];
                        const on = filter === k;
                        return (
                            <button
                                key={k}
                                type="button"
                                aria-pressed={on}
                                data-testid={`state-${k}`}
                                onClick={() => setFilterAndReset(on ? 'all' : (k as StateKey))}
                                className={`flex flex-col items-start gap-1 rounded-xl border px-2 py-2 text-left transition-colors ${on ? '!border-ink bg-surface-2' : 'border-line hover:border-line-strong'}`}
                            >
                                <span className="flex items-center gap-1.5">
                                    <Icon className={`h-3.5 w-3.5 shrink-0 ${STATE_COLOR[k]}`} />
                                    <span className="font-display text-lg font-extrabold leading-none text-ink">
                                        {summary.byState[k]}
                                    </span>
                                </span>
                                <span className="block w-full truncate text-[11px] text-muted">{STATE_LABEL[k]}</span>
                            </button>
                        );
                    })}
                </div>
            </section>

            <div className="mb-3 space-y-2.5">
                <label className="lx-soft flex h-11 items-center gap-2 rounded-xl bg-surface px-3">
                    <Search className="h-4 w-4 shrink-0 text-muted" aria-hidden />
                    <input
                        type="search"
                        value={text}
                        onChange={(e) => change(setText)(e.target.value)}
                        placeholder="Tìm từ hoặc nghĩa tiếng Việt"
                        aria-label="Tìm trong từ đã học"
                        data-testid="list-search"
                        autoComplete="off"
                        autoCorrect="off"
                        spellCheck={false}
                        className="min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-subtle"
                    />
                </label>
                <div className="flex gap-1.5 overflow-x-auto pb-1" role="group" aria-label="Lọc">
                    {chip('all', 'Tất cả', summary.total)}
                    {chip('due', 'Cần ôn', summary.due)}
                    {chip('hard', 'Từ khó', summary.hard)}
                </div>
                <div className="flex gap-2">
                    <select
                        value={sort}
                        onChange={(e) => change(setSort)(e.target.value as SortKey)}
                        aria-label="Sắp xếp"
                        data-testid="list-sort"
                        className="lx-soft h-10 min-w-0 flex-1 rounded-xl bg-surface px-3 text-sm text-ink"
                    >
                        {SORTS.map((o) => (
                            <option key={o.id} value={o.id}>
                                Xếp: {o.label}
                            </option>
                        ))}
                    </select>
                    {levels.length > 1 && (
                        <select
                            value={level}
                            onChange={(e) => change(setLevel)(e.target.value)}
                            aria-label="Mức độ"
                            data-testid="list-level"
                            className="lx-soft h-10 min-w-0 flex-1 rounded-xl bg-surface px-3 text-sm text-ink"
                        >
                            <option value="">Mọi mức</option>
                            {levels.map((l) => (
                                <option key={l} value={l}>
                                    {LEVEL_LABEL[l] ?? l} ({summary.byLevel[l]})
                                </option>
                            ))}
                        </select>
                    )}
                </div>
                <p className="text-xs text-muted" aria-live="polite" data-testid="list-count">
                    {filtered ? `${visible.length} / ${rows.length} từ` : `${rows.length} từ`}
                    {filtered && (
                        <button
                            type="button"
                            onClick={() => {
                                setText('');
                                setFilter('all');
                                setLevel('');
                                setShown(PAGE_SIZE);
                            }}
                            className="ml-2 text-accent underline"
                        >
                            Xoá lọc
                        </button>
                    )}
                </p>
            </div>

            {visible.length === 0 ? (
                <p
                    data-testid="list-none"
                    className="lx-soft rounded-[18px] bg-surface p-4 text-center text-sm text-ink-2"
                >
                    Không có từ nào khớp.
                </p>
            ) : (
                <div className="space-y-1.5">
                    {pageCards.map((card) => {
                        if (!card) return null;
                        const state = card.progress?.state || 'seed';
                        const StateIcon = STATE_ICON[state];
                        const stateColor = STATE_COLOR[state];
                        const reviewLabel = formatNextReview(card.progress?.nextReviewAt, state === 'mastered');
                        const due =
                            state !== 'mastered' &&
                            Boolean(card.progress?.nextReviewAt) &&
                            card.progress!.nextReviewAt <= now;

                        return (
                            <button
                                key={card.id}
                                onClick={() => setSelectedCard(card)}
                                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg bg-surface border border-line/60 hover:border-ink hover:bg-surface-2/50 transition-all text-left cursor-pointer group"
                            >
                                <StateIcon className={`w-3.5 h-3.5 shrink-0 ${stateColor}`} />
                                <div className="flex flex-col min-w-0 flex-1">
                                    <div className="flex items-center gap-2">
                                        <span className="font-bold text-ink text-sm group-hover:text-ink transition-colors">
                                            {card.word}
                                        </span>
                                        <StepDots journey={journeys[card.id]} />
                                        <span
                                            onClick={(e) => speakWord(e, card.word)}
                                            className="text-subtle hover:text-accent transition-colors shrink-0 cursor-pointer"
                                            title="Nghe phát âm"
                                        >
                                            <Volume2 className="w-3 h-3" />
                                        </span>
                                        {(card.surgeryModule || card.upgradeModule) && (
                                            <div className="flex gap-1 shrink-0">
                                                {card.surgeryModule && (
                                                    <div
                                                        className="w-1.5 h-1.5 rounded-full bg-accent"
                                                        title="Có Surgery Lab"
                                                    />
                                                )}
                                                {card.upgradeModule && (
                                                    <div
                                                        className="w-1.5 h-1.5 rounded-full bg-warning"
                                                        title="Có Upgrade Lab"
                                                    />
                                                )}
                                            </div>
                                        )}
                                    </div>
                                    <span className="text-muted text-[10px] md:text-xs truncate">
                                        {card.translationHint}
                                    </span>
                                </div>

                                <div className="flex items-center gap-3 shrink-0">
                                    <span className={`text-[10px] md:text-xs ${due ? 'text-warning' : 'text-subtle'}`}>
                                        {reviewLabel}
                                    </span>
                                    <ChevronRight className="w-3.5 h-3.5 text-subtle group-hover:text-accent group-hover:translate-x-0.5 transition-all" />
                                </div>
                            </button>
                        );
                    })}
                </div>
            )}

            {visible.length > shown && (
                <button
                    type="button"
                    data-testid="list-more"
                    onClick={() => setShown((n) => n + PAGE_SIZE)}
                    className="lx-soft mt-3 h-11 w-full rounded-xl bg-surface text-sm font-semibold text-ink"
                >
                    Hiện thêm {Math.min(PAGE_SIZE, visible.length - shown)} từ (còn {visible.length - shown})
                </button>
            )}
        </div>
    );
}
