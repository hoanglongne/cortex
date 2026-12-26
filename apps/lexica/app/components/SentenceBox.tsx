'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Check, Sparkles } from 'lucide-react';
import { checkSentence, isSentenceLimit, type SentenceFeedback } from '../lib/content/sentenceCheck';
import { usesWord } from '../lib/journey/outside';
import { Button } from './ui';
import { fieldClass } from './ui/BlockSection';
import { usePlusOpen } from '../lib/plus';

/**
 * A sentence of the learner's own with one word: they write, the app checks
 * it kindly (lib/content/sentenceCheck.ts), then they keep it. Used by the
 * pledge check-in and "Một câu hôm nay".
 */
export default function SentenceBox({
    word,
    meaning,
    placeholder,
    saveLabel,
    optional = false,
    onSave,
}: {
    word: string;
    meaning: string;
    placeholder: string;
    saveLabel: string;
    /** The sentence may be left empty (the pledge check-in). */
    optional?: boolean;
    onSave: (sentence: string) => void;
}) {
    const [text, setText] = useState('');
    const [busy, setBusy] = useState(false);
    const [feedback, setFeedback] = useState<SentenceFeedback | null>(null);
    /** Today's free checks are used up: the sentence is still kept, the check comes back tomorrow. */
    const [limited, setLimited] = useState(false);
    const [checked, setChecked] = useState('');
    const plusOpen = usePlusOpen();
    const has = text.trim().length > 0;
    const missing = has && !usesWord(text, word);

    const check = async () => {
        setBusy(true);
        const r = await checkSentence(word, meaning, text.trim());
        setLimited(r !== null && isSentenceLimit(r));
        setFeedback(r !== null && !isSentenceLimit(r) ? r : null);
        setChecked(text.trim());
        setBusy(false);
    };
    const fresh = checked === text.trim();

    return (
        <div className="space-y-2">
            <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                rows={3}
                maxLength={400}
                placeholder={placeholder}
                aria-label={placeholder}
                className={`${fieldClass} w-full py-3 text-[17px]`}
            />
            {missing && <p className="text-sm font-medium text-danger">Câu chưa có “{word}” (hoặc một dạng của nó).</p>}
            {limited && fresh && (
                <p data-testid="sentence-limit" className="rounded-2xl bg-surface-2 p-3.5 text-sm text-ink-2">
                    Bạn đã dùng hết lượt AI chữa câu miễn phí hôm nay. Câu của bạn vẫn được lưu, mai bạn lại có lượt mới.
                    {plusOpen && (
                        <>
                            {' '}
                            <Link data-testid="sentence-limit-plus" href="/plus?from=limit" className="text-accent underline">
                                Plus: 30 lần mỗi ngày
                            </Link>
                        </>
                    )}
                </p>
            )}
            {feedback && fresh && (
                <div data-testid="sentence-feedback" className="space-y-1 rounded-2xl bg-surface-2 p-3.5 text-[15px]">
                    <p className={feedback.uses && feedback.ok ? 'font-bold text-ink' : 'text-ink-2'}>{feedback.note}</p>
                    {feedback.better && (
                        <p className="text-ink">
                            <span className="text-muted">Tự nhiên hơn: </span>
                            {feedback.better}
                        </p>
                    )}
                </div>
            )}
            <div className="flex flex-wrap gap-2">
                {has && !missing && !fresh && (
                    <Button tone="secondary" onClick={() => void check()} disabled={busy}>
                        <Sparkles className="h-5 w-5" /> {busy ? 'Đang xem…' : 'Nhờ xem giúp'}
                    </Button>
                )}
                <Button onClick={() => onSave(text.trim())} disabled={!optional && (!has || missing)}>
                    <Check className="h-5 w-5" /> {saveLabel}
                </Button>
            </div>
        </div>
    );
}
