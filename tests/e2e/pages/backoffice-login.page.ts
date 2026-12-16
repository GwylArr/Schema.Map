import type { Page } from '@playwright/test';
import { BasePage } from './base.page';

/**
 * Umbraco's own back-office login screen (not part of Schema.Map). The
 * email/password inputs have no accessible name — their labels aren't
 * programmatically associated — so they're located positionally instead.
 */
export class BackofficeLoginPage extends BasePage {
  private readonly email = this.byRole('textbox').first();
  private readonly password = this.byRole('textbox').nth(1);
  private readonly loginButton = this.byRole('button', 'Login');

  constructor(page: Page) {
    super(page);
  }

  async goto(): Promise<void> {
    await this.page.goto('/umbraco/login');
  }

  async signIn(email: string, password: string): Promise<void> {
    await this.email.fill(email);
    await this.password.fill(password);
    await this.loginButton.click();
    await this.page.waitForURL(/\/umbraco\/section\//);
  }
}
