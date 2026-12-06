import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ACCENTS, BASE, makeTheme } from '../src/theme.ts';

test('the default theme is the Style C palette', () => {
    assert.deepEqual(makeTheme({}), BASE);
    assert.equal(makeTheme({}).lime, '#C6F432');
});

test('the accent changes lime only, and makes a new object each time', () => {
    const sky = makeTheme({ accent: 'sky' });
    assert.equal(sky.lime, ACCENTS.sky);
    assert.equal(sky.ink, BASE.ink);
    assert.equal(BASE.lime, '#C6F432', 'the shared palette is not changed');
    assert.notEqual(makeTheme({ accent: 'sky' }), sky);
});
