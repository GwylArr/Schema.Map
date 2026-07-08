import {
  css,
  customElement,
  html,
  property,
} from "@umbraco-cms/backoffice/external/lit";
import { UmbLitElement } from "@umbraco-cms/backoffice/lit-element";
import { SCHEMA_TYPES } from "../types.js";

/**
 * A simple `<select>` that lists common schema.org `@type` values.
 * Fires a `change` event whose `detail.value` holds the selected type string.
 */
@customElement("json-ld-type-picker")
export class JsonLdTypePickerElement extends UmbLitElement {
  @property({ type: String })
  value = "";

  #onChange(e: Event) {
    const select = e.target as HTMLSelectElement;
    this.dispatchEvent(
      new CustomEvent("change", {
        detail: { value: select.value },
        bubbles: true,
        composed: true,
      }),
    );
  }

  override render() {
    return html`
      <uui-select
        .value=${this.value}
        .options=${SCHEMA_TYPES.map((t) => ({
          name: t.label,
          value: t.value,
          selected: t.value === this.value,
        }))}
        @change=${this.#onChange}
        placeholder="Select a schema.org type…"
      ></uui-select>
    `;
  }

  static override styles = [
    css`
      :host {
        display: block;
      }
      uui-select {
        width: 100%;
      }
    `,
  ];
}

export default JsonLdTypePickerElement;

declare global {
  interface HTMLElementTagNameMap {
    "json-ld-type-picker": JsonLdTypePickerElement;
  }
}