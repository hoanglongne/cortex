import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { askVerdict } from '../../app/lib/buddySocial';

vi.mock('../../app/lib/productAnalytics', () => ({ capture: vi.fn() }));
const inbox = vi.fn();
const rate = vi.fn();
vi.mock('../../app/lib/buddySocial', async (orig) => ({
    ...(await orig<typeof import('../../app/lib/buddySocial')>()),
    askInbox: () => inbox(),
    askRate: (...a: unknown[]) => rate(...a),
}));

import { AsksCard } from '../../app/buddy/Social';

const answer = { id: 'a1', from_name: 'Hà', card_id: 'abundant', answer: 'There is an abundant supply.', answered_at: 't', rating: null };

describe('askVerdict (issue #284)', () => {
    it('says what was right and what to fix', () => {
        expect(askVerdict(['meaning', 'natural'])).toBe('đúng nghĩa, tự nhiên');
        expect(askVerdict(['meaning', 'grammar'])).toBe('đúng nghĩa; sai ngữ pháp');
        expect(askVerdict(['grammar'])).toBe('sai ngữ pháp');
        expect(askVerdict([])).toBe('chưa có nhận xét');
        expect(askVerdict(null)).toBeNull();
    });
});

describe('AsksCard rating (issue #284)', () => {
    beforeEach(() => {
        inbox.mockReset();
        rate.mockReset().mockResolvedValue({ ok: true });
    });

    it('lets me mark a sentence I got, one tap at a time', async () => {
        inbox.mockResolvedValue({ to_answer: [], answers: [answer], waiting: 0 });
        render(<AsksCard reloadKey={0} />);
        fireEvent.click(await screen.findByRole('button', { name: 'Đúng nghĩa' }));
        await waitFor(() => expect(rate).toHaveBeenLastCalledWith('a1', ['meaning']));
        fireEvent.click(screen.getByRole('button', { name: 'Sai ngữ pháp' }));
        await waitFor(() => expect(rate).toHaveBeenLastCalledWith('a1', ['meaning', 'grammar']));
        fireEvent.click(screen.getByRole('button', { name: 'Đúng nghĩa' }));
        await waitFor(() => expect(rate).toHaveBeenLastCalledWith('a1', ['grammar']));
    });

    it('starts from the rating already saved', async () => {
        inbox.mockResolvedValue({ to_answer: [], answers: [{ ...answer, rating: ['natural'] }], waiting: 0 });
        render(<AsksCard reloadKey={0} />);
        expect(await screen.findByRole('button', { name: 'Tự nhiên' })).toHaveAttribute('aria-pressed', 'true');
    });

    it('undoes the mark and says why when saving fails', async () => {
        inbox.mockResolvedValue({ to_answer: [], answers: [answer], waiting: 0 });
        rate.mockRejectedValue(new Error('Không thấy lời nhờ này.'));
        render(<AsksCard reloadKey={0} />);
        const btn = await screen.findByRole('button', { name: 'Tự nhiên' });
        fireEvent.click(btn);
        expect(await screen.findByText('Không thấy lời nhờ này.')).toBeInTheDocument();
        expect(btn).toHaveAttribute('aria-pressed', 'false');
    });

    it('shows the writer how their sentence was rated, and works without the field', async () => {
        inbox.mockResolvedValue({ to_answer: [], answers: [], rated: [{ id: 'r1', from_name: 'Hà', card_id: 'abundant', answer: 'x', rating: ['meaning', 'grammar'], rated_at: 't' }], waiting: 0 });
        render(<AsksCard reloadKey={0} />);
        expect(await screen.findByTestId('ask-verdict')).toHaveTextContent('đúng nghĩa; sai ngữ pháp');
    });
});
