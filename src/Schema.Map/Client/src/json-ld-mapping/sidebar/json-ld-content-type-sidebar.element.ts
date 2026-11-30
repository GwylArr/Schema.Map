import {
  css,
  customElement,
  html,
  repeat,
  state,
  when,
} from "@umbraco-cms/backoffice/external/lit";
import { UmbLitElement } from "@umbraco-cms/backoffice/lit-element";
import { umbHttpClient } from "@umbraco-cms/backoffice/http-client";
import "@umbraco-cms/backoffice/components";
import {
  jsonLdDashboardSelection,
  type ContentTypeItem,
  type JsonLdDashboardLoadingState,
} from "../dashboard/json-ld-dashboard-selection.store.js";

const API_BASE_DEFAULTS = "/umbraco/Schema.Map/api/v1/doctype-defaults";
// `/document-type` is the detail/create endpoint and does not support listing.
// The tree root endpoint is the same collection route used by the Umbraco
// backoffice and does not require a search query.
const API_BASE_CONTENT_TYPE_ROOT = "/umbraco/management/api/v1/tree/document-type/root";
const API_BASE_CONTENT_TYPE_DETAILS = "/umbraco/management/api/v1/document-type";

/**
 * Section sidebar app for the Schema.Map section: a content-type menu, in
 * the same vein as the Document Types tree under Settings. Selecting an
 * item updates the shared `jsonLdDashboardSelection` store, which the
 * dashboard's main view (the mapping panel) reacts to.
 */
@customElement("json-ld-content-type-sidebar")
export class JsonLdContentTypeSidebarElement extends UmbLitElement {
  @state() private _contentTypes: ContentTypeItem[] = [];
  @state() private _selectedAlias?: string;
  @state() private _loadingState: JsonLdDashboardLoadingState = "loading";
  @state() private _error?: string;

  constructor() {
    super();
    this.observe(jsonLdDashboardSelection.contentTypes, (v) => { this._contentTypes = v ?? []; });
    this.observe(jsonLdDashboardSelection.selectedAlias, (v) => { this._selectedAlias = v; });
    this.observe(jsonLdDashboardSelection.loadingState, (v) => { this._loadingState = v ?? "loading"; });
    this.observe(jsonLdDashboardSelection.error, (v) => { this._error = v; });
  }

  override firstUpdated() {
    this.#loadData();
  }

  // ── Data Loading ─────────────────────────────────────────────────────────

  async #loadData() {
    jsonLdDashboardSelection.setLoading();

    try {
      const [contentTypes, defaults] = await Promise.all([
        this.#fetchContentTypes(),
        this.#fetchDefaults(),
      ]);

      const defaultsByAlias = new Set(defaults.map((d: any) => d.contentTypeAlias));

      jsonLdDashboardSelection.setContentTypes(
        contentTypes.map((ct: any) => ({
          id: ct.id,
          name: ct.name,
          alias: ct.alias,
          description: ct.description,
          hasDefault: defaultsByAlias.has(ct.alias),
          properties: ct.properties || [],
          icon: ct.icon,
        })),
      );
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to load content types";
      console.error(err);
      jsonLdDashboardSelection.setError(message);
    }
  }

  async #fetchContentTypes(): Promise<any[]> {
    const { data, response } = await umbHttpClient.get({
      // Umbraco 17 validates `take` and rejects values above 100.
      url: `${API_BASE_CONTENT_TYPE_ROOT}?skip=0&take=100` as any,
      security: [{ type: "http", scheme: "bearer" }],
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch content types: ${response.statusText}`);
    }

    const items = (Array.isArray(data) ? data : (data as any)?.items || [])
      .filter((item: any) => !item.isFolder);

    // The item/search response intentionally omits the alias and properties.
    // Load the detail model because both are needed by the mapping dashboard.
    const details = new Map<string, any>();
    const loadDetail = async (id: string): Promise<any> => {
      if (details.has(id)) return details.get(id);
      const request = (async () => {
        const { data: detail, response: detailResponse } = await umbHttpClient.get({
          url: `${API_BASE_CONTENT_TYPE_DETAILS}/${id}` as any,
          security: [{ type: "http", scheme: "bearer" }],
        });

        if (!detailResponse.ok) {
          throw new Error(`Failed to fetch content type details: ${detailResponse.statusText}`);
        }
        return detail;
      })();
      details.set(id, request);
      return request;
    };

    // A content type's own `properties` exclude anything it inherits from a
    // parent or composition, so walk `compositions` (recursively, guarding
    // against cycles) and merge those properties in. Own properties win on alias clashes.
    const collectProperties = async (detail: any, seen: Set<string>): Promise<any[]> => {
      const byAlias = new Map<string, any>();
      for (const p of detail.properties ?? []) byAlias.set(p.alias, p);

      for (const c of detail.compositions ?? []) {
        const id = c.documentType?.id;
        if (!id || seen.has(id)) continue;
        seen.add(id);
        const composed = await loadDetail(id);
        for (const p of await collectProperties(composed, seen)) {
          if (!byAlias.has(p.alias)) byAlias.set(p.alias, p);
        }
      }
      return [...byAlias.values()];
    };

    return await Promise.all(
      items.map(async (item: any) => {
        const detail = await loadDetail(item.id);
        const properties = await collectProperties(detail, new Set([item.id]));
        return { ...detail, properties };
      }),
    );
  }

  async #fetchDefaults(): Promise<any[]> {
    try {
      const { data, response } = await umbHttpClient.get({
        url: API_BASE_DEFAULTS as any,
        security: [{ type: "http", scheme: "bearer" }],
      });

      if (response.ok && Array.isArray(data)) return data;
      if (response.ok && (data as any)?.items) return (data as any).items;
    } catch (err) {
      console.warn("Defaults API fetch failed (non-fatal):", err);
    }
    return [];
  }

  // ── Render ───────────────────────────────────────────────────────────────

  override render() {
    return html`
      <h3 class="sidebar-header">Content Types</h3>

      ${when(
        this._loadingState === "loading",
        () => html`
          <div class="loading">
            <uui-loader></uui-loader>
          </div>
        `,
      )}

      ${when(
        this._loadingState === "error",
        () => html`
          <uui-alert look="danger" headline="Error">
            ${this._error}
            <uui-button slot="actions" label="Retry" @click=${() => this.#loadData()}>Retry</uui-button>
          </uui-alert>
        `,
      )}

      ${when(
        this._loadingState === "idle" && this._contentTypes.length === 0,
        () => html`<p class="empty-state">No content types found.</p>`,
      )}

      ${when(
        this._loadingState === "idle" && this._contentTypes.length > 0,
        () => html`
          <div class="tree-menu">
            ${repeat(
              this._contentTypes,
              (ct) => ct.id,
              (ct) => html`
                <uui-menu-item
                  label=${ct.name}
                  title=${ct.alias}
                  ?active=${this._selectedAlias === ct.alias}
                  @click-label=${() => jsonLdDashboardSelection.select(ct.alias)}
                >
                  <umb-icon slot="icon" name=${ct.icon || "icon-document-dashed-line"}></umb-icon>
                  ${when(
                    ct.hasDefault,
                    () => html`
                      <uui-icon
                        slot="actions"
                        class="configured-icon"
                        name="icon-check-circle"
                        title="Has default mappings configured"
                      ></uui-icon>
                    `,
                  )}
                </uui-menu-item>
              `,
            )}
          </div>
        `,
      )}
    `;
  }

  // ── Styles ───────────────────────────────────────────────────────────────

  static override styles = css`
    :host {
      display: block;
      padding: 0 0 var(--uui-size-space-3);
    }

    .sidebar-header {
      display: flex;
      align-items: center;
      height: var(--umb-header-layout-height);
      margin: 0;
      padding: var(--uui-size-4) var(--uui-size-8);
      box-sizing: border-box;
      font-size: 14px;
    }

    .loading {
      display: flex;
      justify-content: center;
      padding: var(--uui-size-space-5) 0;
    }

    .empty-state {
      color: var(--uui-color-text-alt);
      font-style: italic;
      padding: 0 var(--uui-size-space-5);
    }

    .tree-menu {
      display: flex;
      flex-direction: column;
    }

    .configured-icon {
      color: var(--uui-color-positive);
    }

    uui-alert {
      margin: 0 var(--uui-size-space-5);
    }
  `;
}

export default JsonLdContentTypeSidebarElement;

declare global {
  interface HTMLElementTagNameMap {
    "json-ld-content-type-sidebar": JsonLdContentTypeSidebarElement;
  }
}
