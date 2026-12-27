/** Unit tests for static/assets/js/top-button.js: when the "Back to top" button is worth showing. */
import { describe, it, expect } from 'vitest';
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { shouldShow } = require('../../static/assets/js/top-button.js') as { shouldShow(scrolledDown: number, windowHeight: number): boolean };

describe('shouldShow', () => {
  it.each([
    ['at the top', 0, 800, false],
    ['exactly one screen down', 800, 800, false],
    ['just past one screen', 801, 800, true],
    ['far down on a phone', 9000, 640, true],
    ['pulled above the top (bounce on a phone)', -50, 800, false],
    ['in a window without a height', 100, 0, false],
  ])('%s', (_label, scrolledDown, windowHeight, expected) => {
    expect(shouldShow(scrolledDown, windowHeight)).toBe(expected);
  });
});
