/** Unit tests for scripts/test-report.ts: what people read on the pull request and in the email after a test run. */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, it, expect } from 'vitest';
import { COMMENT_MARK, details, lookOf, readCounts, toComment, toEmail, toHtml, type Run } from '../../scripts/test-report';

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

describe('lookOf', () => {
  it('says that a green run passed', () => {
    expect(lookOf(ALL_PASSED, GREEN).headline).toBe('Tests passed: master');
  });

  it('says how many tests failed', () => {
    expect(lookOf(TWO_FAILED, RED).headline).toBe('2 failed: pull request #7');
  });

  it('never calls a run green when it broke outside the tests', () => {
    expect(lookOf(NOTHING_RAN, RED).headline).toBe('The run broke outside the tests: pull request #7');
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

describe('toHtml', () => {
  it('shows a different picture for a green and a red run', () => {
    expect(toHtml(ALL_PASSED, GREEN)).toContain('/passed.png"');
    expect(toHtml(TWO_FAILED, RED)).toContain('/failed.png"');
  });

  it('does not say that a bug was found when the run broke outside the tests', () => {
    expect(toHtml(NOTHING_RAN, RED)).not.toContain('<img');
  });

  it('shows the name of a test as text, also when it looks like HTML', () => {
    const html = toHtml({ ...TWO_FAILED, failed: ['shows <b>bold</b> & more'] }, RED);
    expect(html).toContain('shows &lt;b&gt;bold&lt;/b&gt; &amp; more');
  });
});

it('every picture of the emails exists', () => {
  const files = [lookOf(ALL_PASSED, GREEN), lookOf(TWO_FAILED, RED)].map(({ picture }) => `assets/email/${picture?.file}`);
  expect(files.filter((file) => !fs.existsSync(file))).toEqual([]);
});

it('the email has its headers, then the result as plain text and as HTML', () => {
  const [headers, ...parts] = toEmail(TWO_FAILED, RED, 'me@example.com').split(/--part(?:--)?\r\n/);
  const [plain, html] = parts.slice(0, 2).map((part) => Buffer.from(part.split('\r\n\r\n')[1], 'base64').toString());
  expect(headers.split('\r\n')).toEqual(expect.arrayContaining(['To: me@example.com', 'Subject: =?UTF-8?B?4p2M?= 2 failed: pull request #7']));
  expect(plain).toBe(details(TWO_FAILED, RED));
  expect(html).toBe(toHtml(TWO_FAILED, RED));
});
