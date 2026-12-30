/** Unit tests for static/assets/js/rotator.js: the pure helpers and the timer rules. */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
// eslint-disable-next-line @typescript-eslint/no-require-imports
const Rotator = require('../../static/assets/js/rotator.js');

describe('wrapIndex', () => {
  it.each([
    [0, 5, 0], [4, 5, 4], [5, 5, 0], [6, 5, 1], [-1, 5, 4], [-6, 5, 4], [12, 5, 2],
  ])('wrapIndex(%i, %i) is %i', (index, count, expected) => {
    expect(Rotator.wrapIndex(index, count)).toBe(expected);
  });

  it.each([0, -3, undefined, NaN])('returns 0 when there are %s items', (count) => {
    expect(Rotator.wrapIndex(3, count)).toBe(0);
  });

  it('keeps working with a single item', () => {
    expect(Rotator.wrapIndex(1, 1)).toBe(0);
    expect(Rotator.wrapIndex(-1, 1)).toBe(0);
  });
});

describe('placeAround', () => {
  it.each([
    [0, 0, 5, 0], [1, 0, 5, 1], [2, 0, 5, 2], [3, 0, 5, -2], [4, 0, 5, -1],
    [0, 4, 5, 1], [9, 0, 10, -1], [5, 0, 10, 5], [0, 0, 1, 0],
  ])('item %i stands, with item %i in front of %i, at place %i', (index, current, count, expected) => {
    expect(Rotator.placeAround(index, current, count)).toBe(expected);
  });
});

/** Only the parts of a page element that the controls use. */
function fakeArea() {
  const listeners: Record<string, (event: unknown) => void> = {};
  const area = { addEventListener: (name: string, fn: (event: unknown) => void) => { listeners[name] = fn; } };
  return { area, listeners };
}

describe('connectControls', () => {
  it.each([
    ['to the left', 200, 100, 'next'], ['to the right', 100, 200, 'previous'],
  ])('a swipe %s calls the right move', (_name, startX, endX, move) => {
    const { area, listeners } = fakeArea();
    const rotator = { next: vi.fn(), previous: vi.fn() };
    Rotator.connectControls(area, rotator);
    listeners.touchstart({ touches: [{ clientX: startX, clientY: 0 }], changedTouches: [{ clientX: startX, clientY: 0 }] });
    listeners.touchend({ touches: [], changedTouches: [{ clientX: endX, clientY: 0 }] });
    expect(rotator[move as 'next' | 'previous']).toHaveBeenCalledTimes(1);
  });

  it('a finger that scrolls the page down does not turn anything', () => {
    const { area, listeners } = fakeArea();
    const rotator = { next: vi.fn(), previous: vi.fn() };
    Rotator.connectControls(area, rotator);
    listeners.touchstart({ touches: [{ clientX: 100, clientY: 0 }], changedTouches: [{ clientX: 100, clientY: 0 }] });
    listeners.touchend({ touches: [], changedTouches: [{ clientX: 40, clientY: 300 }] });
    expect(rotator.next).not.toHaveBeenCalled();
    expect(rotator.previous).not.toHaveBeenCalled();
  });
});

describe('connectControls and the keyboard', () => {
  it.each([
    ['ArrowRight alone', {}, 1], ['Alt + ArrowRight (forward in the browser)', { altKey: true }, 0],
    ['Cmd + ArrowRight', { metaKey: true }, 0],
  ])('%s', (_name, modifiers, turns) => {
    const { area, listeners } = fakeArea();
    const rotator = { next: vi.fn(), previous: vi.fn() };
    const preventDefault = vi.fn();
    Rotator.connectControls(area, rotator);
    listeners.keydown({ key: 'ArrowRight', preventDefault, ...modifiers });
    expect(rotator.next).toHaveBeenCalledTimes(turns);
    expect(preventDefault).toHaveBeenCalledTimes(turns);
  });
});

describe('padTwo', () => {
  it.each([[0, '00'], [7, '07'], [9, '09'], [10, '10'], [20, '20']])('padTwo(%i) is %s', (n, text) => {
    expect(Rotator.padTwo(n)).toBe(text);
  });
});

/** A minimal fake of the browser parts the rotator touches. */
function fakeBrowser(options: { reducedMotion?: boolean } = {}) {
  const areaListeners: Record<string, (e?: unknown) => void> = {};
  const docListeners: Record<string, () => void> = {};
  const doc = { hidden: false, addEventListener: (name: string, fn: () => void) => { docListeners[name] = fn; } };
  const win = {
    matchMedia: () => ({ matches: !!options.reducedMotion }),
    setTimeout: globalThis.setTimeout.bind(globalThis),
    clearTimeout: globalThis.clearTimeout.bind(globalThis),
  };
  const area = { addEventListener: (name: string, fn: (e?: unknown) => void) => { areaListeners[name] = fn; } };
  return { areaListeners, docListeners, doc, win, area };
}

describe('create', () => {
  let browser: ReturnType<typeof fakeBrowser>;
  const shown: number[] = [];

  beforeEach(() => {
    vi.useFakeTimers();
    shown.length = 0;
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  function start(options: { reducedMotion?: boolean } = {}, count = 3) {
    browser = fakeBrowser(options);
    vi.stubGlobal('window', browser.win);
    vi.stubGlobal('document', browser.doc);
    return Rotator.create({ count, delay: 1000, area: browser.area, watch: {}, show: (i: number) => shown.push(i) });
  }

  it('shows item 0 first, then advances after the delay and wraps around', () => {
    start();
    expect(shown).toEqual([0]);
    vi.advanceTimersByTime(1000);
    vi.advanceTimersByTime(1000);
    vi.advanceTimersByTime(1000);
    expect(shown).toEqual([0, 1, 2, 0]);
  });

  it('goes backwards from the first item to the last', () => {
    const rotator = start();
    rotator.previous();
    expect(rotator.current()).toBe(2);
  });

  it('a manual change restarts the timer', () => {
    const rotator = start();
    vi.advanceTimersByTime(900);
    rotator.next();
    vi.advanceTimersByTime(900);
    expect(shown).toEqual([0, 1]);
    vi.advanceTimersByTime(100);
    expect(shown).toEqual([0, 1, 2]);
  });

  it('pauses while the pointer is over it and resumes after', () => {
    start();
    browser.areaListeners.mouseenter();
    vi.advanceTimersByTime(5000);
    expect(shown).toEqual([0]);
    browser.areaListeners.mouseleave();
    vi.advanceTimersByTime(1000);
    expect(shown).toEqual([0, 1]);
  });

  it('pauses while the tab is hidden', () => {
    start();
    browser.doc.hidden = true;
    browser.docListeners.visibilitychange();
    vi.advanceTimersByTime(5000);
    expect(shown).toEqual([0]);
  });

  it('never advances on its own for visitors who prefer reduced motion', () => {
    start({ reducedMotion: true });
    vi.advanceTimersByTime(10000);
    expect(shown).toEqual([0]);
  });

  it('keyboard focus pauses it, mouse focus does not', () => {
    start();
    browser.areaListeners.focusin({ target: { matches: () => true } });
    vi.advanceTimersByTime(3000);
    expect(shown).toEqual([0]);
    browser.areaListeners.focusout();
    browser.areaListeners.focusin({ target: { matches: () => false } });
    vi.advanceTimersByTime(1000);
    expect(shown).toEqual([0, 1]);
  });

  it('survives a single item', () => {
    start({}, 1);
    vi.advanceTimersByTime(3000);
    expect(new Set(shown)).toEqual(new Set([0]));
  });
});
