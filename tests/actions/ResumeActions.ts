import { expect } from '@playwright/test';
import type { HomePage } from '../pages/HomePage';
import type { ResumeComponent } from '../pages/ResumeComponent';
import { step } from '../support/step';

/** What a visitor does in the Online Resume section, and what they must see there. */
export class ResumeActions {
  private readonly resume: ResumeComponent;

  constructor(home: HomePage) {
    this.resume = home.resume;
  }

  @step('Open the resume card')
  async openCard(name: string): Promise<void> {
    await this.resume.card(name).click();
  }

  @step('Open the resume card with the Enter key')
  async openCardWithKeyboard(name: string): Promise<void> {
    await this.resume.card(name).press('Enter');
  }

  @step('Check that the cards are, in this order')
  async checkCards(names: string[]): Promise<void> {
    await expect(this.resume.cardNames).toHaveText(names);
  }

  @step('Check that the only open card is')
  async checkOnlyOpenCard(name: string): Promise<void> {
    await expect(this.resume.openCards).toHaveCount(1);
    await expect(this.resume.expandedCards).toHaveCount(1);
    await expect(this.resume.card(name)).toHaveAttribute('aria-expanded', 'true');
  }

  @step('Check that the title is')
  async checkTitle(title: string): Promise<void> {
    await expect(this.resume.title).toContainText(title);
  }

  @step('Check that the role badges are')
  async checkRoles(roles: string[]): Promise<void> {
    await expect(this.resume.roleBadges).toHaveText(roles);
  }

  @step('Check that the line under the badges is')
  async checkFact(fact: string): Promise<void> {
    await expect(this.resume.fact).toHaveText(fact);
  }

  @step('Check that the section never says')
  async checkClaimsAreAbsent(claims: string[]): Promise<void> {
    for (const claim of claims) await expect(this.resume.root).not.toContainText(claim);
  }

  @step('Check that the visitor sees the main button')
  async checkMainButtonOnScreen(): Promise<void> {
    await expect(this.resume.primaryButton).toBeInViewport();
  }

  @step('Check that the visitor sees the "Download PDF" button')
  async checkDownloadButtonOnScreen(): Promise<void> {
    await expect(this.resume.downloadButton).toBeInViewport();
  }

  @step('Check that "Download PDF" leads to')
  async checkDownloadLink(pdfPath: string): Promise<void> {
    await expect(this.resume.downloadButton).toHaveAttribute('href', pdfPath);
  }

  /** `noopener` stops the new tab from controlling the page it came from. */
  @step('Check that "View full resume" opens safely in a new tab')
  async checkFullResumeOpensSafely(): Promise<void> {
    await expect(this.resume.viewFullButton).toHaveAttribute('target', '_blank');
    await expect(this.resume.viewFullButton).toHaveAttribute('rel', /noopener/);
  }
}
