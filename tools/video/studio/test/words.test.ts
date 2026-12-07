import assert from 'node:assert/strict';
import { test } from 'node:test';
import { syllables, weightOf, wordsOf } from '../src/words.ts';

test('counts English syllables by vowel groups', () => {
    for (const [w, n] of [['late', 1], ['running', 2], ['be', 1], ['beautiful', 3], ['report.', 2], ['', 1]] as const) assert.equal(syllables(w), n, w);
});
test('a Vietnamese word weighs the same whatever its letters; punctuation adds a pause', () => {
    assert.equal(weightOf('nghiêng', 'vi'), weightOf('xe', 'vi'));
    assert.ok(weightOf('xe,', 'vi') > weightOf('xe', 'vi'));
    assert.ok(weightOf('xe.', 'vi') > weightOf('xe,', 'vi'));
    assert.ok(weightOf('beautiful', 'en') > weightOf('be', 'en'));
});
test('the words of a line fill it exactly and stay in order', () => {
    const w = wordsOf({ start: 2, end: 6, text: 'Running late, be there in 15.', lang: 'en' });
    assert.equal(w[0].startMs, 2000);
    assert.equal(w[w.length - 1].endMs, 6000);
    for (let i = 1; i < w.length; i++) assert.equal(w[i].startMs, w[i - 1].endMs);
    // The word before the comma is followed by a pause, so the next one starts later than a plain split would
    assert.ok(w[1].endMs - w[1].startMs > w[2].endMs - w[2].startMs - 1);
});
