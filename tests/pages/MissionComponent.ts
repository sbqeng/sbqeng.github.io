import type { Locator, Page } from '@playwright/test';

/** The Mission section: the rotating "I make software ..." line and its achievements. */
export class MissionComponent {
  constructor(private readonly page: Page) {}

  get root(): Locator { return this.page.locator('#mission'); }
  get headingLine(): Locator { return this.page.locator('.mission-line em'); }
  get paragraph(): Locator { return this.page.locator('#mission .container > p'); }
  get phraseButtons(): Locator { return this.page.locator('.mission-opts button'); }
  get visibleAchievements(): Locator { return this.page.locator('.mission-ach > div.on .ach b'); }
  get achievementGroup(): Locator { return this.page.locator('.mission-ach'); }
  get bugReportLink(): Locator { return this.page.locator('.mission-tip a'); }

  phrase(name: string): Locator {
    return this.page.getByRole('tab', { name });
  }

  async phraseNames(): Promise<string[]> {
    return this.phraseButtons.allTextContents();
  }
}
