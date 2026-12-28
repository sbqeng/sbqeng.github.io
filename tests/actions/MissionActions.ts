import { expect } from '@playwright/test';
import type { HomePage } from '../pages/HomePage';
import type { MissionComponent } from '../pages/MissionComponent';
import { step } from '../support/step';

/** What a visitor does in the Mission section, and what they must see there. */
export class MissionActions {
  private readonly mission: MissionComponent;

  constructor(home: HomePage) {
    this.mission = home.mission;
  }

  @step('Choose the phrase')
  async choosePhrase(phrase: string): Promise<void> {
    await this.mission.phrase(phrase).click();
  }

  @step('Choose the phrase with the Enter key')
  async choosePhraseWithKeyboard(phrase: string): Promise<void> {
    await this.mission.phrase(phrase).press('Enter');
  }

  @step('Check that the paragraph is')
  async checkParagraph(paragraph: string): Promise<void> {
    await expect(this.mission.paragraph).toHaveText(paragraph);
  }

  @step('Check that the headline ends with')
  async checkHeadline(phrase: string): Promise<void> {
    await expect(this.mission.headingLine).toHaveText(`${phrase}.`);
  }

  @step('Check that the phrases are, in this order')
  async checkPhrases(phrases: string[]): Promise<void> {
    await expect(this.mission.phraseButtons).toHaveText(phrases);
  }

  @step('Check that the only selected phrase is')
  async checkOnlySelectedPhrase(phrase: string): Promise<void> {
    await expect(this.mission.selectedPhrases).toHaveCount(1);
    await expect(this.mission.phrase(phrase)).toHaveAttribute('aria-selected', 'true');
  }

  @step('Check that the section never says')
  async checkTextsAreAbsent(texts: string[]): Promise<void> {
    for (const text of texts) await expect(this.mission.root).not.toContainText(text);
  }

  @step('Check that the achievements on screen include')
  async checkVisibleAchievement(achievement: string): Promise<void> {
    await expect(this.mission.visibleGroup).toContainText(achievement);
  }

  @step('Choose every phrase and check that it has its own achievements')
  async checkEveryPhraseHasOwnAchievements(phrases: string[], achievementsPerPhrase: number): Promise<void> {
    const seen: string[] = [];
    for (const phrase of phrases) {
      await this.mission.phrase(phrase).click();
      await expect(this.mission.visibleAchievements).toHaveCount(achievementsPerPhrase);
      seen.push(...(await this.mission.visibleAchievements.allTextContents()));
    }
    expect(new Set(seen).size, 'an achievement is used twice').toBe(phrases.length * achievementsPerPhrase);
  }

  /** A screen reader reads the page aloud, so the groups that nobody sees must be hidden from it too. */
  @step('Check that screen readers get only one group of achievements out of the groups for')
  async checkOneGroupForScreenReaders(phrases: string[]): Promise<void> {
    await expect(this.mission.groupsForScreenReaders).toHaveCount(1);
    await expect(this.mission.groupsHiddenFromScreenReaders).toHaveCount(phrases.length - 1);
  }

  /** `noopener` stops the opened page from controlling the page it came from. */
  @step('Check that the bug-report line opens safely')
  async checkBugReportLink(address: string): Promise<void> {
    await expect(this.mission.bugReportLink).toHaveAttribute('href', address);
    await expect(this.mission.bugReportLink).toHaveAttribute('rel', /noopener/);
  }
}
