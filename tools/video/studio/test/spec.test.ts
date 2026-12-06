import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';
import { checkSpec } from '../src/spec.ts';

const samples = readdirSync(new URL('../samples', import.meta.url)).filter(f => f.endsWith('.json'));

test('every sample is a valid spec', () => {
    assert.ok(samples.length > 0);
    for (const f of samples) {
        const r = checkSpec(JSON.parse(readFileSync(new URL(`../samples/${f}`, import.meta.url), 'utf8')));
        assert.ok(r.ok, `${f}: ${!r.ok && r.errors.join('; ')}`);
    }
});

test('broken specs give plain errors', () => {
    const r = checkSpec({ format: 'lexica-video/2', title: 'x', duration: 3, scenes: [{ type: 'card', start: 2, end: 5, text: 'a' }, { type: 'chat', start: 0, end: 1, messages: [] }] });
    assert.equal(r.ok, false);
    const errors = !r.ok ? r.errors.join('\n') : '';
    assert.match(errors, /scenes\.1\.messages/);
    const late = checkSpec({ format: 'lexica-video/2', title: 'x', duration: 3, scenes: [{ type: 'card', start: 2, end: 5, text: 'a' }] });
    assert.ok(!late.ok && late.errors.some(e => e.includes('kết thúc sau khi video hết')));
    assert.equal(checkSpec({ format: 'lexica-video/1' }).ok, false);
});

test('defaults: 9:16, 30 fps, no captions', () => {
    const r = checkSpec({ format: 'lexica-video/2', title: 'x', duration: 2, scenes: [] });
    assert.ok(r.ok);
    if (r.ok) assert.deepEqual([r.spec.size, r.spec.fps, r.spec.captions], ['9:16', 30, []]);
});

test('every spec in the shared fixture (what the dashboard builds for the preview) passes the studio schema, with or without sound', () => {
    const fixture = JSON.parse(readFileSync(new URL('../../fixtures/specs.json', import.meta.url), 'utf8')) as { cases: { name: string; spec: Record<string, unknown> }[] };
    for (const c of fixture.cases) {
        const { audio: _audio, ...silent } = c.spec;
        for (const spec of [c.spec, silent]) {
            const r = checkSpec(spec);
            assert.ok(r.ok, `${c.name}: ${r.ok ? '' : r.errors.join('; ')}`);
        }
    }
});
