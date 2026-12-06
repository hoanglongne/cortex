import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock('../../app/lib/productAnalytics', () => ({ capture: vi.fn() }));
const status = vi.fn();
const join = vi.fn();
const leave = vi.fn();
const report = vi.fn();
vi.mock('../../app/lib/anon', async (orig) => ({
    ...(await orig<typeof import('../../app/lib/anon')>()),
    anonStatus: () => status(),
    anonJoin: (...a: unknown[]) => join(...a),
    anonLeave: () => leave(),
    anonReport: (...a: unknown[]) => report(...a),
}));
vi.mock('../../app/lib/buddySocial', async (orig) => ({ ...(await orig<typeof import('../../app/lib/buddySocial')>()), buddyDueGet: async () => [] }));

import AnonCard from '../../app/buddy/AnonCard';

const pair = { id: 'p1', partner: 'handle-1', alias: 'Rùa Chăm 42', my_alias: 'Cú Vui 17', since: new Date().toISOString(), last_action_at: null };

/** Issue #280: opt in, wait, get an alias, leave or report. */
describe('AnonCard', () => {
    beforeEach(() => {
        status.mockReset();
        join.mockReset();
        leave.mockReset();
        report.mockReset();
    });

    it('offers to pair someone with no buddy, then waits', async () => {
        status.mockResolvedValue({ state: 'off' });
        join.mockResolvedValue({ state: 'waiting', level: 2, since: new Date().toISOString() });
        const onChange = vi.fn();
        render(<AnonCard hasBuddies={false} onChange={onChange} />);
        fireEvent.click(await screen.findByRole('button', { name: /Ghép bạn cho mình/ }));
        expect(await screen.findByText(/Đang tìm người cùng trình độ/)).toBeInTheDocument();
        expect(join).toHaveBeenCalledWith(expect.any(Number));
        expect(onChange).toHaveBeenLastCalledWith(false);
    });

    it('shows only the alias once paired, with the quiz and no gifts', async () => {
        status.mockResolvedValue({ state: 'paired', level: 2, pair });
        const onChange = vi.fn();
        render(<AnonCard hasBuddies={false} onChange={onChange} />);
        expect(await screen.findByText('Rùa Chăm 42')).toBeInTheDocument();
        expect(screen.getByText(/Cú Vui 17/)).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /Đố bạn/ })).toBeInTheDocument();
        expect(screen.queryByRole('button', { name: /Tặng từ/ })).toBeNull();
        expect(screen.queryByRole('button', { name: /Nhờ đặt câu/ })).toBeNull();
        expect(onChange).toHaveBeenLastCalledWith(true);
    });

    it('asks before leaving, then turns it off', async () => {
        status.mockResolvedValue({ state: 'paired', level: 2, pair });
        leave.mockResolvedValue({ state: 'off' });
        render(<AnonCard hasBuddies={false} onChange={() => {}} />);
        fireEvent.click(await screen.findByRole('button', { name: 'Dừng ghép' }));
        expect(leave).not.toHaveBeenCalled();
        fireEvent.click(within(screen.getByRole('alert')).getByRole('button', { name: 'Dừng ghép' }));
        await waitFor(() => expect(leave).toHaveBeenCalledTimes(1));
        expect(await screen.findByRole('button', { name: /Ghép bạn cho mình/ })).toBeInTheDocument();
    });

    it('reports after a confirmation', async () => {
        status.mockResolvedValue({ state: 'paired', level: 2, pair });
        report.mockResolvedValue({ state: 'off' });
        render(<AnonCard hasBuddies={false} onChange={() => {}} />);
        fireEvent.click(await screen.findByRole('button', { name: 'Báo cáo' }));
        expect(screen.getByRole('alert')).toHaveTextContent('không bao giờ được ghép lại');
        fireEvent.click(within(screen.getByRole('alert')).getByRole('button', { name: 'Báo cáo' }));
        await waitFor(() => expect(report).toHaveBeenCalledTimes(1));
    });

    it('stays quiet when the server cannot be reached', async () => {
        status.mockRejectedValue(new Error('offline'));
        render(<AnonCard hasBuddies={true} onChange={() => {}} />);
        expect(await screen.findByText(/Muốn thêm một người học cùng/)).toBeInTheDocument();
    });
});
