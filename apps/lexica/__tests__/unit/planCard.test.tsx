import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';

vi.mock('../../app/lib/productAnalytics', () => ({ capture: vi.fn() }));
const get = vi.fn();
const set = vi.fn();
const watch = vi.fn();
const nudge = vi.fn();
const mute = vi.fn();
vi.mock('../../app/lib/plan', async (orig) => ({
    ...(await orig<typeof import('../../app/lib/plan')>()),
    planGet: () => get(),
    planSet: (...a: unknown[]) => set(...a),
    planWatch: () => watch(),
    planNudge: (...a: unknown[]) => nudge(...a),
    planMute: (...a: unknown[]) => mute(...a),
}));

import PlanCard from '../../app/buddy/PlanCard';

const buddies = [{ id: 'b1', nickname: 'Hà', pairId: 'p', duoStreak: 0, targetWords: 10, today: null }];
const empty = { plan: null, nudge: null, returned: 0 };

describe('PlanCard (issue #283)', () => {
    beforeEach(() => {
        [get, set, watch, nudge, mute].forEach((f) => f.mockReset());
        get.mockResolvedValue(empty);
        watch.mockResolvedValue([]);
        set.mockResolvedValue({ ok: true });
        nudge.mockResolvedValue({ ok: true });
        mute.mockResolvedValue({ ok: true });
    });

    it('invites me to set a plan and saves it with a watcher', async () => {
        render(<PlanCard buddies={buddies} reloadKey={0} />);
        fireEvent.click(await screen.findByRole('button', { name: 'Đặt kế hoạch' }));
        fireEvent.change(screen.getByLabelText('Theo dõi'), { target: { value: 'b1' } });
        fireEvent.click(screen.getByRole('button', { name: 'Lưu' }));
        await waitFor(() => expect(set).toHaveBeenCalledWith('dinner', '20:00', 'b1'));
    });

    it('shows my plan as a sentence and lets me mute nudges', async () => {
        get.mockResolvedValue({ plan: { cue: 'bed', at_time: '22:00', watcher: 'b1', watcher_name: 'Hà', muted: false }, nudge: null, returned: 0 });
        render(<PlanCard buddies={buddies} reloadKey={0} />);
        expect(await screen.findByText('Nếu trước khi ngủ thì mình học Lexica lúc 22:00.')).toBeInTheDocument();
        fireEvent.click(screen.getByRole('button', { name: 'Tắt nhắc' }));
        await waitFor(() => expect(mute).toHaveBeenCalledWith(true));
    });

    it('shows a nudge I received', async () => {
        get.mockResolvedValue({ plan: null, nudge: { from_name: 'Hà', day: '2026-12-06' }, returned: 0 });
        render(<PlanCard buddies={buddies} reloadKey={0} />);
        expect(await screen.findByTestId('plan-nudge')).toHaveTextContent('Hà nhắc bạn');
    });

    it('lets a watcher nudge once, then shows it was sent', async () => {
        watch.mockResolvedValue([{ user_id: 'u9', name: 'Nam', cue: 'dinner', at_time: '20:00', missed: 3, muted: false, nudged_today: false }]);
        render(<PlanCard buddies={buddies} reloadKey={0} />);
        expect(await screen.findByTestId('plan-watched')).toHaveTextContent('Nam đã lỡ 3 ngày');
        fireEvent.click(screen.getByRole('button', { name: 'Nhắc nhẹ' }));
        await waitFor(() => expect(nudge).toHaveBeenCalledWith('u9'));
        expect(await screen.findByText('Đã nhắc')).toBeInTheDocument();
    });

    it('does not offer a nudge to someone who muted', async () => {
        watch.mockResolvedValue([{ user_id: 'u9', name: 'Nam', cue: 'dinner', at_time: '20:00', missed: 2, muted: true, nudged_today: false }]);
        render(<PlanCard buddies={buddies} reloadKey={0} />);
        expect(await screen.findByText('Đã tắt nhắc')).toBeInTheDocument();
        expect(screen.queryByRole('button', { name: 'Nhắc nhẹ' })).toBeNull();
    });
});
