'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, Swords } from 'lucide-react';
import { getDeckCards, useContentVersion } from '../lib/content/repository';
import { useLexicaStore } from '../store/lexicaStore';
import { DUEL_MAX, DUEL_MIN, duelCreate, duelInbox, duelLine, duelGameQuestions, sortDuels, weekBoard, type DuelGame, type DuelListItem } from '../lib/duels';
import { BlockSection } from '../components/ui/BlockSection';
import { TOPIC_BLOCK } from '../lib/brand';
import PlayRow from './PlayRow';
import type { BuddyInfo } from '../lib/buddy';

/** Words I learned, newest first (card ids). */
export function useKnownWords(): string[] {
    const journeys = useLexicaStore((s) => s.journeys);
    return Object.entries(journeys)
        .filter(([, j]) => j.understoodAt > 0)
        .sort((a, b) => b[1].understoodAt - a[1].understoodAt)
        .map(([id]) => id);
}

/**
 * Start a duel with a buddy: questions from the words I know, then straight
 * into playing them. Used by the buddy cards.
 */
export function useStartDuel() {
    const router = useRouter();
    const known = useKnownWords();
    const version = useContentVersion();
    const [busy, setBusy] = useState<string | null>(null);
    const [error, setError] = useState('');
    const start = useCallback(
        async (buddy: BuddyInfo, game: DuelGame = 'words') => {
            setError('');
            void version;
            const bank = getDeckCards();
            const qs = duelGameQuestions(game, known, bank, DUEL_MAX - 2);
            if (qs.length < DUEL_MIN) {
                setError(`Chưa đủ từ để ra đề ${game === 'words' ? '' : 'cho game này '}(cần ít nhất ${DUEL_MIN} câu). Học thêm vài từ rồi quay lại nhé.`);
                return;
            }
            setBusy(buddy.id);
            try {
                const r = await duelCreate(buddy.id, qs);
                router.push(`/buddy/duel?id=${encodeURIComponent(r.id)}`);
            } catch (e) {
                setError(e instanceof Error ? e.message : String(e));
            } finally {
                setBusy(null);
            }
        },
        [known, router, version],
    );
    return { start, busy, error, enough: known.length >= DUEL_MIN };
}

/** "Thách đấu": what waits for me, what waits for the buddy, and how past ones ended. */
export default function DuelsSection({ reloadKey, startError }: { reloadKey: number; startError: string }) {
    const [list, setList] = useState<DuelListItem[] | null>(null);
    const [error, setError] = useState('');
    const [now] = useState(() => Date.now());
    useEffect(() => {
        let live = true;
        duelInbox().then(
            (r) => live && setList(r),
            (e: unknown) => {
                if (live) {
                    setError(e instanceof Error ? e.message : String(e));
                    setList([]);
                }
            },
        );
        return () => {
            live = false;
        };
    }, [reloadKey]);

    const rows = sortDuels(list ?? []);
    const board = weekBoard(list ?? [], now);
    // Nothing to play, nothing to show: the card appears when there is a duel
    if (list !== null && rows.length === 0 && !error && !startError) return null;
    return (
        <BlockSection color={TOPIC_BLOCK.food} title="Thách đấu" icon={<Swords />} bodyClassName="px-4 pb-3 pt-1">
            {list === null ? (
                <div className="flex justify-center py-4">
                    <Loader2 className="w-5 h-5 text-ink animate-spin" />
                </div>
            ) : rows.length === 0 ? (
                <p className="py-3 text-[15px] leading-snug text-muted">Chưa có ván nào. Bấm “Thách đấu” ở thẻ một người bạn: {DUEL_MIN}–{DUEL_MAX} câu từ những từ bạn đã học, bạn ấy trả lời trong 48 giờ.</p>
            ) : (
                <ul className="divide-y-[1.5px] divide-line">
                    {rows.map((d) => (
                        <PlayRow key={d.id} href={`/buddy/duel?id=${encodeURIComponent(d.id)}`} name={d.with_name ?? 'Bạn học'} line={duelLine(d, now)} />
                    ))}
                </ul>
            )}
            {board.length > 0 && (
                <div data-testid="week-board" className="mt-1 border-t-[1.5px] border-line pt-3">
                    <p className="font-extrabold text-ink">Tuần này</p>
                    <ul className="mt-1.5 space-y-1.5">
                        {board.map((r, k) => (
                            <li key={r.id} className="flex items-center justify-between gap-3 text-[15px]">
                                <span className="min-w-0 truncate font-bold text-ink">
                                    <span className="mr-2 font-extrabold tabular-nums text-muted">{k + 1}</span>
                                    {r.name}
                                </span>
                                <span className="shrink-0 text-sm text-ink-2">
                                    thắng {r.wins} · thua {r.losses}
                                    {r.draws ? ` · hoà ${r.draws}` : ''}
                                </span>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
            {(error || startError) && <p className="py-2 text-sm font-medium text-danger">{error || startError}</p>}
        </BlockSection>
    );
}
