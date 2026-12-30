/** The Mission section: the headline phrases, their achievements, and the paragraph that must stay as written. */
import { test } from '../support/site';
import { testEach } from '../support/test-each';
import { readTestData } from '../support/test-data';
import type { MissionData } from '../data/types';

const { paragraph, phrases, achievementsPerPhrase, example, oldLine, smallPrint, bugReportLink } = readTestData<MissionData>('mission');
const [firstPhrase, secondPhrase] = phrases;

test.beforeEach(async ({ siteActions }) => {
  await siteActions.openHomePage();
});

/** The owner wrote it word for word. */
test('the mission paragraph is unchanged', async ({ missionActions }) => {
  await test.step('The paragraph is exactly as the owner wrote it', async () => {
    await missionActions.checkParagraph(paragraph);
  });
});

/** It belonged to the old design. */
test('the old "Coding Smarter ... Connect with me" line is gone', async ({ missionActions }) => {
  await test.step('No part of the old line is in the section', async () => {
    await missionActions.checkTextsAreAbsent(oldLine);
  });
});

/** The phrases tell a story in this order. */
test('starts with the first phrase and lists all phrases in order', async ({ missionActions }) => {
  await test.step('The headline shows the first phrase', async () => {
    await missionActions.checkHeadline(firstPhrase);
  });

  await test.step('Every phrase is there, in the right order', async () => {
    await missionActions.checkPhrases(phrases);
  });
});

/** Small print under a promise makes people trust it less. */
test('no phrase carries a star or other small-print mark', async ({ missionActions }) => {
  await test.step('The section has no star and no terms', async () => {
    await missionActions.checkTextsAreAbsent(smallPrint);
  });
});

/** A repeated achievement looks like there was nothing more to say. */
test('each phrase has its own four achievements, and no achievement is used twice', async ({ missionActions }) => {
  await test.step('Every phrase shows its own achievements', async () => {
    await missionActions.checkEveryPhraseHasOwnAchievements(phrases, achievementsPerPhrase);
  });
});

/** Choosing must work from every position, also the last one and the one that is already shown. */
testEach(phrases, (phrase) => {
  test(`choosing "${phrase}" changes the headline and marks only it as selected`, async ({ missionActions }) => {
    await test.step('Choose the phrase', async () => {
      await missionActions.choosePhrase(phrase);
    });

    await test.step('The headline shows it', async () => {
      await missionActions.checkHeadline(phrase);
    });

    await test.step('It is the only one marked as selected', async () => {
      await missionActions.checkOnlySelectedPhrase(phrase);
    });
  });
});

/** The achievements are the proof of the phrase above them. */
test('the achievements change together with the phrase', async ({ missionActions }) => {
  await test.step('Choose another phrase', async () => {
    await missionActions.choosePhrase(example.phrase);
  });

  await test.step('Its own achievement is on screen', async () => {
    await missionActions.checkVisibleAchievement(example.achievement);
  });
});

/** Hearing all the hidden groups one after another would be confusing. */
test('only the visible achievements can be reached by screen readers', async ({ missionActions }) => {
  await test.step('Screen readers get one group, the others are hidden', async () => {
    await missionActions.checkOneGroupForScreenReaders(phrases);
  });
});

/** The joke works only when the line really leads to the owner. */
test('the bug-report line links to LinkedIn and opens safely', async ({ missionActions }) => {
  await test.step('The line leads to the LinkedIn profile', async () => {
    await missionActions.checkBugReportLink(bugReportLink);
  });
});

/** Some visitors do not use a mouse. */
test('keyboard users can pick a phrase with Tab and Enter', async ({ missionActions }) => {
  await test.step('Move to another phrase and press Enter', async () => {
    await missionActions.choosePhraseWithKeyboard(secondPhrase);
  });

  await test.step('The headline shows it', async () => {
    await missionActions.checkHeadline(secondPhrase);
  });
});
