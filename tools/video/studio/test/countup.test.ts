import assert from 'node:assert/strict';
import { test } from 'node:test';
import { countUp } from '../src/countup.ts';

test('counts a plain figure from 0 to the value, keeping its unit', () => {
    assert.equal(countUp('87%', 0, 1), '0%');
    assert.equal(countUp('87%', 5, 1), '87%');
    assert.equal(countUp('3x', 5, 1), '3x');
    const mid = Number(countUp('100', 1.4, 1).replace(/\D/g, ''));
    assert.ok(mid > 0 && mid < 100);
});
test('keeps thousands separators', () => {
    assert.equal(countUp('10,000+', 9, 1), '10,000+');
    assert.equal(countUp('1.500', 9, 1), '1.500');
    assert.match(countUp('10,000', 1.3, 1), /^\d{1,3}(,\d{3})?$/);
});
test('leaves anything else as it is', () => {
    assert.equal(countUp('Top 1', 0, 1), 'Top 0');
    assert.equal(countUp('3.5', 0, 1), '3.5');
    assert.equal(countUp('mười', 0, 1), 'mười');
});
