/** Unit tests for scripts/test-report.ts: what people read on the pull request and in the email after a test run. */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, it, expect } from 'vitest';
import { COMMENT_MARK, details, headline, readCounts, toComment, toEmail, type Run } from '../../scripts/test-report';

const GREEN: Run = { green: true, about: 'master', reportLink: 'https://example.com/report/', runLink: 'https://example.com/run' };
const RED: Run = { ...GREEN, green: false, about: 'pull request #7' };
const ALL_PASSED = { passed: 5, skipped: 1, failed: [] };
const TWO_FAILED = { passed: 3, skipped: 1, failed: ['the menu opens', 'the “Blog” page loads'] };
const NOTHING_RAN = { passed: 0, skipped: 0, failed: [] };

/** A folder that looks like a finished Allure report with these tests. */
function reportWith(statuses: Record<string, string>): string {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'report-'));
  const byId = Object.fromEntries(Object.entries(statuses).map(([name, status]) => [name, { name, status }]));
  fs.writeFileSync(path.join(folder, 'test-results.json'), JSON.stringify({ byId }));
  return folder;
}

describe('readCounts', () => {
  it('counts the tests and names the ones that failed or broke', () => {
    const folder = reportWith({ one: 'passed', two: 'failed', three: 'skipped', four: 'broken' });
    expect(readCounts(folder)).toEqual({ passed: 1, skipped: 1, failed: ['two', 'four'] });
  });

  it('is empty when the run stopped before its first test', () => {
    expect(readCounts('no-such-folder')).toEqual(NOTHING_RAN);
  });
});

describe('headline', () => {
  it('says that a green run passed', () => {
    expect(headline(ALL_PASSED, GREEN)).toBe('Tests passed: master');
  });

  it('says how many tests failed', () => {
    expect(headline(TWO_FAILED, RED)).toBe('2 failed: pull request #7');
  });

  it('never calls a run green when it broke outside the tests', () => {
    expect(headline(NOTHING_RAN, RED)).toBe('The run broke outside the tests: pull request #7');
  });
});

describe('details', () => {
  it('lists the failed tests and links to the report and the run', () => {
    const text = details(TWO_FAILED, RED);
    expect(text).toContain('3 passed, 2 failed, 1 skipped.');
    expect(text).toContain('- the menu opens\n- the “Blog” page loads');
    expect(text).toContain(`Report: ${RED.reportLink}`);
    expect(text).toContain(`Run on GitHub: ${RED.runLink}`);
  });

  it('has no list of failed tests when everything passed', () => {
    expect(details(ALL_PASSED, GREEN)).not.toContain('Failed tests');
  });

  it('shortens a very long list', () => {
    const failed = Array.from({ length: 23 }, (_, number) => `test ${number}`);
    const text = details({ passed: 0, skipped: 0, failed }, RED);
    expect(text).toContain('- test 19\n- and 3 more');
    expect(text).not.toContain('- test 20');
  });
});

it('the comment starts with the mark that finds it again', () => {
  expect(toComment(ALL_PASSED, GREEN).startsWith(COMMENT_MARK)).toBe(true);
});

it('the email has its headers, an empty line and then the result', () => {
  const [headers, body] = toEmail(TWO_FAILED, RED, 'me@example.com').split('\r\n\r\n');
  expect(headers.split('\r\n')).toEqual(expect.arrayContaining(['To: me@example.com', 'Subject: 2 failed: pull request #7']));
  expect(body).toContain('- the menu opens');
});
