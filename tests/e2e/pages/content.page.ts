import type { Page } from '@playwright/test';
import { BasePage } from './base.page';

/**
 * Lightweight front-end page object for reading the `<script
 * type="application/ld+json">` tag the `<schema-map asp-content="Model" />`
 * tag helper renders — see `src/Schema.Map/TagHelpers/JsonLdTagHelper.cs`.
 * Renders nothing when there's no mapping, so `jsonLdScripts` may be empty.
 */
export class ContentPage extends BasePage {
  readonly jsonLdScripts = this.page.locator('script[type="application/ld+json"]');

  constructor(page: Page) {
    super(page);
  }

  async goto(path: string): Promise<void> {
    await this.page.goto(path);
  }

  /** Parses the Nth (default: first) ld+json script's text content as JSON. */
  async readJsonLd(index = 0): Promise<unknown> {
    const raw = await this.jsonLdScripts.nth(index).textContent();
    if (!raw) throw new Error(`No <script type="application/ld+json"> found at index ${index}`);
    return JSON.parse(raw);
  }

  /**
   * Finds the entry with the given `@type` in the ld+json document's
   * `@graph` array — `SchemaMapService` always wraps output as
   * `{ "@context": ..., "@graph": [...] }`, even for a single schema (see
   * `JsonLdGraphDocument` in `Models/SchemaModels.cs`).
   */
  async findSchema(type: string, index = 0): Promise<Record<string, unknown>> {
    const doc = (await this.readJsonLd(index)) as { '@graph'?: Record<string, unknown>[] };
    const entry = doc['@graph']?.find((e) => e['@type'] === type);
    if (!entry) throw new Error(`No "@graph" entry with "@type": "${type}" found`);
    return entry;
  }
}
