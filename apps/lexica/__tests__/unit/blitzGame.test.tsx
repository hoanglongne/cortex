import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import McqGame from '../../app/play/McqGame';

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

it('Chớp: a wrong answer costs three seconds and comes back three questions later', () => {
    const rounds = Array.from({ length: 6 }, (_, i) => ({ cardId: `c${i}`, prompt: `nghĩa ${i}`, options: [`đúng ${i}`, `sai ${i}`], answer: 0 }));
    render(<McqGame mode="blitz" rounds={rounds} onAgain={() => {}} />);
    fireEvent.click(screen.getByText('sai 0'));
    expect(screen.getByText('57s')).toBeTruthy();
    act(() => void vi.advanceTimersByTime(1450));
    for (const i of [1, 2, 3]) {
        fireEvent.click(screen.getByText(`đúng ${i}`));
        act(() => void vi.advanceTimersByTime(750));
    }
    expect(screen.getByText('nghĩa 0')).toBeTruthy();
    expect(screen.getByTestId('blitz-again')).toBeTruthy();
    // Wrong a second time: not asked a third
    fireEvent.click(screen.getByText('sai 0'));
    act(() => void vi.advanceTimersByTime(1450));
    for (const i of [4, 5]) {
        fireEvent.click(screen.getByText(`đúng ${i}`));
        act(() => void vi.advanceTimersByTime(750));
    }
    expect(screen.getByTestId('game-over')).toBeTruthy();
});
