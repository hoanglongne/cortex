import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }), useSearchParams: () => new URLSearchParams('id=r1') }));
vi.mock('../../app/context/AuthContext', () => ({ useAuth: () => ({ user: { id: 'me' }, loading: false }) }));
vi.mock('../../app/lib/buddy', () => ({ getMyBuddies: async () => [{ id: 'b1', nickname: 'Hà' }] }));
vi.mock('../../app/lib/productAnalytics', () => ({ capture: vi.fn() }));
const send = vi.fn();
const take = vi.fn();
const finish = vi.fn();
const result = vi.fn();
vi.mock('../../app/lib/race', async (orig) => ({
    ...(await orig<typeof import('../../app/lib/race')>()),
    raceSend: (...a: unknown[]) => send(...a),
    raceTake: (...a: unknown[]) => take(...a),
    raceFinish: (...a: unknown[]) => finish(...a),
    raceResult: (...a: unknown[]) => result(...a),
}));

import SendRace from '../../app/components/SendRace';
import RaceRoute from '../../app/buddy/race/page';
import { saveLastRace, type RaceResult, type RaceTake } from '../../app/lib/race';
import { localDate } from '../../app/lib/engagement/ghost';

const questions = Array.from({ length: 5 }, (_, i) => ({ card_id: `c${i}`, kind: 'meaning' as const, prompt: `Word ${i}`, options: ['a', 'b', 'c', 'd'], answer: 1 }));

describe('SendRace (issue #279)', () => {
    beforeEach(() => {
        localStorage.clear();
        send.mockReset();
    });

    it('is hidden when there is no session to send', () => {
        const { container } = render(<SendRace />);
        expect(container).toBeEmptyDOMElement();
    });

    it('sends the last session to a buddy', async () => {
        const run = { questions, timeline: questions.map((_, i) => [(i + 1) * 1000, 1] as [number, 0 | 1]) };
        saveLastRace(run, localDate());
        send.mockResolvedValue({ id: 'r9' });
        render(<SendRace />);
        fireEvent.click(await screen.findByRole('button', { name: 'Hà' }));
        await waitFor(() => expect(screen.getByRole('button', { name: 'Đã gửi Hà' })).toBeDisabled());
        expect(send).toHaveBeenCalledWith('b1', run);
    });

    it('shows why a send failed', async () => {
        saveLastRace({ questions, timeline: questions.map((_, i) => [(i + 1) * 1000, 1] as [number, 0 | 1]) }, localDate());
        send.mockRejectedValue(new Error('Hôm nay bạn đã gửi 5 bản đua rồi.'));
        render(<SendRace />);
        fireEvent.click(await screen.findByRole('button', { name: 'Hà' }));
        expect(await screen.findByText(/đã gửi 5 bản đua/)).toBeInTheDocument();
    });
});

const raceTakeData: RaceTake = { id: 'r1', expires_at: '2026-12-10T00:00:00Z', with_name: 'Hà', timeline: [[1000, 1], [2000, 0], [3000, 1], [4000, 1], [5000, 1]], questions: questions.map((q) => ({ card_id: q.card_id, kind: q.kind, prompt: q.prompt, options: q.options })) };
const done: RaceResult = {
    id: 'r1', with_name: 'Hà', sent_by_me: false, total: 5,
    sender: { correct: 4, ms: 5000, timeline: raceTakeData.timeline },
    receiver: { correct: 5, ms: 9000, timeline: questions.map((_, i) => [(i + 1) * 1800, 1] as [number, 0 | 1]) },
    winner: 'receiver', questions,
};

describe('Race page (issue #279)', () => {
    beforeEach(() => {
        vi.useFakeTimers({ shouldAdvanceTime: true });
        take.mockReset().mockResolvedValue(raceTakeData);
        finish.mockReset().mockResolvedValue(done);
        result.mockReset().mockRejectedValue(new Error('not finished'));
    });
    afterEach(() => vi.useRealTimers());

    it('plays the questions with a pace bar for each side, then shows the result', async () => {
        render(<RaceRoute />);
        expect(await screen.findByText('Word 0')).toBeInTheDocument();
        expect(screen.getByTestId('race-pace')).toBeInTheDocument();
        for (let i = 0; i < 5; i++) {
            fireEvent.click(screen.getAllByRole('button', { name: /^\S?\s?[abcd]$/ })[1]);
            await act(async () => {
                await vi.advanceTimersByTimeAsync(400);
            });
        }
        expect(await screen.findByTestId('race-result')).toHaveTextContent('Bạn thắng!');
        expect(finish).toHaveBeenCalledTimes(1);
        const [id, choices] = finish.mock.calls[0];
        expect(id).toBe('r1');
        expect(choices).toHaveLength(5);
        expect(choices[0][0]).toBe(1);
    });

    it('opens a finished race straight on its result', async () => {
        result.mockReset().mockResolvedValue(done);
        render(<RaceRoute />);
        expect(await screen.findByTestId('race-result')).toBeInTheDocument();
        expect(take).not.toHaveBeenCalled();
    });
});
