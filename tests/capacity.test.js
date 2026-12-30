import {describe, it} from 'node:test';
import assert from 'node:assert/strict';
import {CAPACITY_ERROR_MESSAGE, parseMinCapacity} from '../src/capacity.js';

describe('parseMinCapacity', () => {
  it('returns null value for empty, undefined, null, or whitespace-only input', () => {
    for (const raw of [undefined, null, '', '   ', '\t\n']) {
      assert.deepEqual(parseMinCapacity(raw), {ok: true, value: null});
    }
  });

  it('parses valid positive decimal integers and trims surrounding whitespace', () => {
    assert.deepEqual(parseMinCapacity('1'), {ok: true, value: 1});
    assert.deepEqual(parseMinCapacity('8'), {ok: true, value: 8});
    assert.deepEqual(parseMinCapacity(' 20 '), {ok: true, value: 20});
  });

  it('rejects zero, negatives, decimals, letters, non-decimal notations, leading zeros, and unsafe integers', () => {
    const invalidInputs = [
      '0',
      '-0',
      '-5',
      '1.5',
      '8.0',
      '8.',
      '.8',
      '+8',
      '08',
      'abc',
      '8nguoi',
      '8,0',
      '1e1',
      '1e308',
      '0x8',
      '0o10',
      '0b1000',
      'NaN',
      'Infinity',
      '9007199254740993',
      '999999999999999999999',
      '\u200b8',
      '10 20',
      8,
    ];
    for (const raw of invalidInputs) {
      assert.deepEqual(parseMinCapacity(raw), {ok: false, error: CAPACITY_ERROR_MESSAGE}, `Expected invalid for ${String(raw)}`);
    }
  });
});
