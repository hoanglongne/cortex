import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ACCENTS, BASE, C, makeTheme, THEMES, type Theme } from '../src/theme.ts';

test('the default theme is the Style C palette', () => {
    assert.deepEqual(makeTheme({}), C);
    assert.deepEqual(makeTheme({ theme: 'kem' }), C);
    assert.equal(makeTheme({}).lime, '#C6F432');
    assert.equal(makeTheme({}).lineK, 1);
});

test('the accent changes lime only, and makes a new object each time', () => {
    const sky = makeTheme({ accent: 'sky' });
    assert.equal(sky.lime, ACCENTS.sky);
    assert.equal(sky.ink, BASE.ink);
    assert.equal(C.lime, '#C6F432', 'the shared palette is not changed');
    assert.notEqual(makeTheme({ accent: 'sky' }), sky);
});

/** WCAG contrast ratio of two #rrggbb colours */
function contrast(a: string, b: string) {
    const lum = (hex: string) => {
        const [r, g, bl] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(v => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
        return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
    };
    const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
    return (hi + 0.05) / (lo + 0.05);
}

test('every look keeps text readable: on its canvas, and on its cards and fills', () => {
    for (const name of THEMES) {
        for (const accent of Object.keys(ACCENTS) as (keyof typeof ACCENTS)[]) {
            const t: Theme = makeTheme({ theme: name, accent });
            for (const bg of t.tints) {
                assert.ok(contrast(t.fg, bg) >= 4.5, `${name}: fg on ${bg}`);
                assert.ok(contrast(t.fgMuted, bg) >= 4.5, `${name}: fgMuted on ${bg}`);
                assert.ok(contrast(t.fgSubtle, bg) >= 4.5, `${name}: fgSubtle on ${bg}`);
            }
            for (const fill of [t.surface, t.surface2, t.lime, t.sky, t.pink, t.peach, t.rose]) assert.ok(contrast(t.ink, fill) >= 4.5, `${name}/${accent}: ink on ${fill}`);
        }
    }
});

test('a look changes the colours and the shape, never the cards being light', () => {
    assert.equal(makeTheme({ theme: 'toi' }).bg, '#141414');
    assert.equal(makeTheme({ theme: 'toi' }).shadowColor, makeTheme({}).lime);
    assert.equal(makeTheme({ theme: 'toi-gian' }).soft, true);
    assert.equal(makeTheme({ theme: 'so-tay' }).paper, true);
    assert.equal(makeTheme({ theme: 'so-tay' }).tints.length, 1);
});

test('shapes override the look; auto leaves it', () => {
    assert.deepEqual(makeTheme({ shape: 'auto' }), C);
    assert.deepEqual(makeTheme({ shape: 'khoi' }), C);
    assert.equal(makeTheme({ shape: 'mem' }).soft, true);
    assert.equal(makeTheme({ shape: 'vien' }).shadowK, 0);
    assert.equal(makeTheme({ theme: 'toi-gian', shape: 'khoi' }).soft, false);
    assert.equal(makeTheme({ theme: 'toi-gian' }).soft, true);
});

test('tuong-phan is yellow unless another accent is chosen; the font follows the spec', () => {
    assert.equal(makeTheme({ theme: 'tuong-phan' }).lime, '#FFE600');
    assert.equal(makeTheme({ theme: 'tuong-phan', accent: 'sky' }).lime, ACCENTS.sky);
    assert.match(makeTheme({ font: 'mono' }).font, /JetBrains Mono/);
});
