import assert from 'node:assert/strict';
import { test } from 'node:test';
import { AUTO_CYCLE, enterProgress, exitProgress, KINDS, layerStyle, resolveTransitions, TIMING, wipePosition } from '../src/transitions.ts';

test('every transition has its timing', () => {
    for (const k of KINDS) assert.ok(TIMING[k]);
});
test('the first scene and instant transitions arrive finished', () => {
    assert.equal(enterProgress('truot', 0, 0, true), 1);
    assert.equal(enterProgress('mo', 5, 5, false), 1);
    assert.equal(enterProgress('cat', 5, 5, false), 1);
});
test('arrives from 0 to 1 and leaves from 0 to 1', () => {
    assert.equal(enterProgress('truot', 5, 5, false), 0);
    assert.equal(enterProgress('truot', 5.35, 5, false), 1);
    assert.equal(exitProgress('truot', 5, 5), 0);
    assert.equal(exitProgress('truot', 6, 5), 1);
    assert.equal(exitProgress('cat', 6, 5), 0);
});
test('fade keeps the original look', () => {
    assert.deepEqual(layerStyle('mo', 1, 0.5, 1080, 1920), { opacity: 0.5 });
});
test('slides in from the right; the flip never has zero width', () => {
    assert.equal(layerStyle('truot', 0, 0, 1000, 1000).transform, 'translateX(1000px)');
    assert.equal(layerStyle('truot', 1, 0, 1000, 1000).transform, 'translateX(0px)');
    assert.equal(layerStyle('lat', 0, 0, 1000, 1000).transform, 'scaleX(0.001)');
    assert.equal(layerStyle('lat', 1, 0, 1000, 1000).transform, 'scaleX(1)');
});
test('the colour band only shows near the cut', () => {
    assert.equal(wipePosition(0, 10), null);
    assert.ok(Math.abs(wipePosition(10, 10) as number) < 1e-9);
    assert.equal(wipePosition(11, 10), null);
});
test('one kind for the whole video, or its own kind per scene', () => {
    const scenes = [{}, {}, { transition: 'lat' as const }, {}];
    assert.deepEqual(resolveTransitions('truot', scenes), ['mo', 'truot', 'lat', 'truot']);
    assert.deepEqual(resolveTransitions('mo', [{}]), ['mo']);
});
test('tu-dong walks the cycle over the scenes that did not choose, never twice in a row', () => {
    const scenes = Array.from({ length: 9 }, () => ({}) as { transition?: 'lat' });
    const k = resolveTransitions('tu-dong', scenes);
    assert.equal(k[0], 'mo');
    assert.deepEqual(k.slice(1, 5), [...AUTO_CYCLE]);
    for (let i = 2; i < k.length; i++) assert.notEqual(k[i], k[i - 1]);
    // A scene that chose does not use up a turn of the cycle
    assert.deepEqual(resolveTransitions('tu-dong', [{}, {}, { transition: 'cat' }, {}]), ['mo', AUTO_CYCLE[0], 'cat', AUTO_CYCLE[1]]);
});
