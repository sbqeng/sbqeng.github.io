import { test } from '@playwright/test';

/** A value as the report shows it: the name of a thing that has one, such as a project, or the value itself. */
function shown(value: unknown): string {
  return String((value as { name?: string } | undefined)?.name ?? value);
}

/**
 * Names a method of an actions class in plain English, so the test report reads like a list of instructions.
 * The values given to the method are added to the name: "Open the resume card: High-load fintech".
 * When a step fails, `box` makes the report point to the line in the test.
 */
export function step(name: string) {
  return function <Self, Values extends unknown[], Result>(method: (this: Self, ...values: Values) => Promise<Result>) {
    return function (this: Self, ...values: Values): Promise<Result> {
      const title = values.length ? `${name}: ${values.flat().map(shown).join(', ')}` : name;
      return test.step(title, () => method.apply(this, values), { box: true });
    };
  };
}
