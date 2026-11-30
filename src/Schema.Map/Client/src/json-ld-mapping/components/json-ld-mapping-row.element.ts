import {
  css,
  customElement,
  html,
  property,
  state,
  when,
} from "@umbraco-cms/backoffice/external/lit";
import { UmbLitElement } from "@umbraco-cms/backoffice/lit-element";
import type { UmbPropertyTypeModel } from "@umbraco-cms/backoffice/content-type";
import { builtInsFor, SCHEMA_TERMS, isBuiltInAlias, type JsonLdPropertyMapping } from "../types.js";

const CUSTOM_VALUE = "__custom__";

/**
 * A single editable row in the mapping table.
 *
 * Fires:
 *  - `mapping-change`  when any field changes,  detail: { mapping }
 *  - `mapping-remove`  when the row is deleted,  detail: { id }
 */
@customElement("json-ld-mapping-row")
export class JsonLdMappingRowElement extends UmbLitElement {
  @property({ attribute: false })
  mapping!: JsonLdPropertyMapping;

  /** All content-type properties available (no deduplication — same alias can appear in many rows). */
  @property({ attribute: false })
  availablePropertyTypes: UmbPropertyTypeModel[] = [];

  /** Type-specific schema.org term suggestions. Falls back to SCHEMA_TERMS when empty. */
  @property({ attribute: false })
  schemaTerms: string[] = [];

  /**
   * Visual nesting depth derived from the dot-count in `jsonLdTerm`.
   * 0 = top-level, 1 = one level nested (e.g. author.name), etc.
   * Passed in by the parent so the indent is consistent across the table.
   */
  @property({ type: Number })
  depth = 0;

  /**
   * When true this term is a container (e.g. "author") whose children are the
   * actual mappable leaves. No property dropdown is shown — just a label
   * explaining that the sub-properties below carry the values.
   */
  @property({ type: Boolean })
  isContainer = false;

  @state()
  private _customMode = false;

  /** Draft alias while the user is typing — only committed on blur/Enter. */
  @state()
  private _customDraft = "";

  // ── Lifecycle ────────────────────────────────────────────────────────────

  override firstUpdated() {
    const alias = this.mapping?.propertyAlias;
    if (alias && this.availablePropertyTypes.length > 0) {
      const found = this.availablePropertyTypes.find((p) => p.alias === alias) || isBuiltInAlias(alias);
      if (!found) {
        this._customMode = true;
        this._customDraft = alias;
      }
    }
  }

  // ── Computed ─────────────────────────────────────────────────────────────

  get #terms(): string[] {
    return this.schemaTerms.length > 0 ? this.schemaTerms : SCHEMA_TERMS;
  }

  // ── Event handlers ───────────────────────────────────────────────────────

  #onPropertySelectChange(e: Event) {
    const val = (e.target as HTMLSelectElement).value;

    if (val === CUSTOM_VALUE) {
      this._customMode = true;
      this._customDraft = "";
      return;
    }

    this._customMode = false;
    if (!val) return;
    this.#emitChange({ ...this.mapping, propertyAlias: val });
  }

  #onCustomAliasInput(e: Event) {
    this._customDraft = (e.target as HTMLInputElement).value;
  }

  #onCustomAliasCommit(e: Event) {
    const val = (e.target as HTMLInputElement).value.trim();
    if (!val) return;
    this.#emitChange({ ...this.mapping, propertyAlias: val });
  }

  #onTermChange(e: Event) {
    this.#emitChange({ ...this.mapping, jsonLdTerm: (e.target as HTMLInputElement).value });
  }

  #onRemove() {
    this.dispatchEvent(
      new CustomEvent("mapping-remove", {
        detail: { id: this.mapping.id },
        bubbles: true,
        composed: true,
      }),
    );
  }

  #emitChange(updated: JsonLdPropertyMapping) {
    this.dispatchEvent(
      new CustomEvent("mapping-change", {
        detail: { mapping: updated },
        bubbles: true,
        composed: true,
      }),
    );
  }

  // ── Render ───────────────────────────────────────────────────────────────

  override render() {
    const alias = this.mapping.propertyAlias;
    const indentPx = this.depth * 20;

    const propertyOptions = [
      { name: "Select a property…", value: "", selected: !alias && !this._customMode },
      ...this.availablePropertyTypes.map((p) => ({
        name: `${p.name} (${p.alias})`,
        value: p.alias,
        selected: p.alias === alias && !this._customMode,
      })),
      ...builtInsFor(this.mapping.jsonLdTerm).map((b) => ({
        name: b.name,
        value: b.alias,
        selected: b.alias === alias && !this._customMode,
      })),
      { name: "Custom…", value: CUSTOM_VALUE, selected: this._customMode },
    ];

    return html`
      <uui-table-row>

        <!-- ── JSON-LD Key column (indented by depth) ── -->
        <uui-table-cell>
          <div class="term-cell" style="padding-left: ${indentPx}px">
            ${this.depth > 0
              ? html`<span class="depth-indicator" aria-hidden="true">↳</span>`
              : ""}
            <datalist id="terms-${this.mapping.id}">
              ${this.#terms.map((t) => html`<option value=${t}></option>`)}
            </datalist>
            <uui-input
              class="term-input"
              .value=${this.mapping.jsonLdTerm}
              list="terms-${this.mapping.id}"
              placeholder="e.g. name"
              @change=${this.#onTermChange}
              @input=${this.#onTermChange}
            ></uui-input>
          </div>
        </uui-table-cell>

        <!-- ── Property column ── -->
        <uui-table-cell>
          ${this.isContainer
            ? html`<span class="container-label">Mapped via sub-properties below</span>`
            : html`
              <div class="property-cell">
                <uui-select
                  class="property-select"
                  .options=${propertyOptions}
                  @change=${this.#onPropertySelectChange}
                ></uui-select>

                ${when(
                  this._customMode,
                  () => html`
                    <uui-input
                      class="custom-alias-input"
                      .value=${this._customDraft}
                      placeholder="Custom value…"
                      @input=${this.#onCustomAliasInput}
                      @change=${this.#onCustomAliasCommit}
                    ></uui-input>
                  `,
                )}
              </div>
            `}
        </uui-table-cell>

        <!-- ── Remove ── -->
        <uui-table-cell class="action-cell">
          <uui-button
            look="secondary"
            color="danger"
            compact
            label="Remove mapping"
            @click=${this.#onRemove}
          >
            <uui-icon name="icon-trash"></uui-icon>
          </uui-button>
        </uui-table-cell>

      </uui-table-row>
    `;
  }

  static override styles = [
    css`
      :host {
        display: contents;
      }

      .term-cell {
        display: flex;
        align-items: center;
        gap: var(--uui-size-space-2);
      }

      .depth-indicator {
        color: var(--uui-color-text-alt);
        font-size: 0.9em;
        flex-shrink: 0;
        user-select: none;
      }

      .term-input {
        flex: 1;
        font-family: var(--uui-font-monospace, monospace);
        font-size: 0.85em;
      }

      .property-cell {
        display: flex;
        flex-direction: column;
        gap: var(--uui-size-space-2);
        width: 100%;
      }

      .property-select,
      .custom-alias-input {
        width: 100%;
      }

      .container-label {
        font-size: 0.8em;
        color: var(--uui-color-text-alt);
        font-style: italic;
      }

      .action-cell {
        text-align: center;
      }
    `,
  ];
}

export default JsonLdMappingRowElement;

declare global {
  interface HTMLElementTagNameMap {
    "json-ld-mapping-row": JsonLdMappingRowElement;
  }
}
