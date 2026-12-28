import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';

const capture = vi.fn();
vi.mock('../../app/lib/productAnalytics', () => ({ capture: (...a: unknown[]) => capture(...a) }));

import BlendCard from '../../app/components/BlendCard';
import { BLEND_MIN_WORDS, blendTried, markBlendTried } from '../../app/lib/dial/seen';
import { useLexicaStore } from '../../app/store/lexicaStore';

const words = (n: number) => new Set(Array.from({ length: n }, (_, i) => `v${i}`));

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
        useLexicaStore.setState({ learnedWords: words(12) });
    });

    it('leads to Blend, and says it was seen', async () => {
        render(<BlendCard />);
        const card = await screen.findByTestId('blend-card');
        expect(card).toHaveTextContent('Đọc tiếng Việt, gặp từ của bạn');
        expect(card).toHaveAttribute('href', '/blend?from=home');
        // The card is in the DOM a moment before React runs the effect that reports it.
        await waitFor(() => expect(capture).toHaveBeenCalledWith('blend_card_view', { from: 'home' }));
        fireEvent.click(card);
        expect(capture).toHaveBeenCalledWith('blend_card_click', { from: 'home' });
    });

    it('stays away for a learner with few words', async () => {
        useLexicaStore.setState({ learnedWords: words(BLEND_MIN_WORDS - 1) });
        const { container } = render(<BlendCard />);
        await act(async () => { await new Promise((r) => setTimeout(r, 10)); });
        expect(container).toBeEmptyDOMElement();
    });

    it('stays once Blend was tried, without counting as an introduction again', async () => {
        markBlendTried();
        render(<BlendCard />);
        expect(await screen.findByTestId('blend-card')).toBeVisible();
        await act(async () => { await new Promise((r) => setTimeout(r, 10)); });
        expect(capture).not.toHaveBeenCalled();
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
