import { expect } from '@playwright/test';
import type { BlogComponent } from '../pages/BlogComponent';
import type { HomePage } from '../pages/HomePage';
import { step } from '../support/step';

/** What a reader does on the blog, and what they must see there. */
export class BlogActions {
  private readonly blog: BlogComponent;
  /** Filled by `rememberNewestPosts`, to compare two pages. Every test has its own copy of this class. */
  private newestTitles: string[] = [];

  constructor(private readonly home: HomePage) {
    this.blog = home.blog;
  }

  @step('Open the blog page')
  async openPage(address: string): Promise<void> {
    await this.home.open(address);
  }

  @step('Click "All posts" on the home page')
  async openAllPosts(): Promise<void> {
    await this.blog.allPostsLink.click();
  }

  @step('Click "All posts" above the post')
  async goBackToList(): Promise<void> {
    await this.blog.backToList.click();
  }

  @step('Open the post from the list')
  async openFromList(title: string): Promise<void> {
    await this.blog.openFromList(title);
  }

  @step('Click the picture in the list, beside the post')
  async openFromListCover(title: string): Promise<void> {
    await this.blog.openFromListCover(title);
  }

  @step('Click the card on the home page that opens')
  async openCard(address: string): Promise<void> {
    await this.blog.cardFor(address).click();
  }

  @step('Click the card on the home page that says')
  async openCardWithText(text: string): Promise<void> {
    await this.blog.cards.filter({ hasText: text }).click();
  }

  @step('Remember the newest titles in the list. How many')
  async rememberNewestPosts(count: number): Promise<void> {
    this.newestTitles = (await this.blog.listTitles.allTextContents()).slice(0, count);
  }

  @step('Check that the cards on the home page have the same titles, in the same order')
  async checkCardsAreNewestPosts(): Promise<void> {
    await expect(this.blog.cardTitles).toHaveText(this.newestTitles);
  }

  @step('Check that the card for this address has this title')
  async checkCard(address: string, title: string): Promise<void> {
    await expect(this.blog.cardFor(address)).toContainText(title);
  }

  @step('Check that the title of the page is')
  async checkTitle(title: string): Promise<void> {
    await expect(this.blog.title).toHaveText(title);
  }

  @step('Check that the date of the post is')
  async checkDate(date: string): Promise<void> {
    await expect(this.blog.date).toHaveText(date);
  }

  @step('Check that the list shows the post with its date and description')
  async checkListItem(title: string, date: string, description: string): Promise<void> {
    await expect(this.blog.listItem(title)).toContainText(date);
    await expect(this.blog.listItem(title)).toContainText(description);
  }

  @step('Check that the list shows a picture or an icon beside')
  async checkListCover(title: string): Promise<void> {
    await expect(this.blog.listCover(title)).toBeVisible();
  }

  @step('Check that the picture beside the post is')
  async checkListPicture(title: string, picture: string): Promise<void> {
    await expect(this.blog.listCover(title)).toHaveAttribute('src', picture);
  }

  @step('Check that the icon beside the post is')
  async checkListIcon(title: string, icon: string): Promise<void> {
    await expect(this.blog.listCover(title)).toHaveClass(new RegExp(`fa-${icon}`));
  }

  @step('Check that all pictures of the post are loaded. How many')
  async checkPictures(count: number): Promise<void> {
    await expect(this.blog.pictures).toHaveCount(count);
    expect(await this.blog.brokenPictureCount()).toBe(0);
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
  async checkNotes(notes: Array<{ name: string; status: string }>): Promise<void> {
    for (const { name, status } of notes) await this.checkNote(name, status);
  }

  @step('Check that the post has a heading, a list, a quote, code, a table and a picture')
  async checkFormattedParts(): Promise<void> {
    for (const [name, element] of Object.entries(this.blog.formattedParts)) {
      await expect(element, name).toBeVisible();
    }
  }
}
