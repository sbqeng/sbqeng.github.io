/** Reads the list of projects that the website itself uses, so a new project is tested without writing a new test. */
import fs from 'node:fs';
import path from 'node:path';
import { parse } from 'yaml';
import { ProjectListError } from '../errors/ProjectListError';
import { ROOT } from './posts';

export interface Project {
  name: string;
  tagline: string;
  credit: string;
  text: string;
  /** The picture: a file name in _includes/projects/ without ".html". */
  art: string;
  link?: string;
  button?: string;
  note?: string;
  /** Where the source code is, when the link leads somewhere else. */
  code?: string;
  /** A few words across the corner of the poster, for a project that is not ready. */
  ribbon?: string;
}

const NEEDED_LINES = ['name', 'tagline', 'credit', 'text', 'art'] as const;

/** Stops with a clear message when a project would look broken on the website. */
function checkProject(project: Partial<Project>, position: number): void {
  const name = project.name ?? `project number ${position + 1}`;
  const missing = NEEDED_LINES.filter((line) => !project[line]);
  if (missing.length) throw new ProjectListError(name, `add the missing lines: ${missing.join(', ')}`);
  if (project.link && !project.link.startsWith('https://')) throw new ProjectListError(name, 'the link must start with https://');
  if (project.code && !project.code.startsWith('https://')) throw new ProjectListError(name, 'the address in "code:" must start with https://');
  if (project.link && !project.button) throw new ProjectListError(name, 'a project with a link needs a "button:" line, the text of the button');
  if (!project.link && !project.note) throw new ProjectListError(name, 'a project without a link needs a "note:" line that says why');
}

/** Turns the text of the list into projects. */
export function parseProjects(text: string): Project[] {
  const projects: Project[] = parse(text) ?? [];
  projects.forEach(checkProject);
  return projects;
}

/** Every project on the website, in page order. */
export function readProjects(): Project[] {
  return parseProjects(fs.readFileSync(path.join(ROOT, '_data/projects.yml'), 'utf8'));
}

/** The projects that have a link, such as the ones already on GitHub. */
export function readLinkedProjects(): Array<Project & { link: string }> {
  return readProjects().filter((project): project is Project & { link: string } => !!project.link);
}
