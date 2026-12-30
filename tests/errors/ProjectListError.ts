/** A mistake in the list of projects. The message names the project and says what to change in _data/projects.yml. */
export class ProjectListError extends Error {
  constructor(project: string, whatToChange: string) {
    super(`_data/projects.yml, "${project}": ${whatToChange}`);
    this.name = 'ProjectListError';
  }
}
