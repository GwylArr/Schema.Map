import {
  css,
  customElement,
  html,
  property,
  query,
  repeat,
  state,
  when,
} from "@umbraco-cms/backoffice/external/lit";
import { UUITextStyles } from "@umbraco-cms/backoffice/external/uui";
import { UmbLitElement } from "@umbraco-cms/backoffice/lit-element";
import type { UmbPropertyTypeModel } from "@umbraco-cms/backoffice/content-type";
import { CUSTOM_PROPERTY_VALUE, type JsonLdBlockPropertyOption } from "../types.js";

interface BlockGroup {
  gridLabel: string;
  blocks: { blockLabel: string; properties: JsonLdBlockPropertyOption[] }[];
}

/**
 * A single picker for "what supplies this value": the content type's own properties, properties
 * reachable inside its Block Grid/List blocks (grouped by grid property, then expandable per block
 * type), built-in page values, "Not mapped" and "Custom…" — kept visually apart from one another.
 *
 * Fires `change` (detail: `{ value: string }`); `""` clears the mapping, `CUSTOM_PROPERTY_VALUE`
 * asks the caller to switch this row into free-form custom mode.
 */
@customElement("property-picker")
export class PropertyPickerElement extends UmbLitElement {
  @property({ attribute: false })
  value = "";

  @property({ attribute: false })
  propertyTypes: UmbPropertyTypeModel[] = [];

  @property({ attribute: false })
  blockPropertyOptions: JsonLdBlockPropertyOption[] = [];

  @property({ attribute: false })
  builtIns: { alias: string; name: string }[] = [];

  @property()
  label = "Select a property…";

  @state()
  private _expandedBlockKey = "";

  @query("#picker-popover")
  private _popover?: HTMLElement & { hidePopover: () => void };

  get #blockGroups(): BlockGroup[] {
    const grids = new Map<string, Map<string, JsonLdBlockPropertyOption[]>>();
    for (const opt of this.blockPropertyOptions) {
      let blocks = grids.get(opt.gridLabel);
      if (!blocks) grids.set(opt.gridLabel, (blocks = new Map()));
      let properties = blocks.get(opt.blockLabel);
      if (!properties) blocks.set(opt.blockLabel, (properties = []));
      properties.push(opt);
    }
    return [...grids].map(([gridLabel, blocks]) => ({
      gridLabel,
      blocks: [...blocks].map(([blockLabel, properties]) => ({ blockLabel, properties })),
    }));
  }

  get #currentLabel(): string {
    if (!this.value) return this.label;
    const direct = this.propertyTypes.find((p) => p.alias === this.value);
    if (direct) return `${direct.name} (${direct.alias})`;
    const block = this.blockPropertyOptions.find((b) => b.alias === this.value);
    if (block) return `${block.blockLabel}: ${block.label}`;
    const builtIn = this.builtIns.find((b) => b.alias === this.value);
    if (builtIn) return builtIn.name;
    return this.value;
  }

  #select(value: string) {
    this._popover?.hidePopover();
    this.dispatchEvent(new CustomEvent("change", { detail: { value }, bubbles: true, composed: true }));
  }

  #toggleBlock(key: string) {
    this._expandedBlockKey = this._expandedBlockKey === key ? "" : key;
  }

  override render() {
    const blockGroups = this.#blockGroups;

    return html`
      <uui-button
        id="picker-trigger"
        popovertarget="picker-popover"
        look="outline"
        .label=${this.#currentLabel}
      >
        <span class="trigger-label">${this.#currentLabel}</span>
        <span class="trigger-caret" aria-hidden="true">▾</span>
      </uui-button>

      <uui-popover-container id="picker-popover" placement="bottom-start">
        <div class="picker-menu">
          <uui-menu-item
            label="Not mapped"
            .selectable=${true}
            .selected=${!this.value}
            @click-label=${() => this.#select("")}
          ></uui-menu-item>

          <hr class="divider" />

          ${when(
            this.propertyTypes.length > 0,
            () => html`
              <div class="group-label">Content properties</div>
              ${repeat(
                this.propertyTypes,
                (p) => p.alias,
                (p) => html`
                  <uui-menu-item
                    label="${p.name} (${p.alias})"
                    .selectable=${true}
                    .selected=${p.alias === this.value}
                    @click-label=${() => this.#select(p.alias)}
                  ></uui-menu-item>
                `,
              )}
            `,
          )}

          ${repeat(
            blockGroups,
            (g) => g.gridLabel,
            (g) => html`
              <div class="group-label">${g.gridLabel} (BLOCK GRID - FIRST OCCURRENCE)</div>
              ${repeat(
                g.blocks,
                (b) => b.blockLabel,
                (b) => {
                  const key = `${g.gridLabel}::${b.blockLabel}`;
                  return html`
                    <uui-menu-item
                      label=${b.blockLabel}
                      has-children
                      .showChildren=${this._expandedBlockKey === key}
                      @click-label=${() => this.#toggleBlock(key)}
                    >
                      ${repeat(
                        b.properties,
                        (p) => p.alias,
                        (p) => html`
                          <uui-menu-item
                            label=${p.label}
                            .selectable=${true}
                            .selected=${p.alias === this.value}
                            @click-label=${() => this.#select(p.alias)}
                          ></uui-menu-item>
                        `,
                      )}
                    </uui-menu-item>
                  `;
                },
              )}
            `,
          )}

          ${when(
            this.builtIns.length > 0,
            () => html`
              <div class="group-label">Page values</div>
              ${repeat(
                this.builtIns,
                (b) => b.alias,
                (b) => html`
                  <uui-menu-item
                    label=${b.name}
                    .selectable=${true}
                    .selected=${b.alias === this.value}
                    @click-label=${() => this.#select(b.alias)}
                  ></uui-menu-item>
                `,
              )}
            `,
          )}

          <hr class="divider" />

          <uui-menu-item
            label="Custom…"
            .selectable=${true}
            @click-label=${() => this.#select(CUSTOM_PROPERTY_VALUE)}
          ></uui-menu-item>
        </div>
      </uui-popover-container>
    `;
  }

  static override styles = [
    UUITextStyles,
    css`
      :host {
        display: block;
      }

      #picker-trigger {
        width: 100%;
      }

      .trigger-label {
        flex: 1;
        text-align: left;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .trigger-caret {
        color: var(--uui-color-text-alt);
        flex-shrink: 0;
      }

      .picker-menu {
        min-width: 280px;
        max-width: 420px;
        max-height: 60vh;
        overflow-y: auto;
        padding: var(--uui-size-space-2);
        background: var(--uui-color-surface);
        border: 1px solid var(--uui-color-border);
        border-radius: var(--uui-border-radius);
        box-shadow: var(--uui-shadow-depth-3);
      }

      .group-label {
        font-size: 0.75em;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.04em;
        color: var(--uui-color-text-alt);
        padding: var(--uui-size-space-3) var(--uui-size-space-3) var(--uui-size-space-1);
      }

      .divider {
        border: none;
        border-top: 1px solid var(--uui-color-divider);
        margin: var(--uui-size-space-2) 0;
      }
    `,
  ];
}

export default PropertyPickerElement;

declare global {
  interface HTMLElementTagNameMap {
    "property-picker": PropertyPickerElement;
  }
}
