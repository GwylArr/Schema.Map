import {
  css,
  customElement,
  html,
  repeat,
  state,
  when,
  type TemplateResult,
} from "@umbraco-cms/backoffice/external/lit";
import { UUITextStyles } from "@umbraco-cms/backoffice/external/uui";
import { UmbLitElement } from "@umbraco-cms/backoffice/lit-element";
import type { UmbPropertyTypeModel } from "@umbraco-cms/backoffice/content-type";
import {
  JSON_LD_MAPPING_CONTEXT,
  SCHEMA_TYPE_PROPERTIES,
  SCHEMA_SUB_TYPES,
  type JsonLdPropertyMapping,
  type SchemaProperty,
} from "./types.js";
import type { JsonLdMappingWorkspaceViewContext } from "./json-ld-mapping.context.js";

import "./components/json-ld-type-picker.element.js";
import "./components/json-ld-mapping-row.element.js";

@customElement("json-ld-mapping-workspace-view")
export class JsonLdMappingWorkspaceViewElement extends UmbLitElement {
  #ctx?: JsonLdMappingWorkspaceViewContext;

  @state() private _enabled = false;
  @state() private _schemaType = "";
  @state() private _mappings: JsonLdPropertyMapping[] = [];
  @state() private _propertyTypes: UmbPropertyTypeModel[] = [];

  /** Set of schema property terms whose sub-type panel is expanded in the reference box. */
  @state() private _expandedSubTypes = new Set<string>();

  // ── Setup ────────────────────────────────────────────────────────────────

  constructor() {
    super();
    this.consumeContext(JSON_LD_MAPPING_CONTEXT, (ctx) => {
      if (!ctx) return;
      this.#ctx = ctx;
      this.observe(ctx.enabled,       (v) => { this._enabled      = v ?? false; });
      this.observe(ctx.schemaType,    (v) => { this._schemaType   = v ?? ""; });
      this.observe(ctx.mappings,      (v) => { this._mappings     = v ?? []; });
      this.observe(ctx.propertyTypes, (v) => { this._propertyTypes = v ?? []; });
    });
  }

  // ── Helpers ──────────────────────────────────────────────────────────────

  /**
   * Sort mappings so nested keys (author.name) appear immediately after their
   * parent key (author), then alphabetically within each group.
   */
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

  /** Nesting depth = number of dots in the term path. */
  #depthOf(term: string): number {
    return term.split(".").length - 1;
  }

  /** Schema properties for the selected top-level type, required first. */
  get #schemaProperties(): SchemaProperty[] {
    if (!this._schemaType) return [];
    const props = SCHEMA_TYPE_PROPERTIES[this._schemaType] ?? [];
    return [...props].sort((a, b) => {
      if (a.required === b.required) return a.label.localeCompare(b.label);
      return a.required ? -1 : 1;
    });
  }

  /**
   * Leaf terms for the selected type (used in each row's datalist).
   * Container properties (those with a subType) are excluded — only their
   * dot-path children (e.g. author.name) are mappable to a single property value.
   */
  get #typeTerms(): string[] {
    const topProps = SCHEMA_TYPE_PROPERTIES[this._schemaType] ?? [];
    const terms: string[] = [];
    for (const p of topProps) {
      if (p.subType) {
        // Expand to dot-path children only, skip the container itself.
        const subProps = SCHEMA_SUB_TYPES[p.subType] ?? [];
        for (const sp of subProps) {
          if (!sp.subType) terms.push(`${p.term}.${sp.term}`);
        }
      } else {
        terms.push(p.term);
      }
    }
    return terms;
  }

  #isMappedToTerm(term: string): boolean {
    return this._mappings.some((m) => m.jsonLdTerm === term);
  }

  /**
   * Returns true if `term` is a container property (has a subType) for the
   * currently selected schema type. Container rows should not have a property
   * dropdown — only their dot-path children are mappable.
   */
  #isContainerTerm(term: string): boolean {
    const topProps = SCHEMA_TYPE_PROPERTIES[this._schemaType] ?? [];
    // Check top-level containers (e.g. "author")
    const topProp = topProps.find((p) => p.term === term);
    if (topProp?.subType) return true;
    // Check one level deep (e.g. "author.image" where image has subType ImageObject)
    const parts = term.split(".");
    if (parts.length === 2) {
      const parent = topProps.find((p) => p.term === parts[0]);
      if (parent?.subType) {
        const subProps = SCHEMA_SUB_TYPES[parent.subType] ?? [];
        const child = subProps.find((sp) => sp.term === parts[1]);
        if (child?.subType) return true;
      }
    }
    return false;
  }

  // ── Event handlers ───────────────────────────────────────────────────────

  #onEnabledChange(e: Event) {
    this.#ctx?.setEnabled((e.target as HTMLInputElement).checked);
  }

  #onTypeChange(e: CustomEvent<{ value: string }>) {
    this.#ctx?.setSchemaType(e.detail.value);
    this._expandedSubTypes = new Set();
  }

  #onMappingChange(e: CustomEvent<{ mapping: JsonLdPropertyMapping }>) {
    this.#ctx?.upsertMapping(e.detail.mapping);
  }

  #onMappingRemove(e: CustomEvent<{ id: string }>) {
    this.#ctx?.removeMapping(e.detail.id);
  }

  #onAddRow() {
    this.#ctx?.addMapping();
  }

  /** Add a row pre-filled with a JSON-LD term from the schema properties panel. */
  #onAddTerm(term: string) {
    this.#ctx?.addMapping({ jsonLdTerm: term });
  }

  #onClearAll() {
    if (!confirm("Clear all JSON-LD mappings for this content item?")) return;
    this.#ctx?.clearMappings();
  }

  #toggleSubType(term: string) {
    const next = new Set(this._expandedSubTypes);
    if (next.has(term)) next.delete(term);
    else next.add(term);
    this._expandedSubTypes = next;
  }

  // ── Render ───────────────────────────────────────────────────────────────

  override render() {
    return html`
      <umb-body-layout>
        <div class="layout">
          ${this.#renderEnabledBox()}
          ${when(this._enabled, () => html`
            ${this.#renderTypeBox()}
            ${when(!!this._schemaType, () => this.#renderSchemaPropertiesBox())}
            ${this.#renderMappingsBox()}
          `)}
        </div>
      </umb-body-layout>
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

  #renderSchemaPropertiesBox() {
    return html`
      <uui-box headline="${this._schemaType} Properties">
        <p class="description">
          Properties for <strong>${this._schemaType}</strong>.
          <span class="required-star">*</span> = required or strongly recommended by Google.
          Click <uui-icon name="icon-add"></uui-icon> to add a mapping row pre-filled
          with that key. Click <uui-icon name="icon-navigation-down"></uui-icon> to expand nested properties.
        </p>
        <div class="schema-props-grid">
          ${repeat(
            this.#schemaProperties,
            (p) => p.term,
            (p) => this.#renderSchemaPropRow(p, 0, ""),
          )}
        </div>
      </uui-box>
    `;
  }

  #renderSchemaPropRow(p: SchemaProperty, depth: number, parentTerm: string): TemplateResult {
    const fullTerm = parentTerm ? `${parentTerm}.${p.term}` : p.term;
    const alreadyMapped = this.#isMappedToTerm(fullTerm);
    const subProps = p.subType ? (SCHEMA_SUB_TYPES[p.subType] ?? []) : [];
    const isExpanded = this._expandedSubTypes.has(fullTerm);
    const indentPx = depth * 20;

    return html`
      <div
        class="schema-prop-row ${p.required ? "is-required" : ""} ${alreadyMapped ? "is-mapped" : ""}"
        style="padding-left: calc(var(--uui-size-space-4) + ${indentPx}px)"
      >
        <div class="schema-prop-info">
          ${depth > 0 ? html`<span class="depth-indicator" aria-hidden="true">↳</span>` : ""}
          <span class="schema-prop-term">
            ${p.required
              ? html`<span class="required-star" title="Required / strongly recommended by Google">*</span>`
              : ""}
            ${fullTerm}
          </span>
          <span class="schema-prop-label">${p.label}</span>
          <span class="schema-prop-desc">${p.description}</span>
          ${p.subType
            ? html`<span class="sub-type-badge">${p.subType}</span>`
            : ""}
        </div>
        <div class="schema-prop-actions">
          ${p.subType
            ? ""
            : alreadyMapped
              ? html`<span class="mapped-badge"><uui-icon name="icon-check"></uui-icon> Mapped</span>`
              : html`<uui-button
                  look="secondary"
                  compact
                  label="Add mapping for ${fullTerm}"
                  @click=${() => this.#onAddTerm(fullTerm)}
                ><uui-icon name="icon-add"></uui-icon></uui-button>`}
          ${subProps.length > 0
            ? html`<uui-button
                look="secondary"
                compact
                label="${isExpanded ? "Collapse" : "Expand"} ${p.subType} properties"
                @click=${() => this.#toggleSubType(fullTerm)}
              >
                <uui-icon name="${isExpanded ? "icon-navigation-up" : "icon-navigation-down"}"></uui-icon>
              </uui-button>`
            : ""}
        </div>
      </div>

      ${when(
        isExpanded && subProps.length > 0,
        () => html`${repeat(
          subProps,
          (sp) => `${fullTerm}.${sp.term}`,
          (sp) => this.#renderSchemaPropRow(sp, depth + 1, fullTerm),
        )}`,
      )}
    `;
  }

  #renderMappingsBox() {
    const sorted = this.#sortedMappings;
    const typeTerms = this.#typeTerms;

    return html`
      <uui-box headline="Property Mappings">
        <p class="description">
          Map each Umbraco property to a schema.org key (e.g.
          <code>name</code>, <code>author.name</code>). Use dot notation for
          nested properties. One property can be mapped to multiple keys.
          Choose <em>Custom…</em> in the property dropdown to type a free-form value.
        </p>

        ${when(
          sorted.length === 0,
          () => html`<p class="empty-state">No mappings yet. Click <strong>Add mapping</strong> below to get started.</p>`,
          () => html`
            <uui-table class="mapping-table">
              <uui-table-head>
                <uui-table-head-cell>JSON-LD Key</uui-table-head-cell>
                <uui-table-head-cell>Property</uui-table-head-cell>
                <uui-table-head-cell></uui-table-head-cell>
              </uui-table-head>

              ${repeat(
                sorted,
                (m) => m.id,
                (m) => html`
                  <json-ld-mapping-row
                    .mapping=${m}
                    .availablePropertyTypes=${this._propertyTypes}
                    .schemaTerms=${typeTerms}
                    .depth=${this.#depthOf(m.jsonLdTerm)}
                    .isContainer=${this.#isContainerTerm(m.jsonLdTerm)}
                    @mapping-change=${this.#onMappingChange}
                    @mapping-remove=${this.#onMappingRemove}
                  ></json-ld-mapping-row>
                `,
              )}
            </uui-table>
          `,
        )}

        <div class="row-actions">
          <uui-button look="primary" color="positive" label="Add mapping" @click=${this.#onAddRow}>
            <uui-icon name="icon-add"></uui-icon>
            Add mapping
          </uui-button>

          ${when(
            sorted.length > 0,
            () => html`
              <uui-button look="secondary" color="danger" label="Clear all mappings" @click=${this.#onClearAll}>
                <uui-icon name="icon-trash"></uui-icon>
                Clear all
              </uui-button>
            `,
          )}
        </div>
      </uui-box>
    `;
  }

  // ── Styles ───────────────────────────────────────────────────────────────

  static override styles = [
    UUITextStyles,
    css`
      :host { display: block; }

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
        font-size: 0.85em;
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

      /* ── Schema properties panel ── */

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
        font-size: 0.85em;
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
        font-size: 0.8em;
        color: var(--uui-color-text-alt);
      }

      .sub-type-badge {
        font-size: 0.75em;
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
        font-size: 0.8em;
        color: var(--uui-color-positive);
        padding: 2px 8px;
        white-space: nowrap;
      }

      /* ── Mapping table ── */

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
