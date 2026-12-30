/** Unit tests for the API specification: it is a valid OpenAPI file, and comparing an answer with it finds real mistakes. */
import { describe, it, expect } from 'vitest';
import { Validator } from '@seriousme/openapi-schema-validator';
import { differencesFromSpec, exampleAnswer, readApiSpec, readApiSpecText } from '../support/api-spec';

const ADDRESS = '/api/projects.json';
const GOOD_PROJECT = { name: 'My tool', tagline: 'It works', description: 'What it does.', link: 'https://example.com/' };
const spec = readApiSpec();

/** What is wrong with a list that holds only this project. */
const differencesOf = (project: object) => differencesFromSpec(spec, ADDRESS, { projects: [project] });

describe('api/openapi.yaml', () => {
  it('follows the OpenAPI standard', async () => {
    expect(await new Validator().validate(readApiSpecText())).toEqual({ valid: true });
  });

  it('has an example that follows its own rules', () => {
    expect(differencesFromSpec(spec, ADDRESS, exampleAnswer(spec, ADDRESS))).toEqual([]);
  });
});

describe('differencesFromSpec', () => {
  it('finds nothing wrong with a good answer', () => {
    expect(differencesOf(GOOD_PROJECT)).toEqual([]);
    expect(differencesOf({ ...GOOD_PROJECT, link: null })).toEqual([]);
    expect(differencesFromSpec(spec, ADDRESS, { projects: [] })).toEqual([]);
  });

  it.each([
    ['a field is missing', { ...GOOD_PROJECT, tagline: undefined }, /tagline/],
    ['a text is empty', { ...GOOD_PROJECT, name: '' }, /\/projects\/0\/name/],
    ['a text is a number', { ...GOOD_PROJECT, name: 7 }, /must be string/],
    ['there is a field nobody described', { ...GOOD_PROJECT, salary: 1 }, /additional properties/],
    ['the link is not https', { ...GOOD_PROJECT, link: 'http://example.com/' }, /\/projects\/0\/link must match pattern/],
    ['the link is not an address', { ...GOOD_PROJECT, link: 'https://not an address' }, /must match format "uri"/],
  ])('says what is wrong when %s', (_label, project, message) => {
    const answer = JSON.parse(JSON.stringify(project));
    expect(differencesOf(answer).join('\n')).toMatch(message);
  });

  it('says so when the list itself is missing', () => {
    expect(differencesFromSpec(spec, ADDRESS, {}).join('\n')).toMatch(/projects/);
  });

  it('names an address that the specification does not have', () => {
    expect(() => differencesFromSpec(spec, '/api/salaries.json', {})).toThrow('does not describe a JSON answer for GET /api/salaries.json');
  });
});
