import { test, expect } from '@playwright/test';
import { BackofficeLoginPage } from '../../pages/backoffice-login.page';
import { MappingWorkspacePage } from '../../pages/mapping-workspace.page';
import { ContentPage } from '../../pages/content.page';
import { credentials, ctn002 } from '../../fixtures/test-data';

test.describe('TC-CTN-002 — Rendered JSON-LD includes the automatically-mapped inLanguage property', () => {
  test(
    'inLanguage is populated without any manual mapping',
    { annotation: { type: 'tc', description: 'TC-CTN-002' } },
    async ({ page }) => {
      const login = new BackofficeLoginPage(page);
      const workspace = new MappingWorkspacePage(page);
      const content = new ContentPage(page);

      // Given I am signed in to the Umbraco back office as the back-office test user
      await login.goto();
      await login.signIn(credentials.backoffice.email, credentials.backoffice.password);

      // And I open the target content node's Schema.Map workspace view
      await workspace.openContentNode(ctn002.contentNodeName);
      await workspace.openJsonLdTab();
      await workspace.enableJsonLdOutput();

      // Precondition: no existing mapping — see MappingWorkspacePage.clearAllMappings
      await workspace.clearAllMappings();

      // When I select the "Article" schema.org type
      await workspace.selectSchemaType(ctn002.schemaType);

      // And I do not map the "inLanguage" property — it has no picker at all
      // (see schema-mapping-grid.element.ts's "Uses the page's culture
      // automatically" badge for term === "inLanguage")

      // And I view the published content page on the front end
      await content.goto('/');

      // Then the rendered JSON-LD's "inLanguage" value is the site's default language ISO code
      const article = await content.findSchema(ctn002.schemaType);
      expect(article.inLanguage).toBe(ctn002.defaultLanguageIsoCode);
    },
  );
});
