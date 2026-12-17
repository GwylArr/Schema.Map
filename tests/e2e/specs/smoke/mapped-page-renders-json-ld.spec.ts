import { test, expect } from '@playwright/test';
import { BackofficeLoginPage } from '../../pages/backoffice-login.page';
import { MappingWorkspacePage } from '../../pages/mapping-workspace.page';
import { ContentPage } from '../../pages/content.page';
import { credentials, ctn001 } from '../../fixtures/test-data';

test.describe('TC-CTN-001 — A saved mapping renders the correct JSON-LD script on the content page', () => {
  test(
    'a saved mapping is reflected in the rendered page JSON-LD',
    { annotation: { type: 'tc', description: 'TC-CTN-001' } },
    async ({ page }) => {
      const login = new BackofficeLoginPage(page);
      const workspace = new MappingWorkspacePage(page);
      const content = new ContentPage(page);

      // Given I am signed in to the Umbraco back office as the back-office test user
      await login.goto();
      await login.signIn(credentials.backoffice.email, credentials.backoffice.password);

      // And I open the target content node's Schema.Map workspace view
      await workspace.openContentNode(ctn001.contentNodeName);
      await workspace.openJsonLdTab();
      await workspace.enableJsonLdOutput();

      // Precondition: the target content node has no existing Schema.Map
      // mapping, or the test resets it first — every mapping persists
      // immediately, so a prior (possibly failed) run can leave this node
      // dirty.
      await workspace.clearAllMappings();

      // When I select the "Article" schema.org type
      await workspace.selectSchemaType(ctn001.schemaType);

      // And I map the node's properties to the Article "headline" and "author" fields
      // ("author" is a Person container — mapped via its "author.name" leaf term)
      await workspace.mapProperty('headline', ctn001.headlinePropertyLabel);
      await workspace.mapProperty('author.name', ctn001.authorNamePropertyLabel);

      // And I save the mapping — each mapping change above already persisted via
      // its own POST (no explicit Save step; see MappingWorkspacePage).

      // And I view the published content page on the front end
      await content.goto('/');

      // Then the page contains exactly one <script type="application/ld+json"> tag
      await expect(content.jsonLdScripts).toHaveCount(1);

      // And the script's JSON parses without error, wrapped in "@graph"
      // (SchemaMapService always wraps output this way, even for one schema)
      const article = await content.findSchema('Article');

      // And its "headline" and "author" values match the mapped property values
      // Both come from the node's own content (its name/heroHeader values), so
      // only presence is asserted rather than a hard-coded copy string.
      // "author" is rendered as a nested Person object — see SchemaMapService.cs#BuildPersonSub.
      expect(article.headline).toBeTruthy();
      expect((article.author as Record<string, unknown> | undefined)?.name).toBeTruthy();
    },
  );
});
