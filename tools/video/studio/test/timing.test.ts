import assert from 'node:assert/strict';
import { test } from 'node:test';
import { sfxEvents } from '../src/timing.ts';
import { pagesOf, wordsOf } from '../src/words.ts';

test('words share the line time by length, in order, end to end', () => {
    const w = wordsOf({
        start: 1,
        end: 3,
        text: 'Running late, be there',
        lang: 'en',
    });
    assert.equal(w.length, 4);
    assert.equal(w[0].startMs, 1000);
    assert.equal(w[3].endMs, 3000);
    assert.ok(w[0].endMs - w[0].startMs > w[2].endMs - w[2].startMs); // "Running" longer than "be"
});

test('pages stay inside one line and keep its language', () => {
    const pages = pagesOf([
        {
            start: 0,
            end: 4,
            text: 'Kẹt xe mà nhắn sếp nước ngoài cả đoạn dài thì hơi thừa nha',
            lang: 'vi',
        },
        { start: 4, end: 5.5, text: 'Running late, be there in 15.', lang: 'en' },
    ]);
    assert.ok(pages.length >= 3);
    assert.ok(
        pages.every(p => p.tokens.length >= 3),
        'no stray one-word page',
    );
    const en = pages.filter(p => p.lang === 'en');
    assert.equal(en.length, 1);
    assert.equal(en[0].startMs, 4000);
    const lastVi = pages.filter(p => p.lang === 'vi').at(-1)!;
    assert.equal(lastVi.startMs + lastVi.durationMs, 4000);
});

test('sounds: one per item at its beat, marks get their own, none at the very start', () => {
    const ev = sfxEvents([
        { type: 'card', start: 0, end: 2, text: 'x' },
        {
            type: 'chat',
            start: 2,
            end: 6,
            beats: [2.5, 4],
            messages: [
                { text: 'a', mark: 'wrong' },
                { text: 'b', mark: 'right' },
            ],
        },
        {
            type: 'phone',
            start: 6,
            end: 9,
            video: 'v.mp4',
            steps: [
                { at: 1, label: 'tap', x: 0.5, y: 0.5 },
                { at: 2, label: 'read' },
            ],
        },
    ]);
    assert.deepEqual(
        ev.map(e => `${e.kind}@${e.at}`),
        ['scene@2', 'wrong@2.5', 'right@4', 'scene@6', 'tap@7'],
    );
});

test('every word after the first keeps its space, also on a joined last page', () => {
    for (const text of ['Short and polite beats long and sorry.', 'đoạn, nhắn gọn thôi.', 'Running late, be there in 15.']) {
        const pages = pagesOf([{ start: 0, end: 3, text, lang: 'en' }]);
        const said = pages.map(p => p.tokens.map(t => t.text).join('')).join(' ');
        assert.equal(said, text, text);
        for (const p of pages)
            assert.ok(
                p.tokens.every((t, i) => i === 0 || t.text.startsWith(' ')),
                `${text}: ${JSON.stringify(p.tokens.map(t => t.text))}`,
            );
    }
});

test('pages of at most N words split the line evenly, in order, with no stray last page', () => {
    const cue = { start: 0, end: 4, text: 'one two three four five six seven', lang: 'en' as const };
    const pages = pagesOf([cue], undefined, 3);
    assert.deepEqual(
        pages.map(p => p.tokens.length),
        [3, 2, 2],
    );
    assert.equal(pages[0].text, 'one two three');
    assert.equal(pages[0].startMs, 0);
    for (let i = 1; i < pages.length; i++) assert.equal(pages[i].startMs, pages[i - 1].startMs + pages[i - 1].durationMs, 'each page lasts until the next starts');
    assert.equal(pages.at(-1)!.startMs + pages.at(-1)!.durationMs, 4000, 'the last page holds to the end of the line');
    assert.equal(pages[1].tokens[0].text, 'four', 'a page starts without a leading space');
    assert.equal(pagesOf([cue]).length, pagesOf([cue], undefined, undefined).length, 'without a limit the old pages are unchanged');
});
