/** /api/projects.json: the projects for other programs. Its promise is api/openapi.yaml, and these tests hold it to that. */
import { test } from '../support/api';
import { testEach } from '../support/test-each';
import { readProjects } from '../support/projects';
import { readTestData } from '../support/test-data';
import type { ProjectsApiData } from '../data/types';

const { address, specAddress, wrongAddresses, refusedMethods } = readTestData<ProjectsApiData>('projects-api');
const projects = readProjects();

/** A program that reads the specification must be able to trust it. */
test('the answer is what the specification promises', async ({ projectsEndpointActions }) => {
  await test.step('It is JSON', async () => {
    await projectsEndpointActions.checkAnswersJson(address);
  });

  await test.step('Every field is as described, and nothing is there that is not', async () => {
    await projectsEndpointActions.checkFollowsSpec(address);
  });
});

/** People and programs must hear the same story. */
test('the answer has the same projects as the website', async ({ projectsEndpointActions }) => {
  await test.step('Compare it with the list that makes the posters', async () => {
    await projectsEndpointActions.checkProjects(address, projects);
  });
});

/** Nobody can follow a specification they cannot find. */
test('the specification is published next to the address', async ({ projectsEndpointActions }) => {
  await test.step('It is the same file as in the repository', async () => {
    await projectsEndpointActions.checkSpecIsPublished(specAddress);
  });
});

/** A typing mistake must give a clear "not found", not half an answer. */
testEach(wrongAddresses, (wrongAddress) => {
  test(`${wrongAddress} is not found`, async ({ projectsEndpointActions }) => {
    await test.step('Ask for it', async () => {
      await projectsEndpointActions.checkNotFound(wrongAddress);
    });
  });
});

/** The address only reads, so nobody can change the projects through it. */
testEach(refusedMethods, (method) => {
  test(`${method} is refused`, async ({ projectsEndpointActions }) => {
    await test.step('Try it', async () => {
      await projectsEndpointActions.checkMethodIsRefused(address, method);
    });
  });
});
