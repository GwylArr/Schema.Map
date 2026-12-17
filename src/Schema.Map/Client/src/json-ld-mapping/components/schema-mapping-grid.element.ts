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
  CUSTOM_PROPERTY_VALUE,
  NO_VALUE_ALIAS,
  type JsonLdBlockPropertyOption,
  type JsonLdPropertyMapping,
  type SchemaProperty,
} from "../types.js";
import "./property-picker.element.js";

/** uui-select renders its own hidden placeholder option with value "", so a real option can't use "" without the select showing blank; still needed for the "link to another page" uui-select below. */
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
  @property({ attribute: false }) blockPropertyOptions: JsonLdBlockPropertyOption[] = [];
  /** Off for a page following the default: the cleanup emits changes, and merely viewing would save an override. */
  @property({ attribute: false }) cleanupOrphans = true;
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
    if (this.cleanupOrphans && (changed.has("mappings") || changed.has("schemaType"))) this.#cleanupOrphanedImageSubMappings();
  }

  /**
   * ImageObject's url/width/height/caption rows aren't shown any more (the container itself is the only
   * mappable thing now) — clear any mapping still saved on them so they can't silently out-rank the
   * container's own value, with no row left to see or clear them from.
   */
  #cleanupOrphanedImageSubMappings() {
    for (const container of this.#imageContainerTerms(SCHEMA_TYPE_PROPERTIES[this.schemaType] ?? [], "")) {
      for (const sp of SCHEMA_SUB_TYPES.ImageObject ?? []) {
        const subTerm = `${container}.${sp.term}`;
        if (this.mappings.some((m) => m.jsonLdTerm === subTerm && m.propertyAlias && m.propertyAlias !== NO_VALUE_ALIAS)) this.#emit(subTerm, "");
      }
    }
  }

  #imageContainerTerms(props: SchemaProperty[], prefix: string): string[] {
    const terms: string[] = [];
    for (const p of props) {
      const term = prefix ? `${prefix}.${p.term}` : p.term;
      if (p.subType === "ImageObject") terms.push(term);
      else if (p.subType) terms.push(...this.#imageContainerTerms(SCHEMA_SUB_TYPES[p.subType] ?? [], term));
    }
    return terms;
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

  #onPropertyPickerChange(term: string, e: CustomEvent<{ value: string }>) {
    const val = e.detail.value;
    if (val === CUSTOM_PROPERTY_VALUE) {
      this._customTerms = new Set(this._customTerms).add(term);
      return;
    }
    const next = new Set(this._customTerms);
    next.delete(term);
    this._customTerms = next;
    if (!val) this._dismissedTerms = new Set(this._dismissedTerms).add(term);
    this.#emit(term, val);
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
    // A saved link to a page that's no longer listed (unpublished, schema off) stays visible until cleared.
    const staleRef = !!savedRef && !candidates.some((c) => refValue(c) === savedRef);

    // Nothing to choose between — a one-option dropdown would only confuse, so just state the fact.
    if (!(p.subType! in REFERENCEABLE) || (candidates.length === 0 && !staleRef)) {
      return html`<span class="container-label">Mapped via sub-properties</span>`;
    }

    const options = [
      { name: "Define here (sub-properties below)", value: NONE_VALUE, selected: !savedRef },
      ...candidates.map((c) => ({
        name: `Link to: ${c.name} (${c.schemaType})`,
        value: refValue(c),
        selected: refValue(c) === savedRef,
      })),
      ...(staleRef ? [{ name: "Link to: (page not found)", value: savedRef, selected: true }] : []),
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
    // ImageObject is mapped as a single property (its url/width/height auto-fill from the picked media item), not via sub-property rows.
    const subProps = p.subType && p.subType !== "ImageObject" ? (SCHEMA_SUB_TYPES[p.subType] ?? []) : [];
    const rawSaved = this.mappings.find((m) => m.jsonLdTerm === term)?.propertyAlias ?? "";
    // A cleared term shows as unmapped, with no suggestion nudging it back.
    const cleared = rawSaved === NO_VALUE_ALIAS;
    const saved = cleared ? "" : rawSaved;
    const suggestion = !saved && !cleared && !this._dismissedTerms.has(term) ? this.suggestions[term] : undefined;
    const alias = saved || suggestion?.propertyAlias || "";
    const savedRef = saved.startsWith(REF_PREFIX) ? saved : "";
    const known = this.propertyTypes.some((pt) => pt.alias === alias)
      || this.blockPropertyOptions.some((b) => b.alias === alias)
      || isBuiltInAlias(alias);
    const custom = this._customTerms.has(term) || (!!alias && !known);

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
          ${p.subType && p.subType !== "ImageObject"
            ? this.#renderContainerActions(p, term, savedRef)
            : html`
                ${when(
                  term !== "inLanguage",
                  () => html`
                    <property-picker
                      class="prop-select"
                      label="Property for ${term}"
                      .value=${custom ? "" : alias}
                      .propertyTypes=${this.propertyTypes}
                      .blockPropertyOptions=${this.blockPropertyOptions}
                      .builtIns=${builtInsFor(term)}
                      @change=${(e: CustomEvent<{ value: string }>) => this.#onPropertyPickerChange(term, e)}
                    ></property-picker>
                  `,
                )}
                ${when(
                  p.subType === "ImageObject",
                  () => html`<span class="suggested-badge">Its url, width and height are filled in automatically</span>`,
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
