/** The Projects section: which posters it has, how they turn and where they lead. (Timing is in carousels.spec.ts.) */
import { test } from '../support/site';
import { testEach } from '../support/test-each';
import { PHONE } from '../data/site-facts';
import { readTestData } from '../support/test-data';
import type { ProjectsData } from '../data/types';

const {
  posters, links, githubButtons, withCode, buttonSpace, unfinished, ribbons, swipe, oldAddress, newSection, spider, stories, framesToWatch,
} = readTestData<ProjectsData>('projects');
const [first, second] = posters;
const last = posters[posters.length - 1];
const [firstLink] = links;
const [twoButtons] = withCode;

test.beforeEach(async ({ siteActions }) => {
  await siteActions.openHomePage();
});

/** The owner chose the projects and their order. */
test('shows every project, starting with the first', async ({ projectsActions }) => {
  await test.step('All posters are there', async () => {
    await projectsActions.checkPosters(posters);
  });

  await test.step('The first one is in front, with its text', async () => {
    await projectsActions.checkFrontPoster(first);
    await projectsActions.checkText(first);
  });
});

/** The posters stand in a circle, so there is no dead end. */
test('the arrows turn the posters, also past the first and the last one', async ({ projectsActions }) => {
  await test.step('Back from the first poster comes the last one', async () => {
    await projectsActions.clickPrevious();
    await projectsActions.checkFrontPoster(last);
  });

  await test.step('Forward from the last poster comes the first one', async () => {
    await projectsActions.clickNext();
    await projectsActions.checkFrontPoster(first);
  });
});

/** Not everybody uses a mouse. */
test('the arrow keys turn the posters', async ({ projectsActions }) => {
  await test.step('The right key goes forward', async () => {
    await projectsActions.pressKey('ArrowRight');
    await projectsActions.checkFrontPoster(second);
  });

  await test.step('The left key goes back', async () => {
    await projectsActions.pressKey('ArrowLeft');
    await projectsActions.checkFrontPoster(first);
  });
});

/** The button hides together with its project, and the keyboard must not get lost with it. */
test('the arrow keys keep working from the button of a project', async ({ projectsActions }) => {
  await test.step('Turn the posters while the button is selected', async () => {
    await projectsActions.pressKeyOnButton('ArrowRight');
  });

  await test.step('The keyboard moves to the dot of the new front poster', async () => {
    await projectsActions.checkFrontPoster(second);
    await projectsActions.checkSelectedDot(second);
  });
});

/** A page that moves by itself makes people lose the line they are reading. */
test('the page does not jump when the posters turn from the button', async ({ projectsActions }) => {
  await test.step('Turn the posters', async () => {
    await projectsActions.checkTurnKeepsPagePlace('ArrowRight', second);
  });
});

/** A visitor who clicks a half-hidden poster wants to see it first, not to leave the website. */
test('clicking a poster at the side brings it to the front', async ({ projectsActions }) => {
  await test.step('Click the next poster', async () => {
    await projectsActions.clickNextPosterWithoutLeaving();
  });

  await test.step('It is in front now', async () => {
    await projectsActions.checkFrontPoster(second);
  });
});

/** A poster is a promise, and the link keeps it. */
testEach(links, ({ name, address }) => {
  test(`"${name}" leads to its project`, async ({ projectsActions }) => {
    await test.step('Bring the poster to the front', async () => {
      await projectsActions.clickDot(name);
      await projectsActions.checkText(name);
    });

    await test.step('The poster and the button lead to the right place', async () => {
      await projectsActions.checkLinks(address);
    });
  });
});

/** The whole way of a visitor: from the menu address to the project itself. */
test('a click on the front poster opens the project in a new tab', async ({ siteActions, projectsActions }) => {
  await test.step('Open the section by its address', async () => {
    await siteActions.openSection(newSection);
    await projectsActions.checkFrontPoster(first);
  });

  await test.step('The project opens beside the website', async () => {
    await projectsActions.openProject(firstLink.address);
  });
});

/** People know the logo faster than they read the words. */
testEach(githubButtons, (name) => {
  test(`the button of "${name}" shows the GitHub logo`, async ({ projectsActions }) => {
    await test.step('Bring the poster to the front', async () => {
      await projectsActions.clickDot(name);
      await projectsActions.checkText(name);
    });

    await test.step('The logo is on the button', async () => {
      await projectsActions.checkGithubLogo();
    });
  });
});

/** Some visitors want to use the project, and others want to read its code. */
testEach(withCode, ({ name, address }) => {
  test(`"${name}" also has a button to its code`, async ({ projectsActions }) => {
    await test.step('Bring the poster to the front', async () => {
      await projectsActions.clickDot(name);
      await projectsActions.checkText(name);
    });

    await test.step('The second button leads to the code', async () => {
      await projectsActions.checkCodeButton(address);
    });
  });
});

/** The words must not fade just before the click. */
test('the buttons stay readable under the mouse', async ({ projectsActions }) => {
  await test.step('Bring a project with two buttons to the front', async () => {
    await projectsActions.clickDot(twoButtons.name);
    await projectsActions.checkText(twoButtons.name);
  });

  await test.step('Move the mouse over them', async () => {
    await projectsActions.checkHoverKeepsColour();
  });
});

/** Two buttons of different sizes look like a mistake. */
testEach(withCode, ({ name }) => {
  test(`the two buttons of "${name}" have the same size and enough space`, async ({ projectsActions }) => {
    await test.step('Bring a project with two buttons to the front', async () => {
      await projectsActions.clickDot(name);
      await projectsActions.checkText(name);
    });

    await test.step('They match and do not crowd each other', async () => {
      await projectsActions.checkButtonsMatch(buttonSpace.computer);
    });
  });
});

/** A button that leads nowhere looks broken. */
test('a project without a link says so instead of showing a button', async ({ projectsActions }) => {
  await test.step('Bring the poster to the front', async () => {
    await projectsActions.clickDot(unfinished.name);
    await projectsActions.checkText(unfinished.name);
  });

  await test.step('There is a note and no button', async () => {
    await projectsActions.checkNoteWithoutButton(unfinished.note);
  });
});

/** Nobody should take a project that is not ready for a finished one. */
testEach(ribbons, ({ name, words }) => {
  test(`the poster of "${name}" says "${words}"`, async ({ projectsActions }) => {
    await test.step('Bring the poster to the front', async () => {
      await projectsActions.clickDot(name);
      await projectsActions.checkFrontPoster(name);
    });

    await test.step('It has a ribbon', async () => {
      await projectsActions.checkRibbon(words);
    });
  });
});

/** A ribbon on everything would mean nothing. */
test('a finished project has no ribbon', async ({ projectsActions }) => {
  await test.step('Look at the first poster', async () => {
    await projectsActions.checkFrontPoster(first);
    await projectsActions.checkNoRibbon();
  });
});

/** A spider that slides down with stiff legs looks like a sticker. */
test('the spider moves its legs', async ({ projectsActions }) => {
  await test.step('Bring the spider to the front', async () => {
    await projectsActions.clickDot(spider.name);
    await projectsActions.checkFrontPoster(spider.name);
  });

  await test.step('All its legs move', async () => {
    await projectsActions.checkMovingLegs(spider.legs);
  });
});

/** A story is only worth watching on the poster in front. */
testEach(stories, ({ name, picture }) => {
  test(`the picture of "${name}" moves only while its poster is in front`, async ({ projectsActions }) => {
    await test.step('At the side it stands still', async () => {
      await projectsActions.checkStoryStandsStill(picture, framesToWatch);
    });

    await test.step('In front it moves', async () => {
      await projectsActions.clickDot(name);
      await projectsActions.checkFrontPoster(name);
      await projectsActions.checkStoryMoves(picture);
    });
  });
});

/** Some people get dizzy from movement and ask their computer to show less of it. */
test.describe('with less motion', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } });

  testEach(stories, ({ name, picture }) => {
    test(`the picture of "${name}" stands still, also in front`, async ({ projectsActions }) => {
      await test.step('Bring the poster to the front', async () => {
        await projectsActions.clickDot(name);
        await projectsActions.checkFrontPoster(name);
      });

      await test.step('Nothing moves', async () => {
        await projectsActions.checkStoryStandsStill(picture, framesToWatch);
      });
    });
  });
});

/** On a phone a finger is the first thing people try. */
test.describe('on a phone', () => {
  test.use({ viewport: PHONE, hasTouch: true });

  test('a swipe turns the posters both ways', async ({ projectsActions }) => {
    await test.step('To the left comes the next poster', async () => {
      await projectsActions.swipe(-swipe);
      await projectsActions.checkFrontPoster(second);
    });

    await test.step('To the right comes the one before', async () => {
      await projectsActions.swipe(swipe);
      await projectsActions.checkFrontPoster(first);
    });
  });

  test('two buttons still match on the small screen', async ({ projectsActions }) => {
    await test.step('Bring a project with two buttons to the front', async () => {
      await projectsActions.clickDot(twoButtons.name);
      await projectsActions.checkText(twoButtons.name);
    });

    await test.step('They match and do not crowd each other', async () => {
      await projectsActions.checkButtonsMatch(buttonSpace.phone);
    });
  });
});

/** People may have saved or shared the old address. */
test('the old address of the accomplishments opens Projects', async ({ siteActions }) => {
  await test.step('Open the old address', async () => {
    await siteActions.openSection(oldAddress);
  });

  await test.step('Projects opens, with its new address', async () => {
    await siteActions.checkHighlightedSection(newSection);
    await siteActions.checkAddress(`/${newSection}`);
  });
});

/** The browser cannot find the old name on the page by itself, so the website must scroll. */
test('an old #hash link on the open page scrolls to Projects', async ({ siteActions }) => {
  await test.step('Follow the old link', async () => {
    await siteActions.followHash(oldAddress);
  });

  await test.step('Projects is on screen, with its new address', async () => {
    await siteActions.checkSectionOnScreen(newSection);
    await siteActions.checkAddress(`/${newSection}`);
  });
});
