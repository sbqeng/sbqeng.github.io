/** A mistake in a blog post file. The message names the file and says what to change. */
export class PostFileError extends Error {
  constructor(file: string, whatToChange: string) {
    super(`${file}: ${whatToChange}`);
    this.name = 'PostFileError';
  }
}
