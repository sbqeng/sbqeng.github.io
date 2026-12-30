/** Reads the API specification (api/openapi.yaml) and compares answers with what it promises. */
import fs from 'node:fs';
import path from 'node:path';
import Ajv from 'ajv/dist/2020';
import addFormats from 'ajv-formats';
import { parse } from 'yaml';
import { ApiSpecError } from '../errors/ApiSpecError';
import { ROOT } from './posts';

interface JsonContent {
  schema: { $ref: string };
  example: unknown;
}

export interface ApiSpec {
  paths: Record<string, { get?: { responses: Record<string, { content?: Record<string, JsonContent> }> } }>;
}

const SPEC_FILE = path.join(ROOT, 'api/openapi.yaml');

export function readApiSpecText(): string {
  return fs.readFileSync(SPEC_FILE, 'utf8');
}

export function readApiSpec(): ApiSpec {
  return parse(readApiSpecText());
}

/** What the specification says about the JSON that a GET of this address answers. */
function promisedJson(spec: ApiSpec, address: string): JsonContent {
  const content = spec.paths[address]?.get?.responses['200']?.content?.['application/json'];
  if (!content) throw new ApiSpecError(`a JSON answer for GET ${address}`);
  return content;
}

/** The example answer in the specification. */
export function exampleAnswer(spec: ApiSpec, address: string): unknown {
  return promisedJson(spec, address).example;
}

/** Every difference between an answer and the specification, such as "/projects/0/link must match format uri". Empty when there is none. */
export function differencesFromSpec(spec: ApiSpec, address: string, answer: unknown): string[] {
  const { schema } = promisedJson(spec, address);
  const checker = new Ajv({ allErrors: true, strict: false });
  addFormats(checker);
  checker.addSchema(spec, 'spec');
  const matches = checker.compile({ $ref: `spec${schema.$ref}` });
  matches(answer);
  return (matches.errors ?? []).map(({ instancePath, message }) => `${instancePath} ${message}`);
}
