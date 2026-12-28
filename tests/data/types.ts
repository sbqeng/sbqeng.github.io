/** The shape of each YAML file in this folder: one interface per file, with the same name. */

/** resume.yaml */
export interface ResumeData {
  title: string;
  roles: string[];
  cards: string[];
  pdfPath: string;
  forbiddenClaims: string[];
}

/** theme.yaml */
export interface ThemeData {
  brokenSavedValues: string[];
}
