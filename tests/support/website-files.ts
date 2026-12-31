/** Lists the files of the website, so a new one is tested without writing a new test. */
import fs from 'node:fs';
import path from 'node:path';
import type { FileKind } from '../data/types';
import { ROOT } from './posts';

/** The path of every file of one kind, such as "static/assets/css/blog.css". */
export function websiteFiles({ folder, extension }: FileKind): string[] {
  return fs.readdirSync(path.join(ROOT, folder))
    .filter((file) => file.endsWith(extension))
    .map((file) => `${folder}/${file}`);
}
