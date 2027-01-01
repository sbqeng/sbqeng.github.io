---
name: refactor-tests
description: Move an existing test file of this website to the test standards (steps, actions, YAML parameters, no logic in tests) without losing a check. Use when asked to refactor, clean up, simplify or migrate tests, or to continue moving old tests to the standards. For a new or failing test, use write-tests.
---

# Move an old test file to the standards

The standards are in `CLAUDE.md`, "Rules for tests". The finished example is `tests/ui/resume.spec.ts` with `ResumeActions.ts` and `resume.yaml`. The goal: the test file is easier to read and catches exactly what it caught before.

One test file per pull request. Do not change the website on the way. If a test shows a real bug, report it and leave it for its own pull request.

## Which file next

List the files that still have work inside the tests:

```bash
grep -lE "expect\(|page\.|site-facts|data/addresses" tests/ui/*.spec.ts tests/api/*.spec.ts
```

Check the open pull requests first and skip a file that one of them changes. Otherwise start with a small file.

## Steps

1. **Save the list of tests:** `npx playwright test ui/theme --list > /tmp/before.txt`
2. **Write down every check** in the old file, also those inside loops and `beforeEach`. This is the list nothing may fall out of.
3. **Move the values** to `tests/data/<part>.yaml` and add the shape to `types.ts`. Remove a value from `site-facts.ts` or `addresses.ts` only when `grep -rn` shows that nothing else uses it. While another old file still needs it, leave it there, and read it from there: the same value never lives in two places.
4. **Move the selectors** that are still in the test to its page object.
5. **Write the actions** in `tests/actions/`, and add the class to `tests/support/site.ts`.
6. **Rewrite the tests** to call the actions, with a one-line reason above each test. Two or more steps go in named `test.step` blocks; a test with one step has no block. Split a test that needs an `if`.
7. **Remove what is left over:** page object methods and imports that nothing uses.

The Python tests (`tests/flask_server`) follow the same idea with `yaml.safe_load` and `subTest`. They need `pyyaml` next to `flask` in the install step of `.github/workflows/tests.yml` and in the README.

## Prove that nothing was lost

1. Compare the list of tests with `/tmp/before.txt`. Every missing or renamed test needs a reason in the pull request.
2. Go through the checks from step 2 and find each one in an action.
3. Break the website for a moment, in one or two places that these tests guard (a text, a click handler). The right tests must fail, and the report must name the step. Undo it, and check with `git status` that no website file is changed.
4. Run `npx tsc --noEmit`, then everything once: `npm test`.
5. If the number of tests changed, follow "After the number of tests changes" in the `write-tests` skill.

## Do not

- Do not make one giant action such as `checkEverything`, or a `test.step` block around the whole body of a test: one step needs no block. A step is one sentence.
- Do not add base classes, or options to an action. Two short actions are easier to read than one with a switch.
- Do not make a check weaker so that it fits a shared action. Write a second action.
