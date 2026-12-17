import { css, customElement, html, property, repeat, when } from "@umbraco-cms/backoffice/external/lit";
import { UUITextStyles } from "@umbraco-cms/backoffice/external/uui";
import { UmbLitElement } from "@umbraco-cms/backoffice/lit-element";
import type { JsonLdSchemaEntry } from "../types.js";

/**
 * Switches between the schemas on a page and adds or removes them.
 * Fires `entry-select` and `entry-remove` (detail: `{ id }`) and `entry-add`.
 */
@customElement("schema-entries-bar")
export class SchemaEntriesBarElement extends UmbLitElement {
  @property({ attribute: false }) entries: JsonLdSchemaEntry[] = [];
  @property({ attribute: false }) activeId = "";

  #fire(name: string, id?: string) {
    this.dispatchEvent(new CustomEvent(name, { detail: { id }, bubbles: true, composed: true }));
  }

  override render() {
    const active = this.entries.find((e) => e.id === this.activeId);
    return html`
      <div class="bar">
        <span class="label">Schemas</span>
        ${repeat(
          this.entries,
          (e) => e.id,
          (e) => html`
            <uui-button
              compact
              look=${e.id === this.activeId ? "primary" : "secondary"}
              label=${e.schemaType || "New schema"}
              @click=${() => this.#fire("entry-select", e.id)}
            >
              ${e.schemaType || "New schema"}
            </uui-button>
          `,
        )}
        <uui-button compact look="outline" label="Add schema" @click=${() => this.#fire("entry-add")}>
          <uui-icon name="icon-add"></uui-icon> Add schema
        </uui-button>
        ${when(
          active && (this.entries.length > 1 || active.schemaType),
          () => html`
            <uui-button
              compact
              look="secondary"
              color="danger"
              label="Remove ${active!.schemaType || "schema"}"
              @click=${() => this.#fire("entry-remove", active!.id)}
            >
              <uui-icon name="icon-trash"></uui-icon> Remove
            </uui-button>
          `,
        )}
      </div>
    `;
  }

  static override styles = [
    UUITextStyles,
    css`
      .bar { display: flex; flex-wrap: wrap; align-items: center; gap: var(--uui-size-space-2); }
      .label { font-weight: 700; margin-right: var(--uui-size-space-2); }
    `,
  ];
}

export default SchemaEntriesBarElement;

declare global {
  interface HTMLElementTagNameMap {
    "schema-entries-bar": SchemaEntriesBarElement;
  }
}
