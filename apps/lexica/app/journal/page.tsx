'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { Check, Shuffle } from 'lucide-react';
import { useLexicaStore } from '../store/lexicaStore';
import { getCard, useContentVersion } from '../lib/content/repository';
import { wordsAt } from '../lib/journey/steps';
import { TOPICS, topicOf, type TopicId } from '../lib/engagement/collection';
import { localDate } from '../lib/engagement/ghost';
import { DEPTH_LABEL, pickPrompt, type Depth } from '../lib/journey/prompts';
import { JOURNAL_PROMPTS } from '../data/journalPrompts';
import SentenceBox from '../components/SentenceBox';
import { Emblem } from '../components/brand/Emblem';
import { PenArt } from '../components/brand/PracticeArt';
import { buttonClass, Chip, SectionTitle } from '../components/ui';
import { SectionHero } from '../components/ui/SectionHero';
import { TOPIC_BLOCK } from '../lib/brand';

/** A stable number in [0, 1) for a text: the day's question for a word, same on every render. */
const seedOf = (text: string) => (text.split('').reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7) % 1000) / 1000;

/**
 * "Một câu hôm nay" (lib/journey/outside.ts): one or two sentences about
 * the learner's own day with a word they are learning. The app checks it
 * kindly; the sentence is kept as "Câu của bạn" and shows on the card.
 * A question to answer (lib/journey/prompts.ts) comes from the word's topic
 * at the depth the learner picks; "Đổi câu" draws another.
 */
export default function JournalPage() {
    const version = useContentVersion();
    const journeys = useLexicaStore((s) => s.journeys);
    const mySentences = useLexicaStore((s) => s.mySentences);
    const setMySentence = useLexicaStore((s) => s.setMySentence);
    const [picked, setPicked] = useState<string | null>(null);
    const [saved, setSaved] = useState<string[]>([]);
    const [startOfToday] = useState(() => new Date().setHours(0, 0, 0, 0));
    const [depth, setDepth] = useState<Depth>(1);
    const [topicPick, setTopicPick] = useState<TopicId | ''>('');
    const [seen, setSeen] = useState<string[]>([]);
    const [roll, setRoll] = useState<number | null>(null);

    // Today's words first, then the most recent remembered and understood ones.
    const words = useMemo(() => {
        void version;
        const today = Object.keys(journeys).filter((id) => journeys[id].understoodAt >= startOfToday);
        const seen = new Set<string>();
        return [...today, ...wordsAt(journeys, 'nho'), ...wordsAt(journeys, 'gap'), ...wordsAt(journeys, 'hieu')].filter((id) => {
            const w = getCard(id)?.word.toLowerCase();
            if (!w || seen.has(w)) return false;
            seen.add(w);
            return true;
        }).slice(0, 8);
    }, [journeys, startOfToday, version]);

    const current = picked ?? words.find((id) => !saved.includes(id)) ?? null;
    const card = current ? getCard(current) : undefined;
    const topic = topicPick || (card ? topicOf(card) : 'life');
    const prompt = card ? pickPrompt(JOURNAL_PROMPTS, { topic, depth, exclude: seen, rand: roll ?? seedOf(`${localDate()}${card.id}${depth}`) }) : null;
    const another = () => {
        if (prompt) setSeen((s) => [...s, prompt.id]);
        setRoll(Math.random());
    };

    return (
        <div className="min-h-screen bg-bg px-4 py-6">
            <div className="mx-auto max-w-2xl space-y-5">
                {words.length === 0 ? (
                    <SectionHero color={TOPIC_BLOCK.love} title="Một câu hôm nay" wide back="Luyện" hint="Học vài từ trước đã, rồi quay lại viết về ngày của bạn bằng chúng." art={<Emblem pose="nghi" className="h-28 w-28" />}>
                        <Link href="/" className={buttonClass('primary', 'lg', 'mt-4 w-full')}>Học vài từ</Link>
                    </SectionHero>
                ) : (
                    <>
                        <SectionHero color={TOPIC_BLOCK.love} title="Một câu hôm nay" wide back="Luyện" hint={saved.length > 0 ? `Bạn vừa viết ${saved.length} câu` : 'Viết về ngày của bạn bằng một từ đang học'} art={<PenArt />} />

                        {/* 1. The word: one row, scrolls sideways on a phone */}
                        <div>
                            <SectionTitle className="px-1">Viết với từ</SectionTitle>
                            <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]" role="group" aria-label="Chọn từ">
                                {words.map((id) => (
                                    <Chip key={id} onClick={() => setPicked(id)} on={id === current} className="flex h-11 shrink-0 items-center gap-1.5 !rounded-2xl !text-base lowercase">
                                        {saved.includes(id) && <Check className="h-4 w-4 stroke-[3]" />}
                                        {getCard(id)?.word}
                                    </Chip>
                                ))}
                            </div>
                        </div>

                        {card && (
                            <section key={card.id} className="lx-hard overflow-hidden rounded-[28px] bg-surface">
                                {/* 2. The question, large; its settings quiet underneath */}
                                {prompt && (
                                    <div data-testid="journal-prompt" className="border-b-2 border-[var(--outline)] p-5 pb-4 text-[var(--on-block)]" style={{ background: TOPIC_BLOCK[topic] }}>
                                        <div className="flex items-start gap-3">
                                            <p className="min-w-0 flex-1 text-[24px] font-extrabold leading-[1.15] tracking-[-0.03em]" data-prose>{prompt.text}</p>
                                            <Emblem pose="nghi" className="-mr-2 -mt-1 h-20 w-20 shrink-0" />
                                        </div>
                                        <div className="mt-4 flex flex-wrap items-center gap-2">
                                            <div className="flex h-10 gap-0.5 rounded-2xl border-2 border-[var(--on-block)] bg-white p-0.5" role="group" aria-label="Độ sâu câu hỏi">
                                                {([1, 2, 3] as const).map((d) => (
                                                    <button
                                                        key={d}
                                                        aria-pressed={depth === d}
                                                        onClick={() => {
                                                            setDepth(d);
                                                            setRoll(null);
                                                        }}
                                                        className={`h-full whitespace-nowrap rounded-xl px-3 text-sm font-bold ${depth === d ? 'bg-[var(--on-block)] text-white' : ''}`}
                                                    >
                                                        {DEPTH_LABEL[d]}
                                                    </button>
                                                ))}
                                            </div>
                                            <select
                                                value={topicPick}
                                                onChange={(e) => {
                                                    setTopicPick(e.target.value as TopicId | '');
                                                    setRoll(null);
                                                }}
                                                aria-label="Chủ đề câu hỏi"
                                                className="order-last h-10 min-w-0 basis-full truncate rounded-2xl sm:order-none sm:basis-0 sm:grow border-2 border-[var(--on-block)] bg-white px-2.5 text-sm font-bold text-[var(--on-block)] [color-scheme:light]"
                                            >
                                                <option value="">Chủ đề của từ</option>
                                                {TOPICS.map((t) => (
                                                    <option key={t.id} value={t.id}>
                                                        {t.label}
                                                    </option>
                                                ))}
                                            </select>
                                            <button onClick={another} aria-label="Đổi câu hỏi" title="Đổi câu hỏi" className="lx-press ml-auto flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border-2 border-[var(--on-block)] bg-white shadow-[2px_2px_0_var(--on-block)]">
                                                <Shuffle className="h-5 w-5" />
                                            </button>
                                        </div>
                                    </div>
                                )}

                                {/* 3. The answer */}
                                <div className="space-y-3 p-5 pt-4">
                                    <p className="text-[15px] text-ink-2">
                                        Dùng <b className="text-lg font-extrabold lowercase text-ink">{card.word}</b> <span className="text-muted">· {card.translationHint}</span>
                                    </p>
                                    {mySentences[card.id] && <p className="border-l-[3px] border-line-strong pl-3 text-sm text-muted">Câu cũ: “{mySentences[card.id].text}”. Lưu câu mới sẽ thay nó.</p>}
                                    <SentenceBox
                                        word={card.word.toLowerCase()}
                                        meaning={card.translationHint}
                                        placeholder={`Hôm nay mình… (dùng “${card.word.toLowerCase()}”)`}
                                        saveLabel="Lưu làm câu của bạn"
                                        onSave={(sentence) => {
                                            setMySentence(card.id, sentence, 'written');
                                            setSaved((s) => [...s, card.id]);
                                            setPicked(null);
                                        }}
                                    />
                                </div>
                            </section>
                        )}

                        {/* What was written this visit, as the learner will meet it again on the cards */}
                        {saved.length > 0 && (
                            <section className="space-y-2.5">
                                <SectionTitle className="px-1">Câu bạn vừa viết</SectionTitle>
                                {saved.map((id) =>
                                    mySentences[id] ? (
                                        <figure key={id} className="lx-soft rounded-[20px] bg-surface px-4 py-3.5">
                                            <blockquote lang="en" className="text-lg font-bold leading-snug text-ink">“{mySentences[id].text}”</blockquote>
                                            <figcaption className="mt-1 text-sm text-muted">Sẽ hiện khi ôn từ <span lang="en" className="lowercase">{getCard(id)?.word}</span></figcaption>
                                        </figure>
                                    ) : null,
                                )}
                            </section>
                        )}

                        {!card && saved.length > 0 && <p className="text-center text-sm text-muted">Hết từ cho hôm nay. Mai quay lại nhé.</p>}
                    </>
                )}
            </div>
        </div>
    );
}
