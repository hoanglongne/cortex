import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';

const capture = vi.fn();
vi.mock('../../app/lib/productAnalytics', () => ({ capture: (...a: unknown[]) => capture(...a) }));

import BlendCard from '../../app/components/BlendCard';
import { BLEND_MIN_WORDS, blendTried, markBlendTried, showBlendIntro } from '../../app/lib/dial/seen';
import { useLexicaStore } from '../../app/store/lexicaStore';

const words = (n: number) => new Set(Array.from({ length: n }, (_, i) => `v${i}`));

describe('showBlendIntro (issue #221)', () => {
    it('needs enough words, not tried, not put away', () => {
        expect(showBlendIntro({ words: BLEND_MIN_WORDS, tried: false, dismissed: false })).toBe(true);
        expect(showBlendIntro({ words: BLEND_MIN_WORDS - 1, tried: false, dismissed: false })).toBe(false);
        expect(showBlendIntro({ words: 50, tried: true, dismissed: false })).toBe(false);
        expect(showBlendIntro({ words: 50, tried: false, dismissed: true })).toBe(false);
    });
});

describe('tried flag', () => {
    beforeEach(() => localStorage.clear());
    it('is set once and reports the first time only', () => {
        expect(blendTried()).toBe(false);
        expect(markBlendTried()).toBe(true);
        expect(markBlendTried()).toBe(false);
        expect(blendTried()).toBe(true);
    });
});

describe('BlendCard', () => {
    beforeEach(() => {
        localStorage.clear();
        capture.mockReset();
        useLexicaStore.setState({ learnedWords: words(12), tipsDismissed: {} });
    });

    it('introduces Blend with a link to try it, and says it was seen', async () => {
        render(<BlendCard />);
        const card = await screen.findByTestId('blend-card');
        expect(card).toHaveTextContent('Đọc tiếng Việt, gặp từ của bạn');
        expect(screen.getByRole('link', { name: 'Thử Blend' })).toHaveAttribute('href', '/blend?from=home');
        expect(capture).toHaveBeenCalledWith('blend_card_view', { from: 'home' });
        fireEvent.click(screen.getByRole('link', { name: 'Thử Blend' }));
        expect(capture).toHaveBeenCalledWith('blend_card_click', { from: 'home' });
    });

    it('stays away for a learner with few words', async () => {
        useLexicaStore.setState({ learnedWords: words(3) });
        const { container } = render(<BlendCard />);
        await act(async () => { await new Promise((r) => setTimeout(r, 10)); });
        expect(container).toBeEmptyDOMElement();
    });

    it('is gone once Blend was tried', async () => {
        markBlendTried();
        const { container } = render(<BlendCard />);
        await act(async () => { await new Promise((r) => setTimeout(r, 10)); });
        expect(container).toBeEmptyDOMElement();
    });

    it('goes away for the week when put away', async () => {
        render(<BlendCard />);
        fireEvent.click(await screen.findByRole('button', { name: 'Ẩn tuần này' }));
        expect(screen.queryByTestId('blend-card')).toBeNull();
    });
});

import { checklist } from '../../app/lib/guide';

describe('first-week checklist (issue #221)', () => {
    const facts = { words: 12, recalls: 0, remembered: 0, met: 0, spoken: 0, sentences: 0, sightings: 0, pledged: false, lived: 0, daysStudied: 1, due: 0, hard: 0, hunt: null, weekday: 1, daysSinceStart: 1, tier: 1 };
    it('asks to try Blend, and ticks it once it was tried', () => {
        const item = (f: typeof facts & { blendTried?: boolean }) => checklist(f).find((i) => i.id === 'blend');
        expect(item(facts)?.done).toBe(false);
        expect(item(facts)?.href).toBe('/blend?from=guide');
        expect(item({ ...facts, blendTried: true })?.done).toBe(true);
    });
});
