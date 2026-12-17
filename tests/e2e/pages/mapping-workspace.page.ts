import type { Page } from '@playwright/test';
import { BasePage } from './base.page';

/**
 * The Schema.Map "JSON-LD" workspace view tab on an Umbraco content node
 * (`Umb.Workspace.Document`, view pathname `json-ld` — see
 * `src/Schema.Map/Client/src/json-ld-mapping/manifest.ts`). There's no
 * explicit Save button: every change (enable toggle, schema type, each
 * property mapping) POSTs to the server immediately — see `#save()` in
 * `json-ld-mapping.context.ts`.
 */
export class MappingWorkspacePage extends BasePage {
  // Umbraco renders workspace view tabs as `uui-tab`; no data-testid exists yet,
  // but this role/name pair is confirmed stable by TC-CTN-001 and TC-EDT-001.
  private readonly jsonLdTab = this.byRole('tab', 'JSON-LD');
  private readonly enableToggle = this.byRole('switch', 'Enable JSON-LD output');
  // The "Schema type" text isn't programmatically associated with the
  // select (confirmed from a live run's accessibility snapshot), so it's
  // located by role instead. Only one `combobox` exists on the page before
  // a schema type is picked — if a doc ever ships with multiple schema
  // entries pre-selected, this will need scoping to the active entry.
  private readonly schemaTypeSelect = this.byRole('combobox');
  private readonly clearAllButton = this.byRole('button', 'Clear all mappings');

  constructor(page: Page) {
    super(page);
  }

  async openContentNode(nodeName: string): Promise<void> {
    // The content tree renders each node as a `link` inside a `menuitem`
    // (not an ARIA `treeitem`) — confirmed from a live run's accessibility
    // snapshot.
    await this.byRole('link', nodeName).click();
  }

  async openJsonLdTab(): Promise<void> {
    await this.jsonLdTab.click();
  }

  async enableJsonLdOutput(): Promise<void> {
    if (!(await this.enableToggle.isChecked())) {
      const save = this.waitForSave();
      await this.enableToggle.click();
      await save;
    }
  }

  async selectSchemaType(schemaType: string): Promise<void> {
    const save = this.waitForSave();
    await this.schemaTypeSelect.selectOption({ value: schemaType });
    await save;
  }

  /**
   * Maps a schema.org term (e.g. `headline`, `author.name`) to an Umbraco
   * property. `propertyLabel` must match the `property-picker` menu item's
   * accessible name, i.e. `"${contentPropertyName} (${propertyAlias})"` for a
   * regular content property — see `property-picker.element.ts#render()`.
   * The clickable element is a `button` nested inside an unnamed `menuitem`
   * (confirmed from a live run's accessibility snapshot), not the menuitem
   * itself.
   */
  async mapProperty(term: string, propertyLabel: string): Promise<void> {
    // Unmapped trigger button text is "Property for <term>" (the `label` prop
    // schema-mapping-grid passes down); once mapped it shows the mapped
    // property's own label instead, so this only matches pre-mapping state.
    await this.byRole('button', `Property for ${term}`).click();
    const save = this.waitForSave();
    await this.byRole('button', propertyLabel).click();
    await save;
  }

  /**
   * Clears any mappings already saved on this node, so a test starts from a
   * known-empty state regardless of what a previous (possibly failed) run
   * left behind — every mapping change persists immediately, so re-running
   * against the same node is not otherwise idempotent. `#onClearAll` guards
   * the action behind a native `confirm()` dialog, which Playwright would
   * otherwise hang on indefinitely.
   */
  async clearAllMappings(): Promise<void> {
    if (!(await this.clearAllButton.isVisible())) return;
    this.page.once('dialog', (dialog) => dialog.accept());
    const save = this.waitForSave();
    await this.clearAllButton.click();
    await save;
  }

  /** The currently-selected schema.org type value (e.g. `"Article"`), or `""` if none. */
  async selectedSchemaType(): Promise<string> {
    return this.schemaTypeSelect.inputValue();
  }

  /**
   * Whether a schema.org term is currently mapped to the given property —
   * i.e. its picker button shows `propertyLabel` rather than the unmapped
   * "Property for <term>" placeholder text.
   */
  async isPropertyMapped(term: string, propertyLabel: string): Promise<boolean> {
    const stillUnmapped = await this.byRole('button', `Property for ${term}`).isVisible();
    if (stillUnmapped) return false;
    return this.byRole('button', propertyLabel).isVisible();
  }

  /** Resolves once the debounce-free save POST for the last change completes. */
  private waitForSave() {
    return this.page.waitForResponse(
      (r) => r.url().includes('/umbraco/Schema.Map/api/v1/mappings') && r.request().method() === 'POST',
    );
  }
}
