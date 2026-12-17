import type { Page, Locator } from '@playwright/test';

/**
 * Base Page Object. Every page-specific POM should extend this.
 *
 * Conventions:
 *  - Constructor takes the Playwright `page`.
 *  - Locators are declared as readonly fields, initialised in the constructor.
 *  - Prefer `data-testid` selectors; fall back to role / label selectors.
 *  - Never use CSS class or nth-child selectors — they break under theme churn.
 */
export abstract class BasePage {
  constructor(protected readonly page: Page) {}

  /** Convenience for `page.getByTestId(testid)`. */
  protected byTestId(testid: string): Locator {
    return this.page.getByTestId(testid);
  }

  /** Convenience for `page.getByRole(role, { name })`. */
  protected byRole(role: Parameters<Page['getByRole']>[0], name?: string | RegExp): Locator {
    return name === undefined ? this.page.getByRole(role) : this.page.getByRole(role, { name });
  }

  /** Convenience for `page.getByLabel(text)`. */
  protected byLabel(text: string | RegExp): Locator {
    return this.page.getByLabel(text);
  }
}
