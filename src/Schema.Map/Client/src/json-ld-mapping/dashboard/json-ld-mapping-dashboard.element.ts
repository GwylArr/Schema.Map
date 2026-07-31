import {
  css,
  customElement,
  html,
  repeat,
  state,
  when,
} from "@umbraco-cms/backoffice/external/lit";
import { UmbLitElement } from "@umbraco-cms/backoffice/lit-element";
import { UMB_MODAL_MANAGER_CONTEXT } from "@umbraco-cms/backoffice/modal";
import { umbHttpClient } from "@umbraco-cms/backoffice/http-client";
import type { UmbPropertyTypeModel } from "@umbraco-cms/backoffice/content-type";
import type { UmbModalManagerContext } from "@umbraco-cms/backoffice/modal";

const API_BASE_DEFAULTS = "/umbraco/Schema.Map/api/v1/doctype-defaults";
// `/document-type` is the detail/create endpoint and does not support listing.
// The tree root endpoint is the same collection route used by the Umbraco
// backoffice and does not require a search query.
const API_BASE_CONTENT_TYPE_ROOT = "/umbraco/management/api/v1/tree/document-type/root";
const API_BASE_CONTENT_TYPE_DETAILS = "/umbraco/management/api/v1/document-type";

interface ContentTypeItem {
  id: string;
  name: string;
  alias: string;
  description?: string;
  hasDefault?: boolean;
  properties?: UmbPropertyTypeModel[];
}

@customElement("json-ld-mapping-dashboard")
export class JsonLdMappingDashboardElement extends UmbLitElement {
  #modalManager?: UmbModalManagerContext;

  @state() private _contentTypes: ContentTypeItem[] = [];
  @state() private _loading = true;
  @state() private _error?: string;
  @state() private _defaults: Record<string, boolean> = {};

  // ── Lifecycle ────────────────────────────────────────────────────────────

  override firstUpdated() {
    this.consumeContext(UMB_MODAL_MANAGER_CONTEXT, (ctx) => {
      this.#modalManager = ctx;
    });

    this.#loadData();
  }

  // ── Data Loading ─────────────────────────────────────────────────────────

  async #loadData() {
    this._loading = true;
    this._error = undefined;

    try {
      const [contentTypes, defaults] = await Promise.all([
        this.#fetchContentTypes(),
        this.#fetchDefaults(),
      ]);

      // Mark which content types have defaults
      const defaultsByAlias = new Set(defaults.map((d: any) => d.contentTypeAlias));

      this._contentTypes = contentTypes.map((ct: any) => ({
        id: ct.id,
        name: ct.name,
        alias: ct.alias,
        description: ct.description,
        hasDefault: defaultsByAlias.has(ct.alias),
        properties: ct.properties || [],
      }));

      // Store defaults for quick lookup
      defaults.forEach((d: any) => {
        this._defaults[d.contentTypeAlias] = true;
      });
    } catch (err) {
      this._error = err instanceof Error ? err.message : "Failed to load content types";
      console.error(err);
    } finally {
      this._loading = false;
    }
  }

  async #fetchContentTypes(): Promise<any[]> {
    try {
      const { data, response } = await umbHttpClient.get({
        // Umbraco 17 validates `take` and rejects values above 100.
        url: `${API_BASE_CONTENT_TYPE_ROOT}?skip=0&take=100` as any,
        security: [{ type: "http", scheme: "bearer" }],
      });

      if (!response.ok) {
        console.error(`Failed to fetch content types: ${response.status} ${response.statusText}`);
        throw new Error(`Failed to fetch content types: ${response.statusText}`);
      }

      const items = (Array.isArray(data) ? data : (data as any)?.items || [])
        .filter((item: any) => !item.isFolder);

      // The item/search response intentionally omits the alias and properties.
      // Load the detail model because both are needed by the mapping dashboard.
      return await Promise.all(
        items.map(async (item: any) => {
          const { data: detail, response: detailResponse } = await umbHttpClient.get({
            url: `${API_BASE_CONTENT_TYPE_DETAILS}/${item.id}` as any,
            security: [{ type: "http", scheme: "bearer" }],
          });

          if (!detailResponse.ok) {
            throw new Error(
              `Failed to fetch content type details: ${detailResponse.statusText}`,
            );
          }

          return detail;
        }),
      );
    } catch (err) {
      console.error("Content types fetch error:", err);
      throw err;
    }
  }

  async #fetchDefaults(): Promise<any[]> {
    try {
      const { data, response } = await umbHttpClient.get({
        url: API_BASE_DEFAULTS as any,
        security: [{ type: "http", scheme: "bearer" }],
      });

      if (response.ok && Array.isArray(data)) {
        return data;
      }
      if (response.ok && (data as any)?.items) {
        return (data as any).items;
      }
    } catch (err) {
      console.warn("Defaults API fetch failed (non-fatal):", err);
      // If defaults API fails, just return empty array and continue
    }
    return [];
  }

  // ── Event Handlers ───────────────────────────────────────────────────────

  async #onConfigure(contentType: ContentTypeItem) {
    if (!this.#modalManager) return;

    try {
      const { data: contentTypeData, response } = await umbHttpClient.get({
        url: `${API_BASE_CONTENT_TYPE_DETAILS}/${contentType.id}` as any,
        security: [{ type: "http", scheme: "bearer" }],
      });

      if (!response.ok) {
        console.error(`Failed to fetch content type details: ${response.statusText}`);
        return;
      }

      // Open modal and wait for it to close
      this.#modalManager.open(this, "doctype-defaults-modal", {
        data: {
          contentTypeAlias: contentType.alias,
          contentType: contentTypeData,
        },
      });

      // Refresh data after a short delay to let the modal close
      // In a real app, we'd listen to the close event instead
      await new Promise((resolve) => setTimeout(resolve, 500));
      await this.#loadData();
    } catch (err) {
      console.error("Error opening configuration modal:", err);
      this._error = "Failed to open configuration modal";
    }
  }

  // ── Render ───────────────────────────────────────────────────────────────

  override render() {
    return html`
      <umb-body-layout .headline="JSON-LD Mapping Defaults">
        <uui-box>
          <div class="box-content">
            <p class="intro">
              Configure default JSON-LD schema mappings for each content type. These defaults will apply
              to all content of that type unless overridden at the document level.
            </p>

            ${when(
              this._error,
              () => html`
                <uui-alert look="danger" headline="Error">
                  ${this._error}
                  <uui-button
                    slot="actions"
                    label="Retry"
                    @click=${() => this.#loadData()}
                  >Retry</uui-button>
                </uui-alert>
              `,
            )}

            ${when(
              this._loading,
              () => html`
                <div class="loading">
                  <uui-loader></uui-loader>
                  <p>Loading content types...</p>
                </div>
              `,
              () => html`
                ${when(
                  this._contentTypes.length === 0,
                  () => html`
                    <p class="empty-state">No content types found.</p>
                  `,
                  () => html`
                    <div class="content-types-list">
                      ${repeat(
                        this._contentTypes,
                        (ct) => ct.id,
                        (ct) => html`
                          <div class="content-type-row">
                            <div class="ct-info">
                              <div class="ct-name">${ct.name}</div>
                              <div class="ct-alias">${ct.alias}</div>
                              ${when(
                                ct.description,
                                () => html`<div class="ct-description">${ct.description}</div>`,
                              )}
                            </div>
                            <div class="ct-actions">
                              ${when(
                                ct.hasDefault,
                                () => html`
                                  <span class="default-badge">
                                    <uui-icon name="icon-check-circle"></uui-icon>
                                    Configured
                                  </span>
                                `,
                              )}
                              <uui-button
                                look="secondary"
                                label="Configure defaults for ${ct.name}"
                                @click=${() => this.#onConfigure(ct)}
                              >
                                <uui-icon name="icon-cog"></uui-icon>
                                Configure
                              </uui-button>
                            </div>
                          </div>
                        `,
                      )}
                    </div>
                  `,
                )}
              `,
            )}
          </div>
        </uui-box>
      </umb-body-layout>
    `;
  }

  // ── Styles ───────────────────────────────────────────────────────────────

  static override styles = css`
    :host {
      display: block;
    }

    .box-content {
      padding: var(--uui-size-space-4);
    }

    .intro {
      color: var(--uui-color-text-alt);
      margin-bottom: var(--uui-size-space-4);
      font-size: 0.95em;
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

    .content-types-list {
      display: flex;
      flex-direction: column;
      gap: 1px;
      border: 1px solid var(--uui-color-border);
      border-radius: var(--uui-border-radius);
      overflow: hidden;
    }

    .content-type-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--uui-size-space-4);
      padding: var(--uui-size-space-4);
      background: var(--uui-color-surface);
      border-bottom: 1px solid var(--uui-color-border);
    }

    .content-type-row:last-child {
      border-bottom: none;
    }

    .ct-info {
      flex: 1;
    }

    .ct-name {
      font-weight: 600;
      color: var(--uui-color-text);
      margin-bottom: var(--uui-size-space-1);
    }

    .ct-alias {
      font-family: var(--uui-font-monospace, monospace);
      font-size: 0.85em;
      color: var(--uui-color-text-alt);
    }

    .ct-description {
      font-size: 0.9em;
      color: var(--uui-color-text-alt);
      margin-top: var(--uui-size-space-1);
      font-style: italic;
    }

    .ct-actions {
      display: flex;
      align-items: center;
      gap: var(--uui-size-space-3);
      flex-wrap: wrap;
    }

    .default-badge {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      font-size: 0.85em;
      color: var(--uui-color-positive);
      padding: 4px 8px;
      background: color-mix(in srgb, var(--uui-color-positive) 10%, transparent);
      border-radius: 3px;
      white-space: nowrap;
    }

    .default-badge uui-icon {
      font-size: 1em;
    }

    uui-alert {
      margin-bottom: var(--uui-size-space-4);
    }
  `;
}

export default JsonLdMappingDashboardElement;

declare global {
  interface HTMLElementTagNameMap {
    "json-ld-mapping-dashboard": JsonLdMappingDashboardElement;
  }
}
