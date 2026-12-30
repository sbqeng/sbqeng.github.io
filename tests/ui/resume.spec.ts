/** The Online Resume section: expandable cards, and the two buttons at the bottom. */
import { test } from '../support/site';
import { testEach } from '../support/test-each';
import { readTestData } from '../support/test-data';
import type { ResumeData } from '../data/types';

const { title, roles, fact, cards, pdfPath, forbiddenClaims } = readTestData<ResumeData>('resume');
const [firstCard, secondCard, thirdCard] = cards;

test.beforeEach(async ({ siteActions }) => {
  await siteActions.openHomePage();
});

/** A visitor sees all the cards at once, with one already open as an example. */
test('has the agreed cards and only the first one is open at the start', async ({ resumeActions }) => {
  await test.step('All the agreed cards are there, in the right order', async () => {
    await resumeActions.checkCards(cards);
  });

  await test.step('Only the first card is open', async () => {
    await resumeActions.checkOnlyOpenCard(firstCard);
  });
});

/** The cards share one row, so opening one makes room by closing the others. */
testEach(cards, (card) => {
  test(`opening "${card}" leaves only that card open`, async ({ resumeActions }) => {
    await test.step(`Open the "${card}" card`, async () => {
      await resumeActions.openCard(card);
    });

    await test.step('It is open and every other card is closed', async () => {
      await resumeActions.checkOnlyOpenCard(card);
    });
  });
});

/** A double click must not leave the visitor with everything closed. */
test('clicking the open card again keeps it open', async ({ resumeActions }) => {
  await test.step('Open a closed card', async () => {
    await resumeActions.openCard(secondCard);
    await resumeActions.checkOnlyOpenCard(secondCard);
  });

  await test.step('Click the same card again', async () => {
    await resumeActions.openCard(secondCard);
  });

  await test.step('It is still the only open card', async () => {
    await resumeActions.checkOnlyOpenCard(secondCard);
  });
});

/** Some visitors do not use a mouse. */
test('cards can be opened with the keyboard', async ({ resumeActions }) => {
  await test.step('Move to a closed card and press Enter', async () => {
    await resumeActions.openCardWithKeyboard(thirdCard);
  });

  await test.step('It is open and every other card is closed', async () => {
    await resumeActions.checkOnlyOpenCard(thirdCard);
  });
});

/** The owner chose these words. */
test('the title and role badges are the agreed ones', async ({ resumeActions }) => {
  await test.step('The title is the one the owner chose', async () => {
    await resumeActions.checkTitle(title);
  });

  await test.step('The role badges are the ones the owner chose', async () => {
    await resumeActions.checkRoles(roles);
  });
});

/** It is the one number a recruiter remembers. */
test('says how many tests run every night', async ({ resumeActions }) => {
  await test.step('The line is the one the owner chose', async () => {
    await resumeActions.checkFact(fact);
  });
});

/** The owner wants the work to speak, not the years. */
test('has no "11+ years" claim', async ({ resumeActions }) => {
  await test.step('None of the unwanted claims is in the section', async () => {
    await resumeActions.checkClaimsAreAbsent(forbiddenClaims);
  });
});

/** Recruiters come here for the file. */
test('"Download PDF" points to the resume file and "View full resume" opens safely in a new tab', async ({ resumeActions }) => {
  await test.step('"Download PDF" leads to the resume file', async () => {
    await resumeActions.checkDownloadLink(pdfPath);
  });

  await test.step('"View full resume" opens in a new tab, safely', async () => {
    await resumeActions.checkFullResumeOpensSafely();
  });
});
