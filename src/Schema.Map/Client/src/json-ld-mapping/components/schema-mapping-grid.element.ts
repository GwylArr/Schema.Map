import {
  css,
  customElement,
  html,
  property,
  repeat,
  state,
  type TemplateResult,
  when,
} from "@umbraco-cms/backoffice/external/lit";
import { UUITextStyles } from "@umbraco-cms/backoffice/external/uui";
import { UmbLitElement } from "@umbraco-cms/backoffice/lit-element";
import { umbHttpClient } from "@umbraco-cms/backoffice/http-client";
import type { UmbPropertyTypeModel } from "@umbraco-cms/backoffice/content-type";
import {
  builtInsFor,
  isBuiltInAlias,
  SCHEMA_TYPE_PROPERTIES,
  SCHEMA_SUB_TYPES,
  type JsonLdPropertyMapping,
  type SchemaProperty,
} from "../types.js";

const CUSTOM_VALUE = "__custom__";
/** uui-select renders its own hidden placeholder option with value "", so a real option can't use "" without the select showing blank. */
const NONE_VALUE = "__none__";

/** Mapping source prefix for "link to another page's schema". Keep in sync with SchemaMapService.cs. */
export const REF_PREFIX = "@ref:";

/** `@ref:{pageKey}:{schemaType}`: which schema on which page. */
const refValue = (c: { key: string; schemaType: string }) => `${REF_PREFIX}${c.key}:${c.schemaType}`;

/** Sub-types that can be satisfied by linking to another page's schema, and which schema types qualify. */
const REFERENCEABLE: Record<string, string> = {
  Organization: "Organization,LocalBusiness",
  Person: "Person",
};

interface ReferenceCandidate { key: string; name: string; schemaType: string; url?: string }
const candidateCache = new Map<string, Promise<ReferenceCandidate[]>>();

function loadCandidates(types: string): Promise<ReferenceCandidate[]> {
  let p = candidateCache.get(types);
  if (!p) {
    p = umbHttpClient
      .get({
        url: `/umbraco/Schema.Map/api/v1/references?types=${encodeURIComponent(types)}` as any,
        security: [{ type: "http", scheme: "bearer" }],
      })
      .then(({ data, response }) => (response.ok && Array.isArray(data) ? (data as ReferenceCandidate[]) : []))
      .catch(() => []);
    candidateCache.set(types, p);
    // Don't hold on to results for long: pages and their schemas change.
    setTimeout(() => candidateCache.delete(types), 30_000);
  }
  return p;
}

export interface TermSuggestion {
  propertyAlias: string;
  confidence: number;
}

/**
 * Lists every property of a schema type (nested ones indented) with a property select per row.
 * Fires `term-alias-change` (detail: { term, alias }); an empty alias clears the mapping. Rows with only a suggestion are pre-filled and flagged.
 */
@customElement("schema-mapping-grid")
export class SchemaMappingGridElement extends UmbLitElement {
  @property({ attribute: false }) schemaType = "";
  @property({ attribute: false }) mappings: JsonLdPropertyMapping[] = [];
  @property({ attribute: false }) propertyTypes: UmbPropertyTypeModel[] = [];
  @property({ attribute: false }) suggestions: Record<string, TermSuggestion> = {};

  /** Pages that can be linked to, by sub-type (e.g. Organization). */
  @state() private _candidates: Record<string, ReferenceCandidate[]> = {};

  override connectedCallback() {
    super.connectedCallback();
    for (const [subType, types] of Object.entries(REFERENCEABLE)) {
      loadCandidates(types).then((list) => {
        this._candidates = { ...this._candidates, [subType]: list };
      });
    }
  }

  /** Terms where the editor turned down the suggestion; hides it at once, before the parent has caught up. */
  @state() private _dismissedTerms = new Set<string>();

  override willUpdate(changed: Map<string, unknown>) {
    if (changed.has("schemaType") && this._dismissedTerms.size > 0) this._dismissedTerms = new Set();
  }

  /** Terms whose select is in "Custom…" mode. */
  @state() private _customTerms = new Set<string>();

  #emit(term: string, alias: string) {
    this.dispatchEvent(
      new CustomEvent("term-alias-change", {
        detail: { term, alias },
        bubbles: true,
        composed: true,
      }),
    );
  }

  #onSelectChange(term: string, e: Event) {
    const val = (e.target as HTMLSelectElement).value;
    if (val === CUSTOM_VALUE) {
      this._customTerms = new Set(this._customTerms).add(term);
      return;
    }
    const next = new Set(this._customTerms);
    next.delete(term);
    this._customTerms = next;
    if (val === NONE_VALUE) this._dismissedTerms = new Set(this._dismissedTerms).add(term);
    this.#emit(term, val === NONE_VALUE ? "" : val);
  }

  override render() {
    const topProps = SCHEMA_TYPE_PROPERTIES[this.schemaType] ?? [];
    return html`
      <div class="schema-props-grid">
        ${repeat(topProps, (p) => p.term, (p) => this.#renderRow(p, 0, ""))}
      </div>
    `;
  }

  /** A container is mapped via its sub-properties, or (Organization/Person) by linking to another page's schema. */
  #renderContainerActions(p: SchemaProperty, term: string, savedRef: string): TemplateResult {
    const candidates = this._candidates[p.subType ?? ""] ?? [];
    if (!(p.subType! in REFERENCEABLE)) {
      return html`<span class="container-label">Mapped via sub-properties</span>`;
    }
    const options = [
      { name: "Define here (sub-properties below)", value: NONE_VALUE, selected: !savedRef },
      ...candidates.map((c) => ({
        name: `Link to: ${c.name} (${c.schemaType})`,
        value: refValue(c),
        selected: refValue(c) === savedRef,
      })),
      // A saved link to a page that's no longer listed (unpublished, schema off) stays visible.
      ...(savedRef && !candidates.some((c) => refValue(c) === savedRef)
        ? [{ name: "Link to: (page not found)", value: savedRef, selected: true }]
        : []),
    ];
    return html`
      <uui-select
        class="prop-select"
        label="Source for ${term}"
        .options=${options}
        @change=${(e: Event) => {
          const val = (e.target as HTMLSelectElement).value;
          this.#emit(term, val === NONE_VALUE ? "" : val);
        }}
      ></uui-select>
      ${when(savedRef, () => html`<span class="suggested-badge">Output as an @id link; the page's schema is added to the graph</span>`)}
    `;
  }

  #renderRow(p: SchemaProperty, depth: number, parentTerm: string): TemplateResult {
    const term = parentTerm ? `${parentTerm}.${p.term}` : p.term;
    const subProps = p.subType ? (SCHEMA_SUB_TYPES[p.subType] ?? []) : [];
    const saved = this.mappings.find((m) => m.jsonLdTerm === term)?.propertyAlias ?? "";
    const suggestion = !saved && !this._dismissedTerms.has(term) ? this.suggestions[term] : undefined;
    const alias = saved || suggestion?.propertyAlias || "";
    const savedRef = saved.startsWith(REF_PREFIX) ? saved : "";
    const known = this.propertyTypes.some((pt) => pt.alias === alias) || isBuiltInAlias(alias);
    const custom = this._customTerms.has(term) || (!!alias && !known);

    const options = [
      { name: "Not mapped", value: NONE_VALUE, selected: !alias && !custom },
      ...this.propertyTypes.map((pt) => ({
        name: `${pt.name} (${pt.alias})`,
        value: pt.alias,
        selected: pt.alias === alias && !custom,
      })),
      ...builtInsFor(term).map((b) => ({
        name: b.name,
        value: b.alias,
        selected: b.alias === alias && !custom,
      })),
      { name: "Custom…", value: CUSTOM_VALUE, selected: custom },
    ];

    return html`
      <div
        class="schema-prop-row ${p.required ? "is-required" : ""}"
        style="padding-left: calc(var(--uui-size-space-4) + ${depth * 20}px)"
      >
        <div class="schema-prop-info">
          ${depth > 0 ? html`<span class="depth-indicator" aria-hidden="true">↳</span>` : ""}
          <span class="schema-prop-term">
            ${p.required ? html`<span class="required-star" title="Required / strongly recommended by Google">*</span>` : ""}
            ${term}
          </span>
          <span class="schema-prop-label">${p.label}</span>
          <span class="schema-prop-desc">${p.description}</span>
          ${p.subType ? html`<span class="sub-type-badge">${p.subType}</span>` : ""}
        </div>
        <div class="schema-prop-actions">
          ${p.subType
            ? this.#renderContainerActions(p, term, savedRef)
            : html`
                ${when(
                  term !== "inLanguage",
                  () => html`
                    <uui-select
                      class="prop-select"
                      label="Property for ${term}"
                      .options=${options}
                      @change=${(e: Event) => this.#onSelectChange(term, e)}
                    ></uui-select>
                  `,
                )}
                ${when(
                  !alias && /\.(width|height)$/.test(term) &&
                    this.mappings.some((m) => m.jsonLdTerm === term.replace(/\.(width|height)$/, ".url") && m.propertyAlias),
                  () => html`<span class="suggested-badge">Uses the image's size automatically</span>`,
                )}
                ${when(
                  term === "url" && !alias,
                  () => html`<span class="suggested-badge">Uses the page's URL automatically</span>`,
                )}
                ${when(
                  term === "inLanguage",
                  () => html`<span class="suggested-badge">Uses the page's culture automatically</span>`,
                )}
                ${when(
                  suggestion,
                  () => html`
                    <span class="suggested-badge">
                      <uui-icon name="icon-wand"></uui-icon>
                      Suggested · ${Math.round(suggestion!.confidence * 100)}% · not applied yet
                    </span>
                  `,
                )}
                ${when(
                  custom,
                  () => html`
                    <uui-input
                      class="prop-custom"
                      .value=${known ? "" : alias}
                      placeholder="Custom value…"
                      label="Custom value for ${term}"
                      @change=${(e: Event) => this.#emit(term, (e.target as HTMLInputElement).value.trim())}
                    ></uui-input>
                  `,
                )}
              `}
        </div>
      </div>

      ${repeat(savedRef ? [] : subProps, (sp) => `${term}.${sp.term}`, (sp) => this.#renderRow(sp, depth + 1, term))}
    `;
  }

  static override styles = [
    UUITextStyles,
    css`
      :host { display: block; }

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

      .schema-prop-info {
        flex: 1;
        display: flex;
        flex-wrap: wrap;
        align-items: baseline;
        gap: var(--uui-size-space-2) var(--uui-size-space-3);
      }

      .schema-prop-actions {
        display: flex;
        flex-direction: column;
        gap: var(--uui-size-space-2);
        width: 280px;
        flex-shrink: 0;
      }

      .prop-select,
      .prop-custom { width: 100%; }

      .depth-indicator { color: var(--uui-color-text-alt); font-size: 0.9em; flex-shrink: 0; }

      .schema-prop-term {
        font-family: var(--uui-font-monospace, monospace);
        font-size: 0.875em;
        white-space: nowrap;
      }

      .schema-prop-label { font-size: 0.875em; font-weight: 600; white-space: nowrap; }
      .schema-prop-desc { font-size: 0.875em; color: var(--uui-color-text-alt); }

      .container-label { font-size: 0.875em; color: var(--uui-color-text-alt); font-style: italic; }

      .suggested-badge { font-size: 0.875em; color: var(--uui-color-text-alt); }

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

      .required-star { color: var(--uui-color-danger); font-weight: 700; margin-right: 2px; }
    `,
  ];
}

declare global {
  interface HTMLElementTagNameMap {
    "schema-mapping-grid": SchemaMappingGridElement;
  }
}
