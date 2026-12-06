import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';

vi.mock('../../app/context/AuthContext', () => ({ useAuth: () => ({ user: { id: 'me' }, loading: false }) }));
const PARTNERS = [{ id: 'b1', name: 'Hà' }];
vi.mock('../../app/hooks/usePartners', () => ({ usePartners: () => PARTNERS }));
vi.mock('../../app/lib/productAnalytics', () => ({ capture: vi.fn() }));
const hardGet = vi.fn();
const inbox = vi.fn();
const send = vi.fn();
const rate = vi.fn();
const report = vi.fn();
vi.mock('../../app/lib/explain', async (orig) => ({
    ...(await orig<typeof import('../../app/lib/explain')>()),
    buddyHardGet: (...a: unknown[]) => hardGet(...a),
    explainInbox: () => inbox(),
    explainSend: (...a: unknown[]) => send(...a),
    explainRate: (...a: unknown[]) => rate(...a),
    explainReport: (...a: unknown[]) => report(...a),
}));

import ExplainSection from '../../app/buddy/ExplainSection';
import ExplainNote from '../../app/components/ExplainNote';
import { resetExplainBox } from '../../app/hooks/useExplainBox';
import { getDeckCards } from '../../app/lib/content/repository';
import { useLexicaStore } from '../../app/store/lexicaStore';
import { readSkipped } from '../../app/lib/explain';
import { localDate } from '../../app/lib/engagement/ghost';

const card = getDeckCards()[0];
const empty = { received: [], sent: [] };

describe('ExplainSection (issue #281)', () => {
    beforeEach(() => {
        localStorage.clear();
        [hardGet, inbox, send, rate, report].forEach((m) => m.mockReset());
        inbox.mockResolvedValue(empty);
        hardGet.mockResolvedValue([card.id]);
        useLexicaStore.setState({ journeys: { [card.id]: { understoodAt: 1 } } as never, cardProgress: {} });
    });

    it('invites me to explain a word my buddy keeps missing and I know', async () => {
        send.mockResolvedValue({ id: 'e1' });
        render(<ExplainSection reloadKey={0} />);
        const box = await screen.findByTestId('explain-prompt');
        expect(box).toHaveTextContent('Hà hay sai từ');
        const send_ = screen.getByRole('button', { name: 'Gửi' });
        expect(send_).toBeDisabled();
        fireEvent.change(screen.getByLabelText('Lời giải thích'), { target: { value: '  It means   a lot of something.  ' } });
        expect(send_).toBeEnabled();
        fireEvent.click(send_);
        await waitFor(() => expect(send).toHaveBeenCalledWith('b1', card.id, 'It means a lot of something.'));
        await waitFor(() => expect(screen.queryByTestId('explain-prompt')).toBeNull());
    });

    it('does not let a link through', async () => {
        render(<ExplainSection reloadKey={0} />);
        await screen.findByTestId('explain-prompt');
        fireEvent.change(screen.getByLabelText('Lời giải thích'), { target: { value: 'see www.example.com for it' } });
        expect(screen.getByRole('button', { name: 'Gửi' })).toBeDisabled();
        expect(screen.getByText(/đường dẫn/, { selector: 'p' })).toBeInTheDocument();
    });

    it('remembers a skip for today', async () => {
        render(<ExplainSection reloadKey={0} />);
        await screen.findByTestId('explain-prompt');
        fireEvent.click(screen.getByRole('button', { name: 'Để sau' }));
        expect(readSkipped()).toEqual({ [card.id]: localDate() });
    });

    it('stays out of the way when the buddy has no hard words I know', async () => {
        hardGet.mockResolvedValue(['not-a-word-i-know']);
        const { container } = render(<ExplainSection reloadKey={0} />);
        await waitFor(() => expect(hardGet).toHaveBeenCalled());
        expect(container).toBeEmptyDOMElement();
    });

    it('lists what buddies wrote for me and lets me rate it', async () => {
        hardGet.mockResolvedValue([]);
        inbox.mockResolvedValue({ received: [{ id: 'e9', from_name: 'Hà', card_id: card.id, body: 'Nghĩa là rất nhiều.', created_at: 't', helpful: null }], sent: [] });
        rate.mockResolvedValue({ ok: true });
        render(<ExplainSection reloadKey={0} />);
        expect(await screen.findByText('Nghĩa là rất nhiều.')).toBeInTheDocument();
        fireEvent.click(screen.getByRole('button', { name: 'Dễ hiểu' }));
        await waitFor(() => expect(rate).toHaveBeenCalledWith('e9', true));
    });
});

describe('ExplainNote (issue #281)', () => {
    beforeEach(() => {
        resetExplainBox();
        inbox.mockReset();
        rate.mockReset().mockResolvedValue({ ok: true });
    });

    it('shows nothing for a word nobody explained', async () => {
        inbox.mockResolvedValue(empty);
        const { container } = render(<ExplainNote cardId={card.id} />);
        await waitFor(() => expect(inbox).toHaveBeenCalled());
        expect(container).toBeEmptyDOMElement();
    });

    it('shows the explanation under the answer, and takes a rating', async () => {
        inbox.mockResolvedValue({ received: [{ id: 'e1', from_name: 'Hà', card_id: card.id, body: 'Nghĩa là rất nhiều.', created_at: 't', helpful: null }], sent: [] });
        render(<ExplainNote cardId={card.id} />);
        expect(await screen.findByTestId('explain-note')).toHaveTextContent('Hà: Nghĩa là rất nhiều.');
        fireEvent.click(screen.getByRole('button', { name: 'Chưa rõ' }));
        expect(await screen.findByText('Bạn thấy chưa rõ.')).toBeInTheDocument();
        expect(rate).toHaveBeenCalledWith('e1', false);
    });
});
