import { EmptyTestListError } from '../errors/EmptyTestListError';

/**
 * Repeats a test for every value of a list: `testEach(cards, (card) => { test(...) })`.
 * The test itself is written in the test file, so reports point to its line there.
 */
export function testEach<Value>(list: Iterable<Value>, writeTest: (value: Value) => void): void {
  const values = [...list];
  if (!values.length) throw new EmptyTestListError();
  testEachFound(values, writeTest);
}

/** The same for a list that is read from the website itself, such as its blog posts. It may be empty: no posts, no tests. */
export function testEachFound<Value>(list: Iterable<Value>, writeTest: (value: Value) => void): void {
  [...list].forEach((value) => writeTest(value));
}
