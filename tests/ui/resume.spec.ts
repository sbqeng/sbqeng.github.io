/** The Online Resume section: expandable cards, and the two buttons at the bottom. */
import { test } from '../support/site';
import { readTestData } from '../support/test-data';
import type { ResumeData } from '../data/types';

const { title, roles, cards, pdfPath, forbiddenClaims } = readTestData<ResumeData>('resume');
const [firstCard, secondCard, thirdCard] = cards;

test.beforeEach(async ({ siteActions }) => {
  await siteActions.openHomePage();
});

/** A visitor sees all the cards at once, with one already open as an example. */
test('has the agreed cards and only the first one is open at the start', async ({ resumeActions }) => {
  await resumeActions.checkCards(cards);
  await resumeActions.checkOnlyOpenCard(firstCard);
});

/** The cards share one row, so opening one makes room by closing the others. */
for (const card of cards) {
  test(`opening "${card}" leaves only that card open`, async ({ resumeActions }) => {
    await resumeActions.openCard(card);
    await resumeActions.checkOnlyOpenCard(card);
  });
}

/** A double click must not leave the visitor with everything closed. */
test('clicking the open card again keeps it open', async ({ resumeActions }) => {
  await resumeActions.openCard(secondCard);
  await resumeActions.openCard(secondCard);
  await resumeActions.checkOnlyOpenCard(secondCard);
});

/** Some visitors do not use a mouse. */
test('cards can be opened with the keyboard', async ({ resumeActions }) => {
  await resumeActions.openCardWithKeyboard(thirdCard);
  await resumeActions.checkOnlyOpenCard(thirdCard);
});

/** The owner chose these words. */
test('the title and role badges are the agreed ones', async ({ resumeActions }) => {
  await resumeActions.checkTitle(title);
  await resumeActions.checkRoles(roles);
});

/** The same number in two sections looks like padding. */
test('has no "11+ years" claim and no number repeated from Accomplishments', async ({ resumeActions }) => {
  await resumeActions.checkClaimsAreAbsent(forbiddenClaims);
});

/** Recruiters come here for the file. */
test('"Download PDF" points to the resume file and "View full resume" opens safely in a new tab', async ({ resumeActions }) => {
  await resumeActions.checkDownloadLink(pdfPath);
  await resumeActions.checkFullResumeOpensSafely();
});
