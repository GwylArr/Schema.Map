import {
  css,
  customElement,
  html,
  nothing,
  repeat,
  state,
  when,
  type TemplateResult,
} from "@umbraco-cms/backoffice/external/lit";
import { UUITextStyles } from "@umbraco-cms/backoffice/external/uui";
import { UmbLitElement } from "@umbraco-cms/backoffice/lit-element";
import { umbHttpClient } from "@umbraco-cms/backoffice/http-client";
import type { UmbPropertyTypeModel } from "@umbraco-cms/backoffice/content-type";
import {
  JSON_LD_MAPPING_CONTEXT,
  SCHEMA_TYPE_PROPERTIES,
  SCHEMA_SUB_TYPES,
  type JsonLdBlockPropertyOption,
  type JsonLdPropertyMapping,
  type JsonLdSchemaEntry,
  type SchemaProperty,
} from "./types.js";
import type { JsonLdDoctypeDefault, JsonLdMappingWorkspaceViewContext } from "./json-ld-mapping.context.js";
import { buildExampleDocument } from "./json-ld-example.js";
import { validateJsonLd } from "./json-ld-validate.js";

import "./components/json-ld-type-picker.element.js";
import "./components/json-ld-validation-status.element.js";
import "./components/json-ld-mapping-row.element.js";
import "./components/schema-mapping-grid.element.js";
import "./components/schema-entries-bar.element.js";

@customElement("json-ld-mapping-workspace-view")
export class JsonLdMappingWorkspaceViewElement extends UmbLitElement {
  #ctx?: JsonLdMappingWorkspaceViewContext;

  @state() private _enabled = false;
  @state() private _entries: JsonLdSchemaEntry[] = [];
  @state() private _activeEntryId = "";
  @state() private _schemaType = "";
  @state() private _mappings: JsonLdPropertyMapping[] = [];
  @state() private _propertyTypes: UmbPropertyTypeModel[] = [];
  @state() private _blockPropertyOptions: JsonLdBlockPropertyOption[] = [];
  @state() private _source: "default" | "override" | "none" = "none";
  @state() private _default?: JsonLdDoctypeDefault;
  @state() private _contentTypeName = "";
  @state() private _resetError?: string;
  @state() private _documentUnique?: string;
  @state() private _pageUrl?: string;
  @state() private _sampleValues: Record<string, string> = {};
  @state() private _sampleSource?: string;
  #sampleTimer?: ReturnType<typeof setTimeout>;
  #sampleRequest = 0;

  constructor() {
    super();
    this.consumeContext(JSON_LD_MAPPING_CONTEXT, (ctx) => {
      if (!ctx) return;
      this.#ctx = ctx;
      this.observe(ctx.enabled,       (v) => { this._enabled      = v ?? false; }, "_enabled");
      this.observe(ctx.entries,       (v) => { this._entries      = v ?? []; }, "_entries");
      this.observe(ctx.activeEntryId, (v) => { this._activeEntryId = v ?? ""; }, "_activeEntryId");
      this.observe(ctx.schemaType,    (v) => { this._schemaType   = v ?? ""; }, "_schemaType");
      this.observe(ctx.mappings,      (v) => { this._mappings     = v ?? []; this.#scheduleSampleFetch(); }, "_mappings");
      this.observe(ctx.documentUnique, (v) => { this._documentUnique = v; this.#scheduleSampleFetch(); }, "_documentUnique");
      this.observe(ctx.source,          (v) => { this._source          = (v as typeof this._source) ?? "none"; }, "_source");
      this.observe(ctx.defaultData,     (v) => { this._default         = v; }, "_defaultData");
      this.observe(ctx.contentTypeName, (v) => { this._contentTypeName = v ?? ""; }, "_contentTypeName");
      this.observe(ctx.resetError,      (v) => { this._resetError      = v; }, "_resetError");
      this.observe(ctx.propertyTypes, (v) => { this._propertyTypes = v ?? []; }, "_propertyTypes");
      this.observe(ctx.blockPropertyOptions, (v) => { this._blockPropertyOptions = v ?? []; }, "_blockPropertyOptions");
    });
  }

  /** Debounced: reads real values for the mapped terms from this page (if published). */
  #scheduleSampleFetch() {
    clearTimeout(this.#sampleTimer);
    this.#sampleTimer = setTimeout(() => this.#fetchSampleValues(), 300);
  }

  async #fetchSampleValues() {
    const unique = this._documentUnique;
    if (!unique) return;
    const request = ++this.#sampleRequest;
    try {
      const { data, response } = await umbHttpClient.post({
        url: `/umbraco/Schema.Map/api/v1/mappings/${unique}/sample-values` as any,
        body: this._mappings.filter((m) => m.jsonLdTerm && m.propertyAlias),
        security: [{ type: "http", scheme: "bearer" }],
      });
      if (request !== this.#sampleRequest) return; // a newer request superseded this one
      const result = response.ok ? (data as any) : undefined;
      this._sampleValues = result?.values ?? {};
      this._sampleSource = result?.sourceName ?? undefined;
      this._pageUrl = result?.pageUrl ?? undefined;
    } catch {
      if (request !== this.#sampleRequest) return;
      this._sampleValues = {};
      this._sampleSource = undefined;
      this._pageUrl = undefined;
    }
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    clearTimeout(this.#sampleTimer);
  }

  /** Sorts nested keys (author.name) right after their parent (author), then alphabetically. */
  get #sortedMappings(): JsonLdPropertyMapping[] {
    return [...this._mappings].sort((a, b) => {
      // Rows with no term yet (newly added) always sink to the bottom.
      const aEmpty = !a.jsonLdTerm;
      const bEmpty = !b.jsonLdTerm;
      if (aEmpty !== bEmpty) return aEmpty ? 1 : -1;

      // Normalise to base-key comparison: "author.name" groups under "author"
      const aBase = a.jsonLdTerm.split(".")[0];
      const bBase = b.jsonLdTerm.split(".")[0];
      if (aBase !== bBase) return aBase.localeCompare(bBase);
      return a.jsonLdTerm.localeCompare(b.jsonLdTerm);
    });
  }

  #depthOf(term: string): number {
    return term.split(".").length - 1;
  }

  #onEnabledChange(e: Event) {
    this.#ctx?.setEnabled((e.target as HTMLInputElement).checked);
  }

  #onTypeChange(e: CustomEvent<{ value: string }>) {
    this.#ctx?.setSchemaType(e.detail.value);
  }

  #onMappingChange(e: CustomEvent<{ mapping: JsonLdPropertyMapping }>) {
    this.#ctx?.upsertMapping(e.detail.mapping);
  }

  #onMappingRemove(e: CustomEvent<{ id: string }>) {
    this.#ctx?.removeMapping(e.detail.id);
  }

  async #onReset() {
    if (!confirm("Discard this page's own settings and use the content type default again?")) return;
    await this.#ctx?.resetToDefault();
  }

  #onClearAll() {
    if (!confirm("Clear all JSON-LD mappings for this content item?")) return;
    this.#ctx?.clearMappings();
  }

  override render() {
    return html`
      <umb-body-layout>
        <div class="layout">
          ${this.#renderInheritanceBox()}
          ${this.#renderEnabledBox()}
          ${when(this._enabled, () => html`
            <uui-box>
              <schema-entries-bar
                .entries=${this._entries}
                .activeId=${this._activeEntryId}
                @entry-select=${(e: CustomEvent<{ id: string }>) => this.#ctx?.selectEntry(e.detail.id)}
                @entry-add=${() => this.#ctx?.addEntry()}
                @entry-remove=${(e: CustomEvent<{ id: string }>) => this.#ctx?.removeEntry(e.detail.id)}
              ></schema-entries-bar>
            </uui-box>
            ${this.#renderTypeBox()}
            ${when(!!this._schemaType, () => this.#renderPreviewBox())}
            ${this.#renderMappingsBox()}
          `)}
        </div>
      </umb-body-layout>
    `;
  }

  /** One-line summary of the content type default, e.g. "on, Organization" or "off". */
  get #defaultSummary(): string {
    const d = this._default;
    if (!d) return "none set";
    if (!d.enabled) return "off";
    return `on, ${d.schemas.map((s) => s.schemaType).filter(Boolean).join(" + ") || "no schema type"}`;
  }

  /** Tells the editor where this page's settings come from and offers a way back to the default. */
  #renderInheritanceBox() {
    const name = this._contentTypeName || "this content type";
    const sectionLink = html`<a href="/umbraco/section/schema-map" target="_blank">Schema.Map section</a>`;

    let icon = "icon-info";
    let headline = "";
    let detail: TemplateResult | string = "";

    if (this._source === "default") {
      icon = "icon-link";
      headline = `Using the default for ${name}`;
      detail = html`These settings come from the ${sectionLink} (<strong>${this.#defaultSummary}</strong>).
        Change anything below to customise this page; it will then stop following the default.`;
    } else if (this._source === "override") {
      icon = "icon-edit";
      headline = "Customised for this page";
      detail = html`These settings are saved on this page and override the default for ${name}
        (default: <strong>${this.#defaultSummary}</strong>, set in the ${sectionLink}).
        Changes to the default won't affect this page unless you reset it.`;
    } else {
      headline = `No default set for ${name}`;
      detail = html`Nothing is configured for this content type in the ${sectionLink}, so JSON-LD is off
        unless you enable it here.`;
    }

    return html`
      <uui-box>
        <div class="inheritance">
          <uui-icon name=${icon}></uui-icon>
          <div class="inheritance-text">
            <strong>${headline}</strong>
            <span class="description">${detail}</span>
            ${when(this._resetError, () => html`<span class="reset-error">${this._resetError}</span>`)}
          </div>
          ${when(this._source === "override", () => html`
            <uui-button look="secondary" label="Reset to default" @click=${this.#onReset}>
              Reset to default
            </uui-button>
          `)}
        </div>
      </uui-box>
    `;
  }

  /** Preview of the JSON-LD this page will output, built from the current (possibly unsaved) settings. */
  #renderPreviewBox() {
    // Sitewide schemas (e.g. BreadcrumbList) always come from the content type default.
    const example = buildExampleDocument(
      this._schemaType,
      this._mappings,
      this._sampleValues,
      this._default?.additionalSchemas ?? [],
      !!this._sampleSource,
    );
    return html`
      <uui-box headline="JSON-LD Preview">
        <p class="description">
          An example of the <strong>${this._schemaType}</strong> output for this page.
          ${this._sampleSource
            ? html`Mapped properties show the page's published content.`
            : html`This page isn't published yet, so mapped properties show as <code>{{propertyAlias}}</code>.`}
          Optional properties with no value are left out; a mandatory property with no value is flagged.
        </p>
        <json-ld-validation-status
          .result=${validateJsonLd(this._schemaType, this._mappings, this._sampleValues, !!this._sampleSource, "this page")}
        ></json-ld-validation-status>
        ${this.#renderTestLinks()}
        <pre class="example-output"><code>${JSON.stringify(example, null, 2)}</code></pre>
      </uui-box>
    `;
  }

  /** Deep links to external validators; they fetch the live page, so it must be published and publicly reachable. */
  #renderTestLinks() {
    const url = this._pageUrl;
    if (!url) return nothing;
    const enc = encodeURIComponent(url);
    return html`
      <div class="test-links">
        <uui-button look="secondary" compact label="Test in Schema Markup Validator"
          href="https://validator.schema.org/#url=${enc}" target="_blank" rel="noopener">
          Test in Schema Markup Validator
        </uui-button>
        <uui-button look="secondary" compact label="Test in Google Rich Results Test"
          href="https://search.google.com/test/rich-results?url=${enc}" target="_blank" rel="noopener">
          Test in Google Rich Results Test
        </uui-button>
        <small>Needs the published page to be publicly reachable (not localhost).</small>
      </div>
    `;
  }

  #renderEnabledBox() {
    return html`
      <uui-box>
        <div class="enabled-row">
          <div class="enabled-info">
            <span class="enabled-label">Enable JSON-LD output</span>
            <span class="enabled-desc">
              When on, a <code>&lt;script type="application/ld+json"&gt;</code> block
              will be rendered for this page using the mappings below.
            </span>
          </div>
          <uui-toggle
            .checked=${this._enabled}
            @change=${this.#onEnabledChange}
            label="Enable JSON-LD output"
          ></uui-toggle>
        </div>
      </uui-box>
    `;
  }

  #renderTypeBox() {
    return html`
      <uui-box headline="Schema.org Type">
        <p class="description">
          Select the schema.org <code>@type</code> that best describes this
          content item.
        </p>
        <umb-property-layout label="Schema type" description="e.g. WebPage, Article, Product">
          <json-ld-type-picker
            slot="editor"
            .value=${this._schemaType}
            @change=${this.#onTypeChange}
          ></json-ld-type-picker>
        </umb-property-layout>
      </uui-box>
    `;
  }

  #mappingFor(term: string): JsonLdPropertyMapping | undefined {
    return this._mappings.find((m) => m.jsonLdTerm === term);
  }

  get #allTypeTerms(): Set<string> {
    const terms = new Set<string>();
    const walk = (props: SchemaProperty[], prefix: string) => {
      for (const p of props) {
        const term = prefix ? `${prefix}.${p.term}` : p.term;
        terms.add(term);
        if (p.subType) walk(SCHEMA_SUB_TYPES[p.subType] ?? [], term);
      }
    };
    walk(SCHEMA_TYPE_PROPERTIES[this._schemaType] ?? [], "");
    return terms;
  }

  /** Set (or clear, when `alias` is empty) the property mapped to a schema term. */
  #setTermAlias(term: string, alias: string) {
    const existing = this.#mappingFor(term);
    if (!alias) {
      if (existing) this.#ctx?.removeMapping(existing.id);
      return;
    }
    if (existing) this.#ctx?.upsertMapping({ ...existing, propertyAlias: alias });
    else this.#ctx?.addMapping({ jsonLdTerm: term, propertyAlias: alias });
  }

  #onTermAliasChange(e: CustomEvent<{ term: string; alias: string }>) {
    this.#setTermAlias(e.detail.term, e.detail.alias);
  }

  /** One list of the type's schema.org properties, each with the Umbraco property that supplies it. */
  #renderMappingsBox() {
    const typeTerms = this.#allTypeTerms;
    // Rows saved with a term this type doesn't define — still editable/removable.
    const otherMappings = this.#sortedMappings.filter((m) => m.jsonLdTerm && !typeTerms.has(m.jsonLdTerm));

    return html`
      <uui-box headline="${this._schemaType ? `${this._schemaType} Properties` : "Property Mappings"}">
        ${when(
          !this._schemaType,
          () => html`<p class="empty-state">Choose a schema type above to map its properties.</p>`,
          () => html`
            <p class="description">
              Choose the Umbraco property that supplies each schema.org property.
              <span class="required-star">*</span> = required or strongly recommended by Google.
              Pick <em>Custom…</em> to type a free-form value or alias.
            </p>
            <schema-mapping-grid
              .schemaType=${this._schemaType}
              .mappings=${this._mappings}
              .propertyTypes=${this._propertyTypes}
              .blockPropertyOptions=${this._blockPropertyOptions}
              @term-alias-change=${this.#onTermAliasChange}
            ></schema-mapping-grid>
          `,
        )}

        ${when(
          otherMappings.length > 0,
          () => html`
            <h4 class="other-heading">Other mappings</h4>
            <p class="description">These keys aren't part of the selected schema type.</p>
            <uui-table class="mapping-table">
              <uui-table-head>
                <uui-table-head-cell>JSON-LD Key</uui-table-head-cell>
                <uui-table-head-cell>Property</uui-table-head-cell>
                <uui-table-head-cell></uui-table-head-cell>
              </uui-table-head>
              ${repeat(
                otherMappings,
                (m) => m.id,
                (m) => html`
                  <json-ld-mapping-row
                    .mapping=${m}
                    .availablePropertyTypes=${this._propertyTypes}
                    .blockPropertyOptions=${this._blockPropertyOptions}
                    .schemaTerms=${[...typeTerms]}
                    .depth=${this.#depthOf(m.jsonLdTerm)}
                    @mapping-change=${this.#onMappingChange}
                    @mapping-remove=${this.#onMappingRemove}
                  ></json-ld-mapping-row>
                `,
              )}
            </uui-table>
          `,
        )}

        ${when(
          this._mappings.length > 0,
          () => html`
            <div class="row-actions">
              <uui-button look="secondary" color="danger" label="Clear all mappings" @click=${this.#onClearAll}>
                <uui-icon name="icon-trash"></uui-icon>
                Clear all
              </uui-button>
            </div>
          `,
        )}
      </uui-box>
    `;
  }

  static override styles = [
    UUITextStyles,
    css`
      :host { display: block; }

      .test-links {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--uui-size-space-3);
        margin: var(--uui-size-space-3) 0;
      }

      .inheritance {
        display: flex;
        align-items: center;
        gap: var(--uui-size-space-4);
      }

      .inheritance-text {
        display: flex;
        flex-direction: column;
        gap: var(--uui-size-space-1);
        flex: 1;
      }

      .reset-error {
        color: var(--uui-color-danger-standalone);
      }

      .example-output {
        margin: 0;
        padding: var(--uui-size-space-4);
        background: var(--uui-color-surface-alt);
        border: 1px solid var(--uui-color-border);
        border-radius: var(--uui-border-radius);
        overflow-x: auto;
        font-family: var(--uui-font-monospace, monospace);
        font-size: 0.875em;
        line-height: 1.5;
      }


      .layout {
        display: flex;
        flex-direction: column;
        gap: var(--uui-size-layout-1);
        padding: var(--uui-size-layout-1);
      }

      .enabled-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: var(--uui-size-space-4);
      }

      .enabled-info {
        display: flex;
        flex-direction: column;
        gap: var(--uui-size-space-1);
      }

      .enabled-label {
        font-weight: 600;
      }

      .enabled-desc {
        font-size: 0.875em;
        color: var(--uui-color-text-alt);
      }

      .enabled-desc code {
        font-family: var(--uui-font-monospace, monospace);
        background: var(--uui-color-surface-alt);
        padding: 0 4px;
        border-radius: 3px;
      }

      .description {
        color: var(--uui-color-text-alt);
        margin-bottom: var(--uui-size-space-3);
      }

      .description code {
        font-family: var(--uui-font-monospace, monospace);
        background: var(--uui-color-surface-alt);
        padding: 0 4px;
        border-radius: 3px;
      }

      .schema-props-grid {
        display: flex;
        flex-direction: column;
        gap: 1px;
        border: 1px solid var(--uui-color-border);
        border-radius: var(--uui-border-radius);
        overflow: hidden;
      }

      .schema-prop-row {
        display: flex;
        align-items: center;
        gap: var(--uui-size-space-3);
        padding-top: var(--uui-size-space-3);
        padding-bottom: var(--uui-size-space-3);
        padding-right: var(--uui-size-space-4);
        background: var(--uui-color-surface);
        border-bottom: 1px solid var(--uui-color-border);
      }

      .schema-prop-row:last-child { border-bottom: none; }

      .schema-prop-row.is-required {
        background: color-mix(in srgb, var(--uui-color-surface) 92%, var(--uui-color-danger));
      }

      .schema-prop-row.is-mapped { opacity: 0.6; }

      .schema-prop-info {
        flex: 1;
        display: flex;
        flex-wrap: wrap;
        align-items: baseline;
        gap: var(--uui-size-space-2) var(--uui-size-space-3);
      }

      .depth-indicator {
        color: var(--uui-color-text-alt);
        font-size: 0.9em;
        flex-shrink: 0;
      }

      .schema-prop-term {
        font-family: var(--uui-font-monospace, monospace);
        font-size: 0.875em;
        color: var(--uui-color-text);
        white-space: nowrap;
      }

      .schema-prop-label {
        font-size: 0.875em;
        font-weight: 600;
        color: var(--uui-color-text);
        white-space: nowrap;
      }

      .schema-prop-desc {
        font-size: 0.875em;
        color: var(--uui-color-text-alt);
      }

      .sub-type-badge {
        font-size: 0.875em;
        font-family: var(--uui-font-monospace, monospace);
        color: var(--uui-color-interactive);
        background: var(--uui-color-surface-alt);
        border: 1px solid var(--uui-color-border);
        border-radius: 3px;
        padding: 1px 5px;
        white-space: nowrap;
      }

      .required-star {
        color: var(--uui-color-danger);
        font-weight: 700;
        margin-right: 2px;
      }

      .schema-prop-actions {
        display: flex;
        align-items: center;
        gap: var(--uui-size-space-1);
        flex-shrink: 0;
      }

      .mapped-badge {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        font-size: 0.875em;
        color: var(--uui-color-positive);
        padding: 2px 8px;
        white-space: nowrap;
      }

      .other-heading { margin: var(--uui-size-space-5) 0 var(--uui-size-space-2); }

      .mapping-table {
        width: 100%;
        margin-bottom: var(--uui-size-space-4);
      }

      .empty-state {
        color: var(--uui-color-text-alt);
        font-style: italic;
        text-align: center;
        padding: var(--uui-size-space-5) 0;
      }

      .row-actions {
        display: flex;
        align-items: center;
        gap: var(--uui-size-space-3);
        flex-wrap: wrap;
        margin-top: var(--uui-size-space-3);
      }

      uui-table-head-cell:last-child { width: 48px; }
    `,
  ];
}

export default JsonLdMappingWorkspaceViewElement;

declare global {
  interface HTMLElementTagNameMap {
    "json-ld-mapping-workspace-view": JsonLdMappingWorkspaceViewElement;
  }
}
