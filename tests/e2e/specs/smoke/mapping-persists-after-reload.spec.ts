import { test, expect } from '@playwright/test';
import { BackofficeLoginPage } from '../../pages/backoffice-login.page';
import { MappingWorkspacePage } from '../../pages/mapping-workspace.page';
import { credentials, ctn001 } from '../../fixtures/test-data';

test.describe('TC-EDT-001 — Saving a mapping in the backoffice workspace persists after reload', () => {
  test(
    'a saved mapping survives a full page reload',
    { annotation: { type: 'tc', description: 'TC-EDT-001' } },
    async ({ page }) => {
      const login = new BackofficeLoginPage(page);
      const workspace = new MappingWorkspacePage(page);

      // Given I am signed in to the Umbraco back office as the back-office test user
      await login.goto();
      await login.signIn(credentials.backoffice.email, credentials.backoffice.password);

      // And I open the target content node's Schema.Map workspace view
      await workspace.openContentNode(ctn001.contentNodeName);
      await workspace.openJsonLdTab();
      await workspace.enableJsonLdOutput();

      // Precondition: no existing mapping — see MappingWorkspacePage.clearAllMappings
      await workspace.clearAllMappings();

      // When I select the "Article" schema.org type
      await workspace.selectSchemaType(ctn001.schemaType);

      // And I map a property to the Article "headline" field
      await workspace.mapProperty('headline', ctn001.headlinePropertyLabel);

      // And I reload the page
      await page.reload();

      // And I reopen the content node's Schema.Map workspace view
      await workspace.openJsonLdTab();

      // Then the "Article" schema type is still selected
      await expect.poll(() => workspace.selectedSchemaType()).toBe(ctn001.schemaType);

      // And the "headline" property mapping is still shown
      await expect.poll(() => workspace.isPropertyMapped('headline', ctn001.headlinePropertyLabel)).toBe(true);
    },
  );
});
