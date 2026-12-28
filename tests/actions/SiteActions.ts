import type { HomePage } from '../pages/HomePage';
import { step } from '../support/step';

/** Steps that belong to the whole website, not to one part of a page. */
export class SiteActions {
  constructor(private readonly home: HomePage) {}

  @step('Open the home page')
  async openHomePage(): Promise<void> {
    await this.home.open();
  }

  @step('Reload the page')
  async reloadPage(): Promise<void> {
    await this.home.page.reload();
  }
}
