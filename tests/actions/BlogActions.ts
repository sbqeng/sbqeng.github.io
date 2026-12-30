import { expect } from '@playwright/test';
import type { BlogComponent } from '../pages/BlogComponent';
import type { HomePage } from '../pages/HomePage';
import { step } from '../support/step';

/** What a reader must see on the blog. */
export class BlogActions {
  private readonly blog: BlogComponent;

  constructor(private readonly home: HomePage) {
    this.blog = home.blog;
  }

  @step('Open the blog page')
  async openPage(address: string): Promise<void> {
    await this.home.open(address);
  }

  @step('Check that the number of sticky notes is')
  async checkNoteCount(count: number): Promise<void> {
    await expect(this.blog.notes).toHaveCount(count);
  }

  @step('Check that the sticky note with this habit has this status')
  async checkNote(habit: string, status: string): Promise<void> {
    await expect(this.blog.notes.filter({ hasText: habit })).toContainText(status);
  }

  @step('Check that each of these habits has its status')
  async checkNotes(notes: Array<{ habit: string; status: string }>): Promise<void> {
    for (const { habit, status } of notes) await this.checkNote(habit, status);
  }

  @step('Check that the post has a heading, a list, a quote, code, a table and a picture')
  async checkFormattedParts(): Promise<void> {
    for (const [name, element] of Object.entries(this.blog.formattedParts)) {
      await expect(element, name).toBeVisible();
    }
  }
}
