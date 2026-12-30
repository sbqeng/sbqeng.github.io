/** What the server answers for the Projects section. The projects come from the website's own list, so a new one is tested by itself. */
import { test } from '../support/api';
import { testEach, testEachFound } from '../support/test-each';
import { readLinkedProjects, readProjects } from '../support/projects';
import { readTestData } from '../support/test-data';
import type { ProjectsData } from '../data/types';

const { pictures, largestPicture, linksPerProject, oldAddress } = readTestData<ProjectsData>('projects');
const projects = readProjects();
const linkedProjects = readLinkedProjects();

/** Search engines read the page as the server sends it. */
test('the home page is sent with every project', async ({ projectsApiActions }) => {
  await test.step('Each project has a poster', async () => {
    await projectsApiActions.checkPosters(projects);
  });
});

/** A special character in a text must not cut it off. */
testEachFound(projects, (project) => {
  test(`"${project.name}" is sent with all its words`, async ({ projectsApiActions }) => {
    await test.step('Nothing is missing', async () => {
      await projectsApiActions.checkWords(project);
    });
  });
});

/** The poster and the button must never lead to different places. */
testEachFound(linkedProjects, ({ name, link }) => {
  test(`the poster and the button of "${name}" have the same link`, async ({ projectsApiActions }) => {
    await test.step('Both lead to the project', async () => {
      await projectsApiActions.checkLinkCount(link, linksPerProject);
    });
  });
});

/** A poster without its picture is a black box, and a heavy picture is slow on a phone. */
testEach(pictures, (picture) => {
  test(`${picture} is a light picture`, async ({ projectsApiActions }) => {
    await test.step('The server sends it', async () => {
      await projectsApiActions.checkPicture(picture, largestPicture);
    });
  });
});

/** A real file with the old name would hide the redirect. */
test('the old address of the accomplishments is a redirect page', async ({ projectsApiActions }) => {
  await test.step('Ask for the old address', async () => {
    await projectsApiActions.checkRedirectPage(`/${oldAddress}`);
  });
});
