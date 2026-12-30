/** Unit tests for the helper that repeats a test for every value of a list. */
import { describe, it, expect } from 'vitest';
import { testEach, testEachFound } from '../support/test-each';

describe('testEach', () => {
  it('gives every value once, in the order of the list', () => {
    const seen: string[] = [];
    testEach(['first', 'second', 'third'], (value) => { seen.push(value); });
    expect(seen).toEqual(['first', 'second', 'third']);
  });

  it('refuses an empty list, because its tests would silently disappear', () => {
    expect(() => testEach([], () => {})).toThrow(/empty list/);
  });
});

describe('testEachFound', () => {
  it('gives every value once, and accepts an empty list', () => {
    const seen: string[] = [];
    testEachFound(['only'], (value) => { seen.push(value); });
    testEachFound([], () => { seen.push('never'); });
    expect(seen).toEqual(['only']);
  });
});
