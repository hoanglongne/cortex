import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import MatchGame, { PEEK_MS } from '../../app/play/MatchGame';
import type { GameCard } from '../../app/lib/games/rounds';

/** Ghép (issue #219): the board is shown face up for a few seconds first, then turns over; taps wait for that. */
const cards = ['alpha', 'bravo', 'delta', 'echo', 'foxtrot', 'golf', 'hotel'].map((word, i) => ({ id: `t${i}`, word, translationHint: `nghĩa ${word}`, scenario: 'A sentence about work and a deadline.', collocations: [], ipa: '' }) as unknown as GameCard);

describe('MatchGame', () => {
    beforeEach(() => vi.useFakeTimers());
    afterEach(() => vi.useRealTimers());

    it('shows every card first, then turns them face down', () => {
        render(<MatchGame cards={cards} onAgain={() => {}} />);
        expect(screen.getByTestId('match-peek')).toBeInTheDocument();
        expect(screen.getAllByRole('button', { name: /^(alpha|bravo|delta|echo|foxtrot|golf|hotel|nghĩa )/ }).length).toBe(12);
        expect(screen.queryAllByRole('button', { name: 'Thẻ úp' })).toHaveLength(0);
        act(() => {
            vi.advanceTimersByTime(PEEK_MS + 50);
        });
        expect(screen.queryByTestId('match-peek')).toBeNull();
        expect(screen.getAllByRole('button', { name: 'Thẻ úp' })).toHaveLength(12);
    });

    it('lets the learner start at once', () => {
        render(<MatchGame cards={cards} onAgain={() => {}} />);
        fireEvent.click(screen.getByRole('button', { name: 'Bắt đầu ngay' }));
        expect(screen.queryByTestId('match-peek')).toBeNull();
        expect(screen.getAllByRole('button', { name: 'Thẻ úp' })).toHaveLength(12);
    });

    it('does not count time during the look', () => {
        render(<MatchGame cards={cards} onAgain={() => {}} />);
        act(() => {
            vi.advanceTimersByTime(PEEK_MS - 100);
        });
        expect(screen.queryByText('1s')).toBeNull();
    });
});
