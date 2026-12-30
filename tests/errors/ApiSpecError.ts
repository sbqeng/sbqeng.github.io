/** Something that the API specification does not describe. The message says where to add it. */
export class ApiSpecError extends Error {
  constructor(whatIsMissing: string) {
    super(`api/openapi.yaml does not describe ${whatIsMissing}: add it there, or correct the test`);
    this.name = 'ApiSpecError';
  }
}
