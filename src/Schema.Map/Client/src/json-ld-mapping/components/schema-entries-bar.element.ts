import { css, customElement, html, property, repeat } from "@umbraco-cms/backoffice/external/lit";
import { UUITextStyles } from "@umbraco-cms/backoffice/external/uui";
import { UmbLitElement } from "@umbraco-cms/backoffice/lit-element";
import type { JsonLdSchemaEntry } from "../types.js";

/**
 * Tab strip for the schemas on a page: one tab per schema, plus an "Add schema" button.
 * With two or more schemas, a leading "All schemas" tab shows the combined output.
 * Fires `entry-select` (detail: `{ id }`), `all-select` and `entry-add`.
 */
@customElement("schema-entries-bar")
export class SchemaEntriesBarElement extends UmbLitElement {
  @property({ attribute: false }) entries: JsonLdSchemaEntry[] = [];
  @property({ attribute: false }) activeId = "";
  @property({ attribute: false }) allActive = false;
  #fire(name: string, id?: string) {
    this.dispatchEvent(new CustomEvent(name, { detail: { id }, bubbles: true, composed: true }));
  }

  override render() {
    const count = this.entries.filter((e) => e.schemaType).length;
    return html`
      <div class="bar">
        <uui-tab-group dropdown-content-direction="vertical">
          ${count > 1
            ? html`
                <uui-tab label="All schemas" ?active=${this.allActive} @click=${() => this.#fire("all-select")}>
                  <span class=${this.allActive ? "current" : ""}>All schemas</span>
                  <span class="count">(${count})</span>
                </uui-tab>
              `
            : ""}
          ${repeat(
            this.entries,
            (e) => e.id,
            (e) => html`
                <uui-tab
                  label=${e.schemaType || "New schema"}
                  ?active=${!this.allActive && e.id === this.activeId}
                  @click=${() => this.#fire("entry-select", e.id)}
                >
                  <span class=${!this.allActive && e.id === this.activeId ? "current" : ""}>${e.schemaType || "New schema"}</span>
                </uui-tab>
              `,
          )}
        </uui-tab-group>
        <uui-button compact look="outline" label="Add schema" @click=${() => this.#fire("entry-add")}>
          <uui-icon name="icon-add"></uui-icon> Add schema
        </uui-button>
      </div>
    `;
  }

  static override styles = [
    UUITextStyles,
    css`
      .bar {
        display: flex;
        align-items: center;
        gap: var(--uui-size-space-4);
        border-bottom: 1px solid var(--uui-color-border);
      }
      .count { margin-left: var(--uui-size-space-1); color: var(--uui-color-text-alt); }
      uui-tab-group { flex: 1; min-width: 0; }
      .current { font-weight: 700; }
    `,
  ];
}

export default SchemaEntriesBarElement;

declare global {
  interface HTMLElementTagNameMap {
    "schema-entries-bar": SchemaEntriesBarElement;
  }
}
