import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseInline, plainText } from '../src/inline.ts';

test('splits a line into plain and marked pieces', () => {
    assert.deepEqual(parseInline('Never say *discuss about* it'), [{ text: 'Never say ' }, { text: 'discuss about', mark: 'hl' }, { text: ' it' }]);
    assert.deepEqual(parseInline('_this_ and ~that~'), [{ text: 'this', mark: 'ul' }, { text: ' and ' }, { text: 'that', mark: 'del' }]);
});
test('leaves text with no marks, snake_case and a lone star alone', () => {
    assert.deepEqual(parseInline('plain text'), [{ text: 'plain text' }]);
    assert.deepEqual(parseInline('my_var_name'), [{ text: 'my_var_name' }]);
    assert.deepEqual(parseInline('5 * 3'), [{ text: '5 * 3' }]);
});
test('plainText drops the marks', () => {
    assert.equal(plainText('a *b* _c_ ~d~'), 'a b c d');
});
