/** A list of test values without any values. Without this error its tests would silently disappear. */
export class EmptyTestListError extends Error {
  constructor() {
    super('testEach got an empty list, so no test would run: add a value to the list, or remove the test');
    this.name = 'EmptyTestListError';
  }
}
