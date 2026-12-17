import {
  css,
  customElement,
  html,
  property,
  repeat,
  state,
  when,
} from "@umbraco-cms/backoffice/external/lit";
import { UUITextStyles } from "@umbraco-cms/backoffice/external/uui";
import { observeCanEditDefaults } from "../../permissions/can-edit-defaults.js";
import { umbHttpClient } from "@umbraco-cms/backoffice/http-client";
import { UmbLitElement } from "@umbraco-cms/backoffice/lit-element";
import type { UmbPropertyTypeModel } from "@umbraco-cms/backoffice/content-type";
import {
  SCHEMA_TYPE_PROPERTIES,
  SCHEMA_SUB_TYPES,
  SITEWIDE_SCHEMAS,
  type JsonLdPropertyMapping,
  type JsonLdSchemaEntry,
  type SchemaProperty,
} from "../types.js";

import { JsonLdDoctypeDefaultContext } from "../json-ld-doctype-default.context.js";
import { buildExampleDocument, buildExampleGraph } from "../json-ld-example.js";
import { validateJsonLd } from "../json-ld-validate.js";

import "./json-ld-type-picker.element.js";
import "./json-ld-validation-status.element.js";
import "./json-ld-mapping-row.element.js";
import "./auto-mapping-tab.element.js";
import "./schema-mapping-grid.element.js";
import "./schema-entries-bar.element.js";

/** Panel for editing a content type's default mappings; set `.contentTypeAlias` and `.contentType` to switch target. */
@customElement("doctype-defaults-panel")
export class DoctypeDefaultsPanelElement extends UmbLitElement {
  #ctx?: JsonLdDoctypeDefaultContext;

  /** Changing this re-points the panel at a new content type. */
  @property({ attribute: false })
  public set contentTypeAlias(value: string) {
    if (value === this._contentTypeAlias) return;
    this._contentTypeAlias = value;
    this.#initializeContext();
  }
  public get contentTypeAlias() {
    return this._contentTypeAlias;
  }
  private _contentTypeAlias = "";

  /** Full content type detail (used for its `properties` list). */
  @property({ attribute: false })
  public set contentType(value: any) {
    this._contentType = value;
    this._propertyTypes = value?.properties ?? [];
  }
  public get contentType() {
    return this._contentType;
  }
  private _contentType: any;

  @state() private _saveError?: string;
  @state() private _dirty = false;
  @state() private _canEdit = false;

  /** Set when Save is pressed with JSON-LD enabled but no schema type chosen. */
  @state() private _typeError = false;
  @state() private _saving = false;
  @state() private _enabled = false;
  @state() private _entries: JsonLdSchemaEntry[] = [];
  @state() private _activeEntryId = "";
  @state() private _schemaType = "";
  @state() private _additionalSchemas: string[] = [];
  @state() private _dismissedSuggestions: string[] = [];
  @state() private _autoMappingMode = "disabled";
  @state() private _autoMappingSuppressions: string[] = [];
  @state() private _mappings: JsonLdPropertyMapping[] = [];
  @state() private _propertyTypes: UmbPropertyTypeModel[] = [];
  @state() private _entrySamples: Record<string, Record<string, string>> = {};
  /** Opens on the combined "All schemas" tab when there are several. */
  @state() private _showAll = true;

  private get _sampleValues(): Record<string, string> {
    return this._entrySamples[this._activeEntryId] ?? {};
  }
  @state() private _sampleSource?: string;
  #sampleTimer?: ReturnType<typeof setTimeout>;
  #sampleRequest = 0;
  @state() private _activeTab: "basic" | "auto-mapping" | "manual" = "basic";

  constructor() {
    super();
    observeCanEditDefaults(this, (can) => { this._canEdit = can; });
  }

  #initializeContext() {
    // Tear down any previous context so its controller/state don't linger.
    this.#ctx?.destroy();
    this.#ctx = undefined;
    this._activeTab = "basic";
    this._showAll = true;
    this._typeError = false;
    this._dismissedSuggestions = [];

    if (!this._contentTypeAlias) return;

    this.#ctx = new JsonLdDoctypeDefaultContext(this, this._contentTypeAlias);

    this.observe(this.#ctx.dirty, (v) => { this._dirty = v ?? false; }, "jsonLdDefaultDirty");
    this.observe(this.#ctx.saving, (v) => { this._saving = v ?? false; }, "jsonLdDefaultSaving");
    this.observe(this.#ctx.saveError, (v) => { this._saveError = v; }, "jsonLdDefaultSaveError");
    this.observe(this.#ctx.enabled,    (v) => { this._enabled    = v ?? false; }, "jsonLdDefaultEnabled");
    this.observe(this.#ctx.entries, (v) => { this._entries = v ?? []; this.#scheduleSampleFetch(); }, "jsonLdDefaultEntries");
    this.observe(this.#ctx.activeEntryId, (v) => { this._activeEntryId = v ?? ""; }, "jsonLdDefaultActiveEntry");
    this.observe(this.#ctx.schemaType, (v) => { this._schemaType = v ?? ""; }, "jsonLdDefaultSchemaType");
    this.observe(this.#ctx.additionalSchemas, (v) => { this._additionalSchemas = v ?? []; }, "jsonLdDefaultAdditionalSchemas");
    this.observe(this.#ctx.autoMappingMode, (v) => { this._autoMappingMode = v ?? "disabled"; }, "jsonLdDefaultAutoMode");
    this.observe(this.#ctx.autoMappingSuppressions, (v) => { this._autoMappingSuppressions = v ?? []; }, "jsonLdDefaultAutoSuppressions");
    this.observe(this.#ctx.mappings,   (v) => { this._mappings   = v ?? []; this.#scheduleSampleFetch(); }, "jsonLdDefaultMappings");
  }

  /** Debounced: reads real values from the first published node of this doctype. */
  #scheduleSampleFetch() {
    clearTimeout(this.#sampleTimer);
    this.#sampleTimer = setTimeout(() => this.#fetchSampleValues(), 300);
  }

  async #fetchSampleValues() {
    const alias = this._contentTypeAlias;
    if (!alias) return;
    const request = ++this.#sampleRequest;
    try {
      // One request per schema: terms like "name" repeat across schemas, so values can't share a request.
      const results = await Promise.all(this._entries.filter((e) => e.schemaType).map(async (entry) => {
        const { data, response } = await umbHttpClient.post({
          url: `/umbraco/Schema.Map/api/v1/doctype-defaults/${alias}/sample-values` as any,
          body: entry.mappings.filter((m) => m.jsonLdTerm && m.propertyAlias),
          security: [{ type: "http", scheme: "bearer" }],
        });
        return { id: entry.id, result: response.ok ? (data as any) : undefined };
      }));
      if (request !== this.#sampleRequest) return; // a newer request superseded this one
      this._entrySamples = Object.fromEntries(results.map((r) => [r.id, r.result?.values ?? {}]));
      this._sampleSource = results.find((r) => r.result)?.result?.sourceName ?? undefined;
    } catch {
      if (request !== this.#sampleRequest) return;
      this._entrySamples = {};
      this._sampleSource = undefined;
    }
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    clearTimeout(this.#sampleTimer);
    this.#ctx?.destroy();
    this.#ctx = undefined;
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
    this._typeError = false;
    this.#ctx?.setSchemaType(e.detail.value);
  }

  #onMappingChange(e: CustomEvent<{ mapping: JsonLdPropertyMapping }>) {
    this.#ctx?.upsertMapping(e.detail.mapping);
  }

  #onMappingRemove(e: CustomEvent<{ id: string }>) {
    this.#ctx?.removeMapping(e.detail.id);
  }

  #onClearAll() {
    if (!confirm("Clear all JSON-LD mappings for this content type?")) return;
    this.#ctx?.clearMappings();
  }

  #onTabChange(tab: "basic" | "auto-mapping" | "manual") {
    this._activeTab = tab;
  }

  override render() {
    if (!this._contentTypeAlias) {
      return html`
        <div class="empty-panel">
          <uui-icon name="icon-brackets"></uui-icon>
          <p>Select a content type on the left to configure its default JSON-LD mappings.</p>
        </div>
      `;
    }

    return html`
      <umb-body-layout headline="JSON-LD Mapping Defaults">
        <div class="layout">
          <p class="intro">
            Default JSON-LD schema mappings for this content type. They apply to all content of
            this type unless overridden on the page itself. Changes take effect when you press Save.
          </p>
          ${when(!this._canEdit, () => html`
            <p class="read-only" role="status">
              <uui-icon name="icon-lock"></uui-icon>
              You can view these defaults but don't have permission to edit them.
            </p>
          `)}
          <div ?inert=${!this._canEdit}>${this.#renderEnabledBox()}</div>
          ${when(this._enabled, () => html`
            <uui-box>
              <schema-entries-bar
                .entries=${this._entries}
                .activeId=${this._activeEntryId}
                .allActive=${this.#allTabShown}
                @entry-select=${(e: CustomEvent<{ id: string }>) => { this._showAll = false; this.#ctx?.selectEntry(e.detail.id); }}
                @all-select=${() => { this._showAll = true; }}
                @entry-add=${() => { this._showAll = false; this.#ctx?.addEntry(); }}
                @entry-remove=${(e: CustomEvent<{ id: string }>) => this.#ctx?.removeEntry(e.detail.id)}
              ></schema-entries-bar>
              ${this.#allTabShown
                ? this.#renderAllSchemas()
                : html`
                    ${this.#renderTabNavigation()}
                    <div class="tab-content" ?inert=${!this._canEdit}>
                      ${when(this._activeTab === "basic", () => this.#renderBasicTab())}
                      ${when(this._activeTab === "auto-mapping", () => this.#renderAutoMappingTab())}
                      ${when(this._activeTab === "manual", () => this.#renderManualTab())}
                    </div>
                  `}
            </uui-box>
          `)}
        </div>
        ${this.#renderFooter()}
      </umb-body-layout>
    `;
  }

  get #allTabShown(): boolean {
    return this._showAll && this._entries.filter((e) => e.schemaType).length > 1;
  }

  #renderAllSchemas() {
    const entries = this._entries.filter((e) => e.schemaType);
    const graph = buildExampleGraph(
      entries.map((e) => ({ schemaType: e.schemaType, mappings: e.mappings, sampleValues: this._entrySamples[e.id] ?? {} })),
      this._additionalSchemas,
      !!this._sampleSource,
    );
    return html`
      <section class="all-schemas">
        <h3>All schemas</h3>
        <ul class="schema-list">
          ${entries.map((e) => html`
            <li>
              <uui-icon name="icon-check"></uui-icon>
              <button type="button" class="link" @click=${() => { this._showAll = false; this.#ctx?.selectEntry(e.id); }}>
                ${e.schemaType}
              </button>
            </li>
          `)}
          ${this._additionalSchemas.map((t) => html`
            <li><uui-icon name="icon-check"></uui-icon><span>${t}</span></li>
          `)}
        </ul>
        <p class="description">
          All ${entries.length} schemas together, as they'll render in the page's single
          <code>&lt;script type="application/ld+json"&gt;</code> block.
          ${this._sampleSource
            ? html`Mapped properties show real content from the first published page (<strong>${this._sampleSource}</strong>).`
            : html`No published page of this type was found, so mapped properties show as <code>{{propertyAlias}}</code>.`}
        </p>
        <pre class="example-output"><code>${JSON.stringify(graph, null, 2)}</code></pre>
      </section>
    `;
  }

  #renderTabNavigation() {
    return html`
      <div class="tab-navigation">
        <button
          class="tab-button ${this._activeTab === "basic" ? "active" : ""}"
          @click=${() => this.#onTabChange("basic")}
        >
          Basic Settings
        </button>
        ${when(
          this._enabled,
          () => html`
            <button
              class="tab-button ${this._activeTab === "auto-mapping" ? "active" : ""}"
              @click=${() => this.#onTabChange("auto-mapping")}
            >
              Auto-Mapping
            </button>
            <button
              class="tab-button ${this._activeTab === "manual" ? "active" : ""}"
              @click=${() => this.#onTabChange("manual")}
            >
              Manual Mappings
            </button>
          `,
        )}
      </div>
    `;
  }

  async #onSave() {
    // Validate only on save, not while the editor is still filling things in.
    if (this._enabled && !this._schemaType) {
      this._typeError = true;
      return;
    }
    this._typeError = false;
    await this.#ctx?.save();
  }

  /** Sticky footer: save status on the left, Save button on the right. */
  #renderFooter() {
    return html`
      <umb-footer-layout slot="footer">
        ${when(this._saveError, () => html`
          <div class="save-error" role="alert">
            <uui-icon name="icon-alert"></uui-icon>
            <span><strong>Not saved.</strong> ${this._saveError}</span>
          </div>
        `, () => html`
          <span class="save-status">${this._dirty ? "You have unsaved changes." : "All changes saved."}</span>
        `)}
        <uui-button
          slot="actions"
          look="primary"
          color="positive"
          label="Save"
          .state=${this._saving ? "waiting" : undefined}
          ?disabled=${!this._canEdit || (!this._dirty && !this._saveError)}
          @click=${this.#onSave}
        >Save</uui-button>
      </umb-footer-layout>
    `;
  }

  #renderBasicTab() {
    return html`
      ${this.#renderTypeBox()}
      ${when(!!this._schemaType, () => html`
        ${this.#renderAdditionalSchemasBox()}
        ${this.#renderExampleOutputBox()}
      `)}
    `;
  }

  #renderAdditionalSchemasBox() {
    return html`
      <uui-box headline="Additional Schemas">
        <p class="description">
          Sitewide schemas to output alongside the ${this._schemaType} on pages of this type.
          Organization and WebSite aren't sitewide — set those as the primary schema on your homepage type.
        </p>
        <div class="additional-schemas">
          ${SITEWIDE_SCHEMAS.map(
            (s) => html`
              <uui-checkbox
                label="${s.label}"
                .checked=${this._additionalSchemas.includes(s.type)}
                @change=${(e: Event) =>
                  this.#ctx?.toggleAdditionalSchema(s.type, (e.target as HTMLInputElement).checked)}
              >
                <strong>${s.label}</strong> <span class="description">— ${s.description}</span>
              </uui-checkbox>
            `,
          )}
        </div>
      </uui-box>
    `;
  }

  #renderExampleOutputBox() {
    const example = buildExampleDocument(this._schemaType, this._mappings, this._sampleValues, this._additionalSchemas, !!this._sampleSource);
    return html`
      <uui-box headline="Example JSON-LD Output">
        <p class="description">
          An example of the <strong>${this._schemaType}</strong> output for this content type.
          ${this._sampleSource
            ? html`Mapped properties show real content from the first published page
                (<strong>${this._sampleSource}</strong>).`
            : html`No published page of this type was found, so mapped properties show as
                <code>{{propertyAlias}}</code>.`}
          Optional properties with no value are left out; a mandatory property with no value is flagged.
        </p>
        <json-ld-validation-status
          .result=${validateJsonLd(this._schemaType, this._mappings, this._sampleValues, !!this._sampleSource)}
        ></json-ld-validation-status>
        <pre class="example-output"><code>${JSON.stringify(example, null, 2)}</code></pre>
      </uui-box>
    `;
  }

  #renderAutoMappingTab() {
    return html`
      <auto-mapping-tab
        .contentTypeAlias=${this._contentTypeAlias}
        .schemaType=${this._schemaType}
        .contentTypeProperties=${this._propertyTypes}
        .mappings=${this._mappings}
        .dismissed=${this._dismissedSuggestions}
        @suggestion-dismiss=${(e: CustomEvent<{ key: string }>) => (this._dismissedSuggestions = [...this._dismissedSuggestions, e.detail.key])}
        .mode=${this._autoMappingMode}
        .suppressions=${this._autoMappingSuppressions}
        @mode-change=${(e: CustomEvent<string>) => this.#ctx?.setAutoMappingMode(e.detail)}
        @suppressions-change=${(e: CustomEvent<string[]>) => this.#ctx?.setAutoMappingSuppressions(e.detail)}
        @term-alias-change=${this.#onTermAliasChange}
      ></auto-mapping-tab>
    `;
  }

  #renderManualTab() {
    return html`
      ${this.#renderMappingsBox()}
    `;
  }

  #renderEnabledBox() {
    return html`
      <uui-box headline="${this.contentType?.name ?? this._contentTypeAlias}">
        <div class="enabled-row">
          <div class="enabled-info">
            <span class="enabled-label">Enable JSON-LD output</span>
            <span class="enabled-desc">
              When on, a <code>&lt;script type="application/ld+json"&gt;</code> block
              will be rendered for documents of this type using the mappings below.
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
    const missingType = this._typeError && !this._schemaType;
    return html`
      <uui-box headline="Schema.org Type">
        <p class="description">
          Select the schema.org <code>@type</code> that best describes this
          content type.
        </p>
        <umb-property-layout
          label="Schema type"
          description="e.g. WebPage, Article, Product"
          .invalid=${missingType}
        >
          <json-ld-type-picker
            slot="editor"
            .value=${this._schemaType}
            @change=${this.#onTypeChange}
          ></json-ld-type-picker>
        </umb-property-layout>
        ${when(
          missingType,
          () => html`<p class="validation-message">Choose a schema type before saving, or turn JSON-LD output off.</p>`,
        )}
      </uui-box>
    `;
  }

  #mappingFor(term: string): JsonLdPropertyMapping | undefined {
    return this._mappings.find((m) => m.jsonLdTerm === term);
  }

  /** Every term (top-level and nested) defined for the selected type. */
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

  #renderMappingsBox() {
    const typeTerms = this.#allTypeTerms;
    // Rows saved with a term this type doesn't define (or none yet) — still editable/removable.
    const otherMappings = this.#sortedMappings.filter((m) => !typeTerms.has(m.jsonLdTerm));

    return html`
      <uui-box headline="${this._schemaType ? `${this._schemaType} Properties` : "Property Mappings"}">
        ${when(
          !this._schemaType,
          () => html`<p class="empty-state">Choose a schema type on the Basic tab to map its properties.</p>`,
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
      :host { display: block; height: 100%; }

      .read-only {
        display: flex;
        align-items: center;
        gap: var(--uui-size-space-2);
        margin: 0 0 var(--uui-size-space-4);
        padding: var(--uui-size-space-3) var(--uui-size-space-4);
        background: var(--uui-color-surface-alt);
        border-radius: var(--uui-border-radius);
        color: var(--uui-color-text-alt);
      }

      .intro {
        color: var(--uui-color-text-alt);
        margin: 0;
        font-size: 0.9em;
      }

      .layout {
        display: flex;
        flex-direction: column;
        gap: var(--uui-size-layout-1);
        padding: var(--uui-size-layout-1);
      }

      .empty-panel {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: var(--uui-size-space-3);
        padding: var(--uui-size-layout-3) var(--uui-size-layout-1);
        color: var(--uui-color-text-alt);
        text-align: center;
      }

      .empty-panel uui-icon {
        font-size: 2em;
      }

      .save-status {
        margin-left: var(--uui-size-layout-1);
        color: var(--uui-color-text-alt);
      }

      .save-error {
        margin-left: var(--uui-size-layout-1);
        display: flex;
        gap: var(--uui-size-space-3);
        align-items: flex-start;
        color: var(--uui-color-danger-standalone);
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

      .validation-message {
        color: var(--uui-color-danger);
        font-size: 0.875em;
        margin: var(--uui-size-space-2) 0 0;
      }

      .additional-schemas { display: flex; flex-direction: column; gap: var(--uui-size-space-3); }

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

      .tab-navigation {
        display: flex;
        gap: 0;
        border-bottom: 2px solid var(--uui-color-border);
        margin: var(--uui-size-layout-1) 0;
      }

      .tab-button {
        padding: var(--uui-size-space-3) var(--uui-size-space-4);
        background: transparent;
        border: none;
        color: var(--uui-color-text-alt);
        font-weight: 500;
        cursor: pointer;
        position: relative;
        white-space: nowrap;
        font-size: 0.95em;
        transition: color 0.2s ease;
      }

      .tab-button:hover {
        color: var(--uui-color-text);
      }

      .tab-button.active {
        color: var(--uui-color-interactive);
      }

      .tab-button.active::after {
        content: "";
        position: absolute;
        bottom: -2px;
        left: 0;
        right: 0;
        height: 2px;
        background: var(--uui-color-interactive);
      }

      .all-schemas { margin-top: var(--uui-size-layout-1); }
      .all-schemas h3 { margin: 0 0 var(--uui-size-space-3); }
      .schema-list { list-style: none; margin: 0 0 var(--uui-size-space-4); padding: 0; display: flex; flex-direction: column; gap: var(--uui-size-space-2); }
      .schema-list li { display: flex; align-items: center; gap: var(--uui-size-space-2); }
      .schema-list uui-icon { color: var(--uui-color-positive); }
      .schema-list .link { background: none; border: 0; padding: 0; font: inherit; font-weight: 600; color: var(--uui-color-interactive); cursor: pointer; }
      .schema-list .link:hover { text-decoration: underline; }

      .tab-content {
        display: flex;
        flex-direction: column;
        gap: var(--uui-size-layout-1);
      }
    `,
  ];
}

export default DoctypeDefaultsPanelElement;

declare global {
  interface HTMLElementTagNameMap {
    "doctype-defaults-panel": DoctypeDefaultsPanelElement;
  }
}
