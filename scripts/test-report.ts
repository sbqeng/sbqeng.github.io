/**
 * Writes what the "report" job in .github/workflows/tests.yml tells people about a test run:
 * comment.md for the pull request and email.txt for the mailbox. Both say the same.
 *
 *   TEST_RESULT=failure ABOUT="pull request #28" REPORT_LINK=https://... RUN_LINK=https://... MAIL_USERNAME=... npx tsx scripts/test-report.ts
 */
import fs from 'node:fs';
import path from 'node:path';

const REPORT_FOLDER = 'allure-report';
/** Finds our own comment again, so that a pull request gets one comment and not one for every run. */
export const COMMENT_MARK = '<!-- test-report -->';
/** A broken page can fail every test. The report has the full list. */
const LONGEST_LIST = 20;

/** What Allure counted. `failed` holds the names of the tests that failed. */
export interface Counts {
  passed: number;
  skipped: number;
  failed: string[];
}

/** What GitHub knows about the run. */
export interface Run {
  /** False also when something broke outside the tests, for example the build. */
  green: boolean;
  /** For example "pull request #28" or "master". */
  about: string;
  reportLink: string;
  runLink: string;
}

/** Reads the counts from a finished Allure report. A run that stopped before its first test has none. */
export function readCounts(folder: string): Counts {
  const file = path.join(folder, 'test-results.json');
  if (!fs.existsSync(file)) return { passed: 0, skipped: 0, failed: [] };
  const tests: Array<{ name: string; status: string }> = Object.values(JSON.parse(fs.readFileSync(file, 'utf8')).byId);
  const withStatus = (...statuses: string[]) => tests.filter(({ status }) => statuses.includes(status));
  return {
    passed: withStatus('passed').length,
    skipped: withStatus('skipped').length,
    failed: withStatus('failed', 'broken').map(({ name }) => name),
  };
}

/** One line with the result, used as the subject of the email. */
export function headline(counts: Counts, run: Run): string {
  if (run.green) return `Tests passed: ${run.about}`;
  if (counts.failed.length) return `${counts.failed.length} failed: ${run.about}`;
  return `The run broke outside the tests: ${run.about}`;
}

/** The result in a few lines. It is Markdown that also reads well as plain text in an email. */
export function details(counts: Counts, run: Run): string {
  const listed = counts.failed.slice(0, LONGEST_LIST).map((name) => `- ${name}`);
  const hidden = counts.failed.length - listed.length;
  return [
    `${counts.passed} passed, ${counts.failed.length} failed, ${counts.skipped} skipped.`,
    ...(listed.length ? ['', 'Failed tests:', '', ...listed] : []),
    ...(hidden > 0 ? [`- and ${hidden} more`] : []),
    '',
    `Report: ${run.reportLink}`,
    '',
    `Run on GitHub: ${run.runLink}`,
  ].join('\n');
}

export function toComment(counts: Counts, run: Run): string {
  return `${COMMENT_MARK}\n### ${run.green ? '✅' : '❌'} ${headline(counts, run)}\n\n${details(counts, run)}\n`;
}

export function toEmail(counts: Counts, run: Run, address: string): string {
  return [
    `From: Website tests <${address}>`,
    `To: ${address}`,
    `Subject: ${headline(counts, run)}`,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=utf-8',
    'Content-Transfer-Encoding: 8bit',
    '',
    details(counts, run),
    '',
  ].join('\r\n');
}

function main(): void {
  const { TEST_RESULT, ABOUT = '', REPORT_LINK = '', RUN_LINK = '', MAIL_USERNAME = '' } = process.env;
  const counts = readCounts(REPORT_FOLDER);
  const run: Run = { green: TEST_RESULT === 'success', about: ABOUT, reportLink: REPORT_LINK, runLink: RUN_LINK };
  fs.writeFileSync('comment.md', toComment(counts, run));
  fs.writeFileSync('email.txt', toEmail(counts, run, MAIL_USERNAME));
  console.log(toComment(counts, run));
}

if (process.argv[1] === __filename) main();
