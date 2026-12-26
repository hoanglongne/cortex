import { describe, expect, it, vi } from 'vitest';
import { render } from '@testing-library/react';

const capture = vi.fn();
vi.mock('../../app/lib/productAnalytics', () => ({ capture: (...a: unknown[]) => capture(...a) }));

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn(), back: vi.fn() }) }));

import StatsPage from '../../app/stats/page';

/** Issue #215: opening Thống kê is measured once per visit, with what the story said. */
describe('StatsPage analytics', () => {
    it('sends stats_view once, even when it re-renders', () => {
        const { rerender } = render(<StatsPage />);
        rerender(<StatsPage />);
        const views = capture.mock.calls.filter(([e]) => e === 'stats_view');
        expect(views).toHaveLength(1);
        expect(views[0][1]).toMatchObject({ empty: true, badges: 0, learned: 0 });
    });
});
