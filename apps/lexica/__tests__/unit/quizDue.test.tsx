import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }) }));
const due = vi.fn();
vi.mock('../../app/lib/buddySocial', async (orig) => ({ ...(await orig<typeof import('../../app/lib/buddySocial')>()), buddyDueGet: (...a: unknown[]) => due(...a) }));
vi.mock('../../app/lib/productAnalytics', () => ({ capture: vi.fn() }));

import { GivePanel } from '../../app/buddy/Social';
import { getDeckCards } from '../../app/lib/content/repository';

const buddy = { id: 'b1', nickname: 'Hà' } as never;

/** Issue #278: the quiz picker offers the words the buddy has due soon. */
describe('Quiz on due words', () => {
    beforeEach(() => due.mockReset());

    it('offers the buddy\'s due words and picks them in one tap', async () => {
        const ids = getDeckCards().slice(0, 6).map((c) => c.id);
        due.mockResolvedValue(ids);
        render(<GivePanel buddy={buddy} onDone={() => {}} />);
        fireEvent.click(screen.getByRole('button', { name: /Đố bạn/ }));
        const offer = await screen.findByTestId('quiz-due');
        expect(offer).toHaveTextContent('Từ sắp quên của Hà');
        fireEvent.click(offer);
        expect(screen.getByRole('button', { name: /Ra đề \(6\)/ })).toBeEnabled();
    });

    it('shows no offer when the buddy has nothing due', async () => {
        due.mockResolvedValue([]);
        render(<GivePanel buddy={buddy} onDone={() => {}} />);
        fireEvent.click(screen.getByRole('button', { name: /Đố bạn/ }));
        await waitFor(() => expect(due).toHaveBeenCalledWith('b1'));
        expect(screen.queryByTestId('quiz-due')).toBeNull();
    });
});
