import { describe, expect, it } from 'vitest';
import { DEFAULT_OPTIONS } from './video-options';
import { matchesPreset, presetNameError, type Preset } from './video-presets';

const p: Preset = { id: 'a', product: 'lexica', name: 'Chậm rãi', options: { speed: 0.8 } };

describe('presetNameError', () => {
    it('accepts a new name and rejects empty, long and repeated ones', () => {
        expect(presetNameError('Nhanh', [p])).toBe('');
        expect(presetNameError('  ', [p])).not.toBe('');
        expect(presetNameError('x'.repeat(41), [p])).not.toBe('');
        expect(presetNameError(' chậm rãi ', [p])).toBe('Đã có mẫu tên này');
    });
    it('lets a preset keep its own name', () => {
        expect(presetNameError('Chậm rãi', [p], 'a')).toBe('');
    });
});

describe('matchesPreset', () => {
    it('compares after clean-up, so missing fields count as defaults', () => {
        expect(matchesPreset({ ...DEFAULT_OPTIONS, speed: 0.8 }, p)).toBe(true);
        expect(matchesPreset(DEFAULT_OPTIONS, p)).toBe(false);
    });
});
