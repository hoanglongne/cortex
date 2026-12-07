import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';

let signedIn = true;
vi.mock('../../app/context/AuthContext', () => ({ useAuth: () => ({ user: signedIn ? { id: 'me' } : null, loading: false }) }));
vi.mock('../../app/lib/productAnalytics', () => ({ capture: vi.fn() }));
const top = vi.fn();
const add = vi.fn();
const vote = vi.fn();
const report = vi.fn();
vi.mock('../../app/lib/mnemonic', async (orig) => ({
    ...(await orig<typeof import('../../app/lib/mnemonic')>()),
    mnemonicTop: (...a: unknown[]) => top(...a),
    mnemonicAdd: (...a: unknown[]) => add(...a),
    mnemonicVote: (...a: unknown[]) => vote(...a),
    mnemonicReport: (...a: unknown[]) => report(...a),
}));

import MnemonicNote from '../../app/components/MnemonicNote';
import { resetMnemonics } from '../../app/hooks/useMnemonics';

const tip = { id: 't1', body: 'a bun dance', created_at: 't', helpful: 2, voted: false, mine: false };

describe('MnemonicNote (issue #282)', () => {
    beforeEach(() => {
        signedIn = true;
        resetMnemonics();
        [top, add, vote, report].forEach((f) => f.mockReset());
        vote.mockResolvedValue({ ok: true });
        report.mockResolvedValue({ ok: true });
    });

    it('shows nothing when signed out', () => {
        signedIn = false;
        const { container } = render(<MnemonicNote cardId="abundant" />);
        expect(container).toBeEmptyDOMElement();
        expect(top).not.toHaveBeenCalled();
    });

    it('shows the top trick with its count and takes a "helps" tap', async () => {
        top.mockResolvedValue([tip]);
        render(<MnemonicNote cardId="abundant" />);
        expect(await screen.findByText('a bun dance', { exact: false })).toBeInTheDocument();
        const btn = screen.getByRole('button', { name: /Giúp mình · 2/ });
        fireEvent.click(btn);
        expect(await screen.findByRole('button', { name: /Giúp mình · 3/ })).toHaveAttribute('aria-pressed', 'true');
        expect(vote).toHaveBeenCalledWith('t1', true);
    });

    it('hides a trick I report', async () => {
        top.mockResolvedValue([tip]);
        render(<MnemonicNote cardId="abundant" />);
        fireEvent.click(await screen.findByRole('button', { name: 'Báo cáo' }));
        expect(screen.queryByText('a bun dance', { exact: false })).toBeNull();
        expect(report).toHaveBeenCalledWith('t1');
    });

    it('lets me add mine, and reloads', async () => {
        top.mockResolvedValueOnce([]).mockResolvedValue([{ ...tip, id: 'm1', body: 'abundant = a bunch of ants', mine: true }]);
        add.mockResolvedValue({ id: 'm1' });
        render(<MnemonicNote cardId="abundant" />);
        fireEvent.click(await screen.findByRole('button', { name: 'Thêm mẹo của bạn' }));
        const save = screen.getByRole('button', { name: 'Lưu mẹo' });
        expect(save).toBeDisabled();
        fireEvent.change(screen.getByLabelText('Mẹo nhớ của bạn'), { target: { value: 'abundant = a bunch of ants' } });
        fireEvent.click(save);
        await waitFor(() => expect(add).toHaveBeenCalledWith('abundant', 'abundant = a bunch of ants'));
        expect(await screen.findByText('Mẹo của bạn:')).toBeInTheDocument();
        expect(screen.queryByRole('button', { name: 'Thêm mẹo của bạn' })).toBeNull();
    });

    it('shows the server reason when the text is refused', async () => {
        top.mockResolvedValue([]);
        add.mockRejectedValue(new Error('Hôm nay bạn đã viết 10 mẹo rồi. Mai viết tiếp nhé.'));
        render(<MnemonicNote cardId="abundant" />);
        fireEvent.click(await screen.findByRole('button', { name: 'Thêm mẹo của bạn' }));
        fireEvent.change(screen.getByLabelText('Mẹo nhớ của bạn'), { target: { value: 'a bun dance' } });
        fireEvent.click(screen.getByRole('button', { name: 'Lưu mẹo' }));
        expect(await screen.findByText(/10 mẹo/)).toBeInTheDocument();
    });
});
