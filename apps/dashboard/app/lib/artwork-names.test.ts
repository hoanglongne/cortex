import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ARTWORK_NAMES } from './script';

const tool = resolve(__dirname, '../../../../tools/video');

describe('artwork names', () => {
    it('match the drawings in the studio and the Python tool', () => {
        const studio = readFileSync(resolve(tool, 'studio/src/artwork/index.tsx'), 'utf8');
        const drawn = [...studio.matchAll(/^\s+'?([a-z-]+)'?: \{ label/gm)].map(m => m[1]);
        expect(drawn).toEqual(ARTWORK_NAMES);
        const py = readFileSync(resolve(tool, 'lexvid/spec.py'), 'utf8');
        const list = py.match(/ARTWORK_NAMES = \[(.*?)\]/)![1];
        expect([...list.matchAll(/'([^']+)'/g)].map(m => m[1])).toEqual(ARTWORK_NAMES);
    });
});
