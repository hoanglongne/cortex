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
        fireEvent.click(screen.getByTestId('match-mode-flip'));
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
        fireEvent.click(screen.getByTestId('match-mode-flip'));
        fireEvent.click(screen.getByRole('button', { name: 'Bắt đầu ngay' }));
        expect(screen.queryByTestId('match-peek')).toBeNull();
        expect(screen.getAllByRole('button', { name: 'Thẻ úp' })).toHaveLength(12);
    });

    it('does not count time during the look', () => {
        render(<MatchGame cards={cards} onAgain={() => {}} />);
        fireEvent.click(screen.getByTestId('match-mode-flip'));
        act(() => {
            vi.advanceTimersByTime(PEEK_MS - 100);
        });
        expect(screen.queryByText('1s')).toBeNull();
    });

    it('Nối: all cards are open, a right pair stays, same-side taps move the choice', () => {
        render(<MatchGame cards={cards.slice(0, 4)} onAgain={() => {}} />);
        fireEvent.click(screen.getByTestId('match-mode-link'));
        expect(screen.queryByTestId('match-peek')).toBeNull();
        expect(screen.queryAllByRole('button', { name: 'Thẻ úp' })).toHaveLength(0);
        fireEvent.click(screen.getAllByRole('button', { name: /^(alpha|bravo|delta|echo)$/ })[0]);
        const word = screen.getAllByRole('button', { name: /^(alpha|bravo|delta|echo)$/ })[1];
        fireEvent.click(word);
        expect(screen.getByText(/1 lần chạm/)).toBeInTheDocument();
        fireEvent.click(screen.getByRole('button', { name: `nghĩa ${word.getAttribute('aria-label')}` }));
        expect(screen.getByText(/1\/4 cặp/)).toBeInTheDocument();
    });
});
