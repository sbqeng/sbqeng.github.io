/**
 * Writes what the "report" job in .github/workflows/tests.yml tells people about a test run:
 * comment.md for the pull request and email.txt for the mailbox. Both say the same; the email also has a picture.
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
/** Mail programs do not show SVG, so the emails use the PNG next to each drawing in assets/email. */
const PICTURES = 'https://sbqeng.github.io/assets/email';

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

/** How a result looks and what it means, in words for people who did not write the tests. */
interface Look {
  emoji: string;
  headline: string;
  explanation: string;
  colour: string;
  /** A run that broke outside the tests has no picture: no bug was found, and none was ruled out. */
  picture?: { file: string; words: string };
}

export function lookOf(counts: Counts, run: Run): Look {
  if (run.green) {
    return {
      emoji: '✅',
      headline: `Tests passed: ${run.about}`,
      explanation: '🎉 Everything we check on the website works. Nothing to do, enjoy your day!',
      colour: '#1f8a5b',
      picture: { file: 'passed.png', words: 'No bugs today: a ladybug leaves with its suitcase' },
    };
  }
  if (counts.failed.length) {
    return {
      emoji: '❌',
      headline: `${counts.failed.length} failed: ${run.about}`,
      explanation: '🔦 The tests caught something that does not work as expected. Open the report to see the step where it went wrong.',
      colour: '#c93a40',
      picture: { file: 'failed.png', words: 'Found a bug: a ladybug in the light of a torch' },
    };
  }
  return {
    emoji: '🔧',
    headline: `The run broke outside the tests: ${run.about}`,
    explanation: 'Something stopped the run, but not a failed test. The website may be fine. The run on GitHub shows what happened.',
    colour: '#b06a00',
  };
}

/** The names that fit in a message, and how many more there are. */
function shortList(failed: string[]): string[] {
  const hidden = failed.length - LONGEST_LIST;
  return hidden > 0 ? [...failed.slice(0, LONGEST_LIST), `and ${hidden} more`] : failed;
}

/** The result in a few lines. It is Markdown that also reads well as plain text in an email. */
export function details(counts: Counts, run: Run): string {
  const failed = shortList(counts.failed).map((name) => `- ${name}`);
  return [
    lookOf(counts, run).explanation,
    '',
    `${counts.passed} passed, ${counts.failed.length} failed, ${counts.skipped} skipped.`,
    ...(failed.length ? ['', 'Failed tests:', '', ...failed] : []),
    '',
    `Report: ${run.reportLink}`,
    '',
    `Run on GitHub: ${run.runLink}`,
  ].join('\n');
}

export function toComment(counts: Counts, run: Run): string {
  const { emoji, headline } = lookOf(counts, run);
  return `${COMMENT_MARK}\n### ${emoji} ${headline}\n\n${details(counts, run)}\n`;
}

/** Names of tests can hold characters that mean something in HTML, such as "<" in "shows <b> as text". */
function escapeHtml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/** The email as people see it. Mail programs ignore style sheets, so every style stands next to its text. */
export function toHtml(counts: Counts, run: Run): string {
  const { emoji, headline, explanation, colour, picture } = lookOf(counts, run);
  const failed = shortList(counts.failed).map((name) => `<li style="margin:6px 0">${escapeHtml(name)}</li>`);
  return [
    '<div style="max-width:600px;margin:0 auto;font:16px/1.5 Helvetica,Arial,sans-serif;color:#24292f">',
    ...(picture ? [`<img src="${PICTURES}/${picture.file}" alt="${picture.words}" width="600" style="display:block;width:100%;border-radius:12px">`] : []),
    `<h1 style="margin:24px 0 8px;font-size:24px;color:${colour}">${emoji} ${escapeHtml(headline)}</h1>`,
    `<p style="margin:0 0 16px">${explanation}</p>`,
    `<p style="margin:0 0 16px"><b>✅ ${counts.passed}</b> passed &nbsp; <b>❌ ${counts.failed.length}</b> failed &nbsp; <b>💤 ${counts.skipped}</b> skipped</p>`,
    ...(failed.length ? ['<p style="margin:0"><b>🐞 Failed tests</b></p>', `<ul style="margin:4px 0 20px;padding-left:24px">${failed.join('')}</ul>`] : []),
    `<p style="margin:24px 0"><a href="${run.reportLink}" style="display:inline-block;padding:12px 24px;border-radius:8px;background:${colour};color:#ffffff;text-decoration:none"><b>📊 Open the report</b></a></p>`,
    `<p style="margin:0;font-size:14px"><a href="${run.runLink}" style="color:#57606a">See the run on GitHub</a></p>`,
    '</div>',
  ].join('\n');
}

/** Base64 in short lines, the form that every mail server accepts for emoji and long lines. */
function encode(text: string): string {
  return Buffer.from(text).toString('base64').replace(/.{76}/g, '$&\r\n');
}

/** The email with its headers. Mail programs that do not show HTML show the plain text. */
export function toEmail(counts: Counts, run: Run, address: string): string {
  const { emoji, headline } = lookOf(counts, run);
  const part = (type: string, text: string) =>
    ['--part', `Content-Type: text/${type}; charset=utf-8`, 'Content-Transfer-Encoding: base64', '', encode(text)];
  return [
    `From: Website tests <${address}>`,
    `To: ${address}`,
    `Subject: =?UTF-8?B?${Buffer.from(emoji).toString('base64')}?= ${headline}`,
    'MIME-Version: 1.0',
    'Content-Type: multipart/alternative; boundary="part"',
    '',
    ...part('plain', details(counts, run)),
    ...part('html', toHtml(counts, run)),
    '--part--',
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
