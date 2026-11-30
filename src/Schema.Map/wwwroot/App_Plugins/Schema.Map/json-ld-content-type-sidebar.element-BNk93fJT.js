import { when as m, html as p, repeat as $, css as C, state as g, customElement as P } from "@umbraco-cms/backoffice/external/lit";
import { UmbLitElement as x } from "@umbraco-cms/backoffice/lit-element";
import { umbHttpClient as b } from "@umbraco-cms/backoffice/http-client";
import "@umbraco-cms/backoffice/components";
import { j as l } from "./json-ld-dashboard-selection.store-DY3sNKc4.js";
var D = Object.defineProperty, k = Object.getOwnPropertyDescriptor, w = (e) => {
  throw TypeError(e);
}, y = (e, t, i, a) => {
  for (var o = a > 1 ? void 0 : a ? k(t, i) : t, u = e.length - 1, s; u >= 0; u--)
    (s = e[u]) && (o = (a ? s(t, i, o) : s(o)) || o);
  return a && o && D(t, i, o), o;
}, z = (e, t, i) => t.has(e) || w("Cannot " + i), L = (e, t, i) => t.has(e) ? w("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, i), _ = (e, t, i) => (z(e, t, "access private method"), i), h, T, S, A;
const O = "/umbraco/Schema.Map/api/v1/doctype-defaults", F = "/umbraco/management/api/v1/tree/document-type/root", I = "/umbraco/management/api/v1/document-type";
let c = class extends x {
  constructor() {
    super(), L(this, h), this._contentTypes = [], this._loadingState = "loading", this.observe(l.contentTypes, (e) => {
      this._contentTypes = e ?? [];
    }), this.observe(l.selectedAlias, (e) => {
      this._selectedAlias = e;
    }), this.observe(l.loadingState, (e) => {
      this._loadingState = e ?? "loading";
    }), this.observe(l.error, (e) => {
      this._error = e;
    });
  }
  firstUpdated() {
    _(this, h, T).call(this);
  }
  // ── Render ───────────────────────────────────────────────────────────────
  render() {
    return p`
      <h3 class="sidebar-header">Content Types</h3>

      ${m(
      this._loadingState === "loading",
      () => p`
          <div class="loading">
            <uui-loader></uui-loader>
          </div>
        `
    )}

      ${m(
      this._loadingState === "error",
      () => p`
          <uui-alert look="danger" headline="Error">
            ${this._error}
            <uui-button slot="actions" label="Retry" @click=${() => _(this, h, T).call(this)}>Retry</uui-button>
          </uui-alert>
        `
    )}

      ${m(
      this._loadingState === "idle" && this._contentTypes.length === 0,
      () => p`<p class="empty-state">No content types found.</p>`
    )}

      ${m(
      this._loadingState === "idle" && this._contentTypes.length > 0,
      () => p`
          <div class="tree-menu">
            ${$(
        this._contentTypes,
        (e) => e.id,
        (e) => p`
                <uui-menu-item
                  label=${e.name}
                  title=${e.alias}
                  ?active=${this._selectedAlias === e.alias}
                  @click-label=${() => l.select(e.alias)}
                >
                  <umb-icon slot="icon" name=${e.icon || "icon-document-dashed-line"}></umb-icon>
                  ${m(
          e.hasDefault,
          () => p`
                      <uui-icon
                        slot="actions"
                        class="configured-icon"
                        name="icon-check-circle"
                        title="Has default mappings configured"
                      ></uui-icon>
                    `
        )}
                </uui-menu-item>
              `
      )}
          </div>
        `
    )}
    `;
  }
};
h = /* @__PURE__ */ new WeakSet();
T = async function() {
  l.setLoading();
  try {
    const [e, t] = await Promise.all([
      _(this, h, S).call(this),
      _(this, h, A).call(this)
    ]), i = new Set(t.map((a) => a.contentTypeAlias));
    l.setContentTypes(
      e.map((a) => ({
        id: a.id,
        name: a.name,
        alias: a.alias,
        description: a.description,
        hasDefault: i.has(a.alias),
        properties: a.properties || [],
        icon: a.icon
      }))
    );
  } catch (e) {
    const t = e instanceof Error ? e.message : "Failed to load content types";
    console.error(e), l.setError(t);
  }
};
S = async function() {
  const { data: e, response: t } = await b.get({
    // Umbraco 17 validates `take` and rejects values above 100.
    url: `${F}?skip=0&take=100`,
    security: [{ type: "http", scheme: "bearer" }]
  });
  if (!t.ok)
    throw new Error(`Failed to fetch content types: ${t.statusText}`);
  const i = (Array.isArray(e) ? e : e?.items || []).filter((s) => !s.isFolder), a = /* @__PURE__ */ new Map(), o = async (s) => {
    if (a.has(s)) return a.get(s);
    const n = (async () => {
      const { data: r, response: d } = await b.get({
        url: `${I}/${s}`,
        security: [{ type: "http", scheme: "bearer" }]
      });
      if (!d.ok)
        throw new Error(`Failed to fetch content type details: ${d.statusText}`);
      return r;
    })();
    return a.set(s, n), n;
  }, u = async (s, n) => {
    const r = /* @__PURE__ */ new Map();
    for (const d of s.properties ?? []) r.set(d.alias, d);
    for (const d of s.compositions ?? []) {
      const f = d.documentType?.id;
      if (!f || n.has(f)) continue;
      n.add(f);
      const E = await o(f);
      for (const v of await u(E, n))
        r.has(v.alias) || r.set(v.alias, v);
    }
    return [...r.values()];
  };
  return await Promise.all(
    i.map(async (s) => {
      const n = await o(s.id), r = await u(n, /* @__PURE__ */ new Set([s.id]));
      return { ...n, properties: r };
    })
  );
};
A = async function() {
  try {
    const { data: e, response: t } = await b.get({
      url: O,
      security: [{ type: "http", scheme: "bearer" }]
    });
    if (t.ok && Array.isArray(e)) return e;
    if (t.ok && e?.items) return e.items;
  } catch (e) {
    console.warn("Defaults API fetch failed (non-fatal):", e);
  }
  return [];
};
c.styles = C`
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
y([
  g()
], c.prototype, "_contentTypes", 2);
y([
  g()
], c.prototype, "_selectedAlias", 2);
y([
  g()
], c.prototype, "_loadingState", 2);
y([
  g()
], c.prototype, "_error", 2);
c = y([
  P("json-ld-content-type-sidebar")
], c);
const J = c;
export {
  c as JsonLdContentTypeSidebarElement,
  J as default
};
//# sourceMappingURL=json-ld-content-type-sidebar.element-BNk93fJT.js.map
