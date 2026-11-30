import { css, customElement, html, state, when } from "@umbraco-cms/backoffice/external/lit";
import { UmbLitElement } from "@umbraco-cms/backoffice/lit-element";
import {
  jsonLdDashboardSelection,
  type ContentTypeItem,
  type JsonLdDashboardLoadingState,
} from "./json-ld-dashboard-selection.store.js";

import "../components/doctype-defaults-panel.element.js";

/**
 * JSON-LD Mapping Defaults dashboard — the main view shown in the
 * Schema.Map section. The content-type tree itself lives in the section
 * sidebar (`json-ld-content-type-sidebar`, a `sectionSidebarApp`); this
 * view just renders the mapping panel for whatever is selected there,
 * via the shared `jsonLdDashboardSelection` store.
 */
@customElement("json-ld-mapping-dashboard")
export class JsonLdMappingDashboardElement extends UmbLitElement {
  @state() private _contentTypes: ContentTypeItem[] = [];
  @state() private _selectedAlias?: string;
  @state() private _loadingState: JsonLdDashboardLoadingState = "loading";

  constructor() {
    super();
    this.observe(jsonLdDashboardSelection.contentTypes, (v) => { this._contentTypes = v ?? []; });
    this.observe(jsonLdDashboardSelection.selectedAlias, (v) => { this._selectedAlias = v; });
    this.observe(jsonLdDashboardSelection.loadingState, (v) => { this._loadingState = v ?? "loading"; });
  }

  private get _selected(): ContentTypeItem | undefined {
    return this._contentTypes.find((ct) => ct.alias === this._selectedAlias);
  }

  // ── Render ───────────────────────────────────────────────────────────────

  override render() {
    // With a content type selected, the panel supplies its own body layout so
    // it can pin a Save footer. Everything else uses the dashboard's layout.
    if (this._loadingState === "idle" && this._selected) {
      return html`
        <doctype-defaults-panel
          .contentTypeAlias=${this._selected.alias}
          .contentType=${this._selected}
        ></doctype-defaults-panel>
      `;
    }

    return html`
      <umb-body-layout .headline="JSON-LD Mapping Defaults">
        <p class="intro">
          Configure default JSON-LD schema mappings for each content type. Pick a content type
          from the menu on the left to get started.
        </p>

        ${when(
          this._loadingState === "loading",
          () => html`
            <div class="loading">
              <uui-loader></uui-loader>
              <p>Loading content types...</p>
            </div>
          `,
        )}

        ${when(
          this._loadingState === "idle",
          () => html`<p class="empty-state">No content types found.</p>`,
        )}
      </umb-body-layout>
    `;
  }

  // ── Styles ───────────────────────────────────────────────────────────────

  static override styles = css`
    :host {
      display: block;
      height: 100%;
    }

    .intro {
      color: var(--uui-color-text-alt);
      margin: 0 0 var(--uui-size-space-4);
      font-size: 0.9em;
    }

    .loading {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: var(--uui-size-space-3);
      padding: var(--uui-size-space-6) 0;
      color: var(--uui-color-text-alt);
    }

    .empty-state {
      text-align: center;
      color: var(--uui-color-text-alt);
      padding: var(--uui-size-space-5) 0;
      font-style: italic;
    }
  `;
}

export default JsonLdMappingDashboardElement;

declare global {
  interface HTMLElementTagNameMap {
    "json-ld-mapping-dashboard": JsonLdMappingDashboardElement;
  }
}
