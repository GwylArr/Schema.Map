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
import { UmbLitElement } from "@umbraco-cms/backoffice/lit-element";
import type { UmbPropertyTypeModel } from "@umbraco-cms/backoffice/content-type";
import { suggestMappings } from "../services/mapping-suggestions.js";
import type { JsonLdPropertyMapping } from "../types.js";
import "./schema-mapping-grid.element.js";
import type { TermSuggestion } from "./schema-mapping-grid.element.js";

export enum AutoMappingMode {
  Disabled = "disabled",
  Suggested = "suggested",
}

/** Auto-mapping settings: how suggestions apply, always-excluded aliases, and a suggestion preview. */
@customElement("auto-mapping-tab")
export class AutoMappingTabElement extends UmbLitElement {
  @property({ attribute: false })
  contentTypeAlias = "";

  @property({ attribute: false })
  schemaType = "";

  @property({ attribute: false })
  contentTypeProperties: UmbPropertyTypeModel[] = [];

  @property({ attribute: false })
  mappings: JsonLdPropertyMapping[] = [];

  /** Owned by the parent so they survive tab switches and are saved with the doctype defaults. */
  @property({ attribute: false })
  mode: AutoMappingMode = AutoMappingMode.Disabled;

  @property({ attribute: false })
  suppressions: string[] = [];

  /** Suggestions the editor turned down (`{schemaType}|{term}`); owned by the parent so they survive tab switches. */
  @property({ attribute: false })
  dismissed: string[] = [];

  @state() private _suppressionDraft = "";

  #dismissKey(term: string) {
    return `${this.schemaType}|${term}`;
  }

  /** Choosing "Not mapped" means "don't map this", so its suggestion must not come back, whether it was a saved mapping or only suggested. */
  #onGridChange(e: CustomEvent<{ term: string; alias: string }>) {
    const { term, alias } = e.detail;
    if (alias) return;
    this.dispatchEvent(new CustomEvent("suggestion-dismiss", { detail: { key: this.#dismissKey(term) } }));
  }

  #onModeChange(e: Event) {
    this.dispatchEvent(new CustomEvent("mode-change", { detail: (e.target as HTMLInputElement).value }));
  }

  #setSuppressions(next: string[]) {
    this.dispatchEvent(new CustomEvent("suppressions-change", { detail: next }));
  }

  #addSuppression() {
    const alias = this._suppressionDraft.trim();
    if (!alias || this.suppressions.includes(alias)) return;
    this.#setSuppressions([...this.suppressions, alias]);
    this._suppressionDraft = "";
  }

  #removeSuppression(alias: string) {
    this.#setSuppressions(this.suppressions.filter((a) => a !== alias));
  }

  /** Suggestions for schema terms that don't have a saved mapping yet. */
  get #pending(): Record<string, TermSuggestion> {
    const mapped = new Set(this.mappings.filter((m) => m.propertyAlias).map((m) => m.jsonLdTerm));
    const result: Record<string, TermSuggestion> = {};
    const suggestions = suggestMappings(
      this.schemaType,
      this.contentTypeProperties.map((p) => ({ alias: p.alias, name: p.name })),
      this.suppressions,
    );
    for (const s of suggestions) {
      if (!mapped.has(s.jsonLdTerm) && !this.dismissed.includes(this.#dismissKey(s.jsonLdTerm))) {
        result[s.jsonLdTerm] = { propertyAlias: s.propertyAlias, confidence: s.confidence };
      }
    }
    return result;
  }

  #applyAll() {
    for (const [term, s] of Object.entries(this.#pending)) {
      this.dispatchEvent(
        new CustomEvent("term-alias-change", {
          detail: { term, alias: s.propertyAlias },
          bubbles: true,
          composed: true,
        }),
      );
    }
  }

  override render() {
    return html`
      <uui-box headline="Auto-Mapping Mode">
        <p class="description">
          Choose how auto-mapping suggestions should be applied to documents of this content type.
        </p>
        <div class="modes">
          ${this.#renderMode(AutoMappingMode.Disabled, "Disabled", "No auto-mapping; only use explicit mappings")}
          ${this.#renderMode(
            AutoMappingMode.Suggested,
            "Suggested",
            "Pre-fill the mapping fields with the properties we think match each schema property, for you to review and apply",
          )}
        </div>
      </uui-box>

      ${when(this.mode === AutoMappingMode.Suggested, () => this.#renderSuggested())}
    `;
  }

  #renderSuggested() {
    if (!this.schemaType) {
      return html`<uui-box><p class="description">Choose a schema type on the Basic tab to see suggestions.</p></uui-box>`;
    }
    const pending = this.#pending;
    const count = Object.keys(pending).length;

    return html`
      <uui-box headline="Suppressions">
        <p class="description">Property aliases that should never be suggested.</p>
        ${when(
          this.suppressions.length > 0,
          () => html`
            <ul class="suppressions">
              ${repeat(
                this.suppressions,
                (a) => a,
                (a) => html`
                  <li>
                    <code>${a}</code>
                    <uui-button compact look="secondary" color="danger" label="Remove ${a}" @click=${() => this.#removeSuppression(a)}>
                      <uui-icon name="icon-trash"></uui-icon>
                    </uui-button>
                  </li>
                `,
              )}
            </ul>
          `,
        )}
        <div class="add-row">
          <uui-input
            .value=${this._suppressionDraft}
            placeholder="Property alias…"
            label="Property alias to suppress"
            @input=${(e: Event) => (this._suppressionDraft = (e.target as HTMLInputElement).value)}
            @keydown=${(e: KeyboardEvent) => e.key === "Enter" && this.#addSuppression()}
          ></uui-input>
          <uui-button look="secondary" label="Add suppression" @click=${this.#addSuppression}>Add</uui-button>
        </div>
      </uui-box>

      <uui-box headline="${this.schemaType} Properties">
        <p class="description">
          Suggested properties are pre-filled below. Change any of them, then apply to save.
        </p>
        <schema-mapping-grid
          .schemaType=${this.schemaType}
          .mappings=${this.mappings}
          .propertyTypes=${this.contentTypeProperties}
          .suggestions=${pending}
          @term-alias-change=${this.#onGridChange}
        ></schema-mapping-grid>
        <div class="apply-row">
          <uui-button
            look="primary"
            color="positive"
            label="Apply suggestions"
            ?disabled=${count === 0}
            @click=${this.#applyAll}
          >
            Apply ${count} suggestion${count === 1 ? "" : "s"}
          </uui-button>
        </div>
      </uui-box>
    `;
  }

  #renderMode(mode: AutoMappingMode, label: string, desc: string) {
    return html`
      <label class="mode">
        <input
          type="radio"
          name="auto-mapping-mode"
          .value=${mode}
          .checked=${this.mode === mode}
          @change=${this.#onModeChange}
        />
        <span class="mode-text">
          <strong>${label}</strong>
          <span class="description-text">${desc}</span>
        </span>
      </label>
    `;
  }

  static override styles = [
    UUITextStyles,
    css`
      :host { display: flex; flex-direction: column; gap: var(--uui-size-layout-1); }
      .description, .description-text { color: var(--uui-color-text-alt); }
      .description { margin: 0 0 var(--uui-size-space-3); }
      .modes { display: flex; flex-direction: column; gap: var(--uui-size-space-3); }
      .mode { display: flex; align-items: flex-start; gap: var(--uui-size-space-3); cursor: pointer; }
      .mode-text { display: flex; flex-direction: column; }
      .description-text { font-size: 0.875em; }
      code { font-family: var(--uui-font-monospace, monospace); background: var(--uui-color-surface-alt); padding: 0 4px; border-radius: 3px; }
      ul { list-style: none; margin: 0 0 var(--uui-size-space-3); padding: 0; }
      .suppressions li { display: flex; align-items: center; justify-content: space-between; padding: var(--uui-size-space-2) 0; border-bottom: 1px solid var(--uui-color-border); }
      .add-row { display: flex; gap: var(--uui-size-space-2); }
      .add-row uui-input { flex: 1; }
      .apply-row { margin-top: var(--uui-size-space-4); }
    `,
  ];
}

export default AutoMappingTabElement;

declare global {
  interface HTMLElementTagNameMap {
    "auto-mapping-tab": AutoMappingTabElement;
  }
}
