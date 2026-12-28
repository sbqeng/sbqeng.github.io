/** Reads the test data, which lives in YAML files so that anyone can change it without touching a test. */
import fs from 'node:fs';
import path from 'node:path';
import { parse } from 'yaml';

/** The content of one file in tests/data: `readTestData('resume')` reads tests/data/resume.yaml. */
export function readTestData<Data>(name: string): Data {
  return parse(fs.readFileSync(path.join(__dirname, '../data', `${name}.yaml`), 'utf8'));
}
