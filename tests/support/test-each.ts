import { EmptyTestListError } from '../errors/EmptyTestListError';

/**
 * Repeats a test for every value of a list: `testEach(cards, (card) => { test(...) })`.
 * The test itself is written in the test file, so reports point to its line there.
 */
export function testEach<Value>(list: Iterable<Value>, writeTest: (value: Value) => void): void {
  const values = [...list];
  if (!values.length) throw new EmptyTestListError();
  values.forEach((value) => writeTest(value));
}
