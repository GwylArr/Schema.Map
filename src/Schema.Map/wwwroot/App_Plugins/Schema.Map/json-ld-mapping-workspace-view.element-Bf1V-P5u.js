import { when as m, html as o, nothing as W, repeat as B, css as G, state as d, customElement as I } from "@umbraco-cms/backoffice/external/lit";
import { UUITextStyles as H } from "@umbraco-cms/backoffice/external/uui";
import { UmbLitElement as F } from "@umbraco-cms/backoffice/lit-element";
import { umbHttpClient as Y } from "@umbraco-cms/backoffice/http-client";
import { J as K, S as X, a as Q } from "./bundle.manifests-CRlZr-oQ.js";
import { b as Z, v as ee } from "./schema-mapping-grid.element-BesU0qlk.js";
var te = Object.defineProperty, ae = Object.getOwnPropertyDescriptor, w = (e) => {
  throw TypeError(e);
}, u = (e, t, a, r) => {
  for (var s = r > 1 ? void 0 : r ? ae(t, a) : t, c = e.length - 1, _; c >= 0; c--)
    (_ = e[c]) && (s = (r ? _(t, a, s) : _(s)) || s);
  return r && s && te(t, a, s), s;
}, T = (e, t, a) => t.has(e) || w("Cannot " + a), p = (e, t, a) => (T(e, t, "read from private field"), a ? a.call(e) : t.get(e)), y = (e, t, a) => t.has(e) ? w("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, a), x = (e, t, a, r) => (T(e, t, "write to private field"), t.set(e, a), a), n = (e, t, a) => (T(e, t, "access private method"), a), se = (e, t, a, r) => ({
  set _(s) {
    x(e, t, s);
  },
  get _() {
    return p(e, t, r);
  }
}), h, g, f, i, b, $, k, S, z, C, E, M, L, N, v, P, j, O, U, D, A, J, q, R, V;
let l = class extends F {
  constructor() {
    super(), y(this, i), y(this, h), this._enabled = !1, this._schemaType = "", this._mappings = [], this._propertyTypes = [], this._source = "none", this._contentTypeName = "", this._sampleValues = {}, y(this, g), y(this, f, 0), this.consumeContext(K, (e) => {
      e && (x(this, h, e), this.observe(e.enabled, (t) => {
        this._enabled = t ?? !1;
      }, "_enabled"), this.observe(e.schemaType, (t) => {
        this._schemaType = t ?? "";
      }, "_schemaType"), this.observe(e.mappings, (t) => {
        this._mappings = t ?? [], n(this, i, b).call(this);
      }, "_mappings"), this.observe(e.documentUnique, (t) => {
        this._documentUnique = t, n(this, i, b).call(this);
      }, "_documentUnique"), this.observe(e.source, (t) => {
        this._source = t ?? "none";
      }, "_source"), this.observe(e.defaultData, (t) => {
        this._default = t;
      }, "_defaultData"), this.observe(e.contentTypeName, (t) => {
        this._contentTypeName = t ?? "";
      }, "_contentTypeName"), this.observe(e.resetError, (t) => {
        this._resetError = t;
      }, "_resetError"), this.observe(e.propertyTypes, (t) => {
        this._propertyTypes = t ?? [];
      }, "_propertyTypes"));
    });
  }
  disconnectedCallback() {
    super.disconnectedCallback(), clearTimeout(p(this, g));
  }
  render() {
    return o`
      <umb-body-layout>
        <div class="layout">
          ${n(this, i, P).call(this)}
          ${n(this, i, U).call(this)}
          ${m(this._enabled, () => o`
            ${n(this, i, D).call(this)}
            ${m(!!this._schemaType, () => n(this, i, j).call(this))}
            ${n(this, i, V).call(this)}
          `)}
        </div>
      </umb-body-layout>
    `;
  }
};
h = /* @__PURE__ */ new WeakMap();
g = /* @__PURE__ */ new WeakMap();
f = /* @__PURE__ */ new WeakMap();
i = /* @__PURE__ */ new WeakSet();
b = function() {
  clearTimeout(p(this, g)), x(this, g, setTimeout(() => n(this, i, $).call(this), 300));
};
$ = async function() {
  const e = this._documentUnique;
  if (!e) return;
  const t = ++se(this, f)._;
  try {
    const { data: a, response: r } = await Y.post({
      url: `/umbraco/Schema.Map/api/v1/mappings/${e}/sample-values`,
      body: this._mappings.filter((c) => c.jsonLdTerm && c.propertyAlias),
      security: [{ type: "http", scheme: "bearer" }]
    });
    if (t !== p(this, f)) return;
    const s = r.ok ? a : void 0;
    this._sampleValues = s?.values ?? {}, this._sampleSource = s?.sourceName ?? void 0, this._pageUrl = s?.pageUrl ?? void 0;
  } catch {
    if (t !== p(this, f)) return;
    this._sampleValues = {}, this._sampleSource = void 0, this._pageUrl = void 0;
  }
};
k = function() {
  return [...this._mappings].sort((e, t) => {
    const a = !e.jsonLdTerm, r = !t.jsonLdTerm;
    if (a !== r) return a ? 1 : -1;
    const s = e.jsonLdTerm.split(".")[0], c = t.jsonLdTerm.split(".")[0];
    return s !== c ? s.localeCompare(c) : e.jsonLdTerm.localeCompare(t.jsonLdTerm);
  });
};
S = function(e) {
  return e.split(".").length - 1;
};
z = function(e) {
  p(this, h)?.setEnabled(e.target.checked);
};
C = function(e) {
  p(this, h)?.setSchemaType(e.detail.value);
};
E = function(e) {
  p(this, h)?.upsertMapping(e.detail.mapping);
};
M = function(e) {
  p(this, h)?.removeMapping(e.detail.id);
};
L = async function() {
  confirm("Discard this page's own settings and use the content type default again?") && await p(this, h)?.resetToDefault();
};
N = function() {
  confirm("Clear all JSON-LD mappings for this content item?") && p(this, h)?.clearMappings();
};
v = function() {
  const e = this._default;
  return e ? e.enabled ? `on, ${e.schemaType}` : "off" : "none set";
};
P = function() {
  const e = this._contentTypeName || "this content type", t = o`<a href="/umbraco/section/schema-map" target="_blank">Schema.Map section</a>`;
  let a = "icon-info", r = "", s = "";
  return this._source === "default" ? (a = "icon-link", r = `Using the default for ${e}`, s = o`These settings come from the ${t} (<strong>${p(this, i, v)}</strong>).
        Change anything below to customise this page; it will then stop following the default.`) : this._source === "override" ? (a = "icon-edit", r = "Customised for this page", s = o`These settings are saved on this page and override the default for ${e}
        (default: <strong>${p(this, i, v)}</strong>, set in the ${t}).
        Changes to the default won't affect this page unless you reset it.`) : (r = `No default set for ${e}`, s = o`Nothing is configured for this content type in the ${t}, so JSON-LD is off
        unless you enable it here.`), o`
      <uui-box>
        <div class="inheritance">
          <uui-icon name=${a}></uui-icon>
          <div class="inheritance-text">
            <strong>${r}</strong>
            <span class="description">${s}</span>
            ${m(this._resetError, () => o`<span class="reset-error">${this._resetError}</span>`)}
          </div>
          ${m(this._source === "override", () => o`
            <uui-button look="secondary" label="Reset to default" @click=${n(this, i, L)}>
              Reset to default
            </uui-button>
          `)}
        </div>
      </uui-box>
    `;
};
j = function() {
  const e = Z(
    this._schemaType,
    this._mappings,
    this._sampleValues,
    this._default?.additionalSchemas ?? [],
    !!this._sampleSource
  );
  return o`
      <uui-box headline="JSON-LD Preview">
        <p class="description">
          An example of the <strong>${this._schemaType}</strong> output for this page.
          ${this._sampleSource ? o`Mapped properties show the page's published content.` : o`This page isn't published yet, so mapped properties show as <code>{{propertyAlias}}</code>.`}
          Optional properties with no value are left out; a mandatory property with no value is flagged.
        </p>
        <json-ld-validation-status
          .result=${ee(this._schemaType, this._mappings, this._sampleValues, !!this._sampleSource, "this page")}
        ></json-ld-validation-status>
        ${n(this, i, O).call(this)}
        <pre class="example-output"><code>${JSON.stringify(e, null, 2)}</code></pre>
      </uui-box>
    `;
};
O = function() {
  const e = this._pageUrl;
  if (!e) return W;
  const t = encodeURIComponent(e);
  return o`
      <div class="test-links">
        <uui-button look="secondary" compact label="Test in Schema Markup Validator"
          href="https://validator.schema.org/#url=${t}" target="_blank" rel="noopener">
          Test in Schema Markup Validator
        </uui-button>
        <uui-button look="secondary" compact label="Test in Google Rich Results Test"
          href="https://search.google.com/test/rich-results?url=${t}" target="_blank" rel="noopener">
          Test in Google Rich Results Test
        </uui-button>
        <small>Needs the published page to be publicly reachable (not localhost).</small>
      </div>
    `;
};
U = function() {
  return o`
      <uui-box>
        <div class="enabled-row">
          <div class="enabled-info">
            <span class="enabled-label">Enable JSON-LD output</span>
            <span class="enabled-desc">
              When on, a <code>&lt;script type="application/ld+json"&gt;</code> block
              will be rendered for this page using the mappings below.
            </span>
          </div>
          <uui-toggle
            .checked=${this._enabled}
            @change=${n(this, i, z)}
            label="Enable JSON-LD output"
          ></uui-toggle>
        </div>
      </uui-box>
    `;
};
D = function() {
  return o`
      <uui-box headline="Schema.org Type">
        <p class="description">
          Select the schema.org <code>@type</code> that best describes this
          content item.
        </p>
        <umb-property-layout label="Schema type" description="e.g. WebPage, Article, Product">
          <json-ld-type-picker
            slot="editor"
            .value=${this._schemaType}
            @change=${n(this, i, C)}
          ></json-ld-type-picker>
        </umb-property-layout>
      </uui-box>
    `;
};
A = function(e) {
  return this._mappings.find((t) => t.jsonLdTerm === e);
};
J = function() {
  const e = /* @__PURE__ */ new Set(), t = (a, r) => {
    for (const s of a) {
      const c = r ? `${r}.${s.term}` : s.term;
      e.add(c), s.subType && t(Q[s.subType] ?? [], c);
    }
  };
  return t(X[this._schemaType] ?? [], ""), e;
};
q = function(e, t) {
  const a = n(this, i, A).call(this, e);
  if (!t) {
    a && p(this, h)?.removeMapping(a.id);
    return;
  }
  a ? p(this, h)?.upsertMapping({ ...a, propertyAlias: t }) : p(this, h)?.addMapping({ jsonLdTerm: e, propertyAlias: t });
};
R = function(e) {
  n(this, i, q).call(this, e.detail.term, e.detail.alias);
};
V = function() {
  const e = p(this, i, J), t = p(this, i, k).filter((a) => a.jsonLdTerm && !e.has(a.jsonLdTerm));
  return o`
      <uui-box headline="${this._schemaType ? `${this._schemaType} Properties` : "Property Mappings"}">
        ${m(
    !this._schemaType,
    () => o`<p class="empty-state">Choose a schema type above to map its properties.</p>`,
    () => o`
            <p class="description">
              Choose the Umbraco property that supplies each schema.org property.
              <span class="required-star">*</span> = required or strongly recommended by Google.
              Pick <em>Custom…</em> to type a free-form value or alias.
            </p>
            <schema-mapping-grid
              .schemaType=${this._schemaType}
              .mappings=${this._mappings}
              .propertyTypes=${this._propertyTypes}
              @term-alias-change=${n(this, i, R)}
            ></schema-mapping-grid>
          `
  )}

        ${m(
    t.length > 0,
    () => o`
            <h4 class="other-heading">Other mappings</h4>
            <p class="description">These keys aren't part of the selected schema type.</p>
            <uui-table class="mapping-table">
              <uui-table-head>
                <uui-table-head-cell>JSON-LD Key</uui-table-head-cell>
                <uui-table-head-cell>Property</uui-table-head-cell>
                <uui-table-head-cell></uui-table-head-cell>
              </uui-table-head>
              ${B(
      t,
      (a) => a.id,
      (a) => o`
                  <json-ld-mapping-row
                    .mapping=${a}
                    .availablePropertyTypes=${this._propertyTypes}
                    .schemaTerms=${[...e]}
                    .depth=${n(this, i, S).call(this, a.jsonLdTerm)}
                    @mapping-change=${n(this, i, E)}
                    @mapping-remove=${n(this, i, M)}
                  ></json-ld-mapping-row>
                `
    )}
            </uui-table>
          `
  )}

        ${m(
    this._mappings.length > 0,
    () => o`
            <div class="row-actions">
              <uui-button look="secondary" color="danger" label="Clear all mappings" @click=${n(this, i, N)}>
                <uui-icon name="icon-trash"></uui-icon>
                Clear all
              </uui-button>
            </div>
          `
  )}
      </uui-box>
    `;
};
l.styles = [
  H,
  G`
      :host { display: block; }

      .test-links {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--uui-size-space-3);
        margin: var(--uui-size-space-3) 0;
      }

      .inheritance {
        display: flex;
        align-items: center;
        gap: var(--uui-size-space-4);
      }

      .inheritance-text {
        display: flex;
        flex-direction: column;
        gap: var(--uui-size-space-1);
        flex: 1;
      }

      .reset-error {
        color: var(--uui-color-danger-standalone);
      }

      .example-output {
        margin: 0;
        padding: var(--uui-size-space-4);
        background: var(--uui-color-surface-alt);
        border: 1px solid var(--uui-color-border);
        border-radius: var(--uui-border-radius);
        overflow-x: auto;
        font-family: var(--uui-font-monospace, monospace);
        font-size: 0.85em;
        line-height: 1.5;
      }


      .layout {
        display: flex;
        flex-direction: column;
        gap: var(--uui-size-layout-1);
        padding: var(--uui-size-layout-1);
      }

      .enabled-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: var(--uui-size-space-4);
      }

      .enabled-info {
        display: flex;
        flex-direction: column;
        gap: var(--uui-size-space-1);
      }

      .enabled-label {
        font-weight: 600;
      }

      .enabled-desc {
        font-size: 0.85em;
        color: var(--uui-color-text-alt);
      }

      .enabled-desc code {
        font-family: var(--uui-font-monospace, monospace);
        background: var(--uui-color-surface-alt);
        padding: 0 4px;
        border-radius: 3px;
      }

      .description {
        color: var(--uui-color-text-alt);
        margin-bottom: var(--uui-size-space-3);
      }

      .description code {
        font-family: var(--uui-font-monospace, monospace);
        background: var(--uui-color-surface-alt);
        padding: 0 4px;
        border-radius: 3px;
      }

      .schema-props-grid {
        display: flex;
        flex-direction: column;
        gap: 1px;
        border: 1px solid var(--uui-color-border);
        border-radius: var(--uui-border-radius);
        overflow: hidden;
      }

      .schema-prop-row {
        display: flex;
        align-items: center;
        gap: var(--uui-size-space-3);
        padding-top: var(--uui-size-space-3);
        padding-bottom: var(--uui-size-space-3);
        padding-right: var(--uui-size-space-4);
        background: var(--uui-color-surface);
        border-bottom: 1px solid var(--uui-color-border);
      }

      .schema-prop-row:last-child { border-bottom: none; }

      .schema-prop-row.is-required {
        background: color-mix(in srgb, var(--uui-color-surface) 92%, var(--uui-color-danger));
      }

      .schema-prop-row.is-mapped { opacity: 0.6; }

      .schema-prop-info {
        flex: 1;
        display: flex;
        flex-wrap: wrap;
        align-items: baseline;
        gap: var(--uui-size-space-2) var(--uui-size-space-3);
      }

      .depth-indicator {
        color: var(--uui-color-text-alt);
        font-size: 0.9em;
        flex-shrink: 0;
      }

      .schema-prop-term {
        font-family: var(--uui-font-monospace, monospace);
        font-size: 0.85em;
        color: var(--uui-color-text);
        white-space: nowrap;
      }

      .schema-prop-label {
        font-size: 0.875em;
        font-weight: 600;
        color: var(--uui-color-text);
        white-space: nowrap;
      }

      .schema-prop-desc {
        font-size: 0.8em;
        color: var(--uui-color-text-alt);
      }

      .sub-type-badge {
        font-size: 0.75em;
        font-family: var(--uui-font-monospace, monospace);
        color: var(--uui-color-interactive);
        background: var(--uui-color-surface-alt);
        border: 1px solid var(--uui-color-border);
        border-radius: 3px;
        padding: 1px 5px;
        white-space: nowrap;
      }

      .required-star {
        color: var(--uui-color-danger);
        font-weight: 700;
        margin-right: 2px;
      }

      .schema-prop-actions {
        display: flex;
        align-items: center;
        gap: var(--uui-size-space-1);
        flex-shrink: 0;
      }

      .mapped-badge {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        font-size: 0.8em;
        color: var(--uui-color-positive);
        padding: 2px 8px;
        white-space: nowrap;
      }

      .other-heading { margin: var(--uui-size-space-5) 0 var(--uui-size-space-2); }

      .mapping-table {
        width: 100%;
        margin-bottom: var(--uui-size-space-4);
      }

      .empty-state {
        color: var(--uui-color-text-alt);
        font-style: italic;
        text-align: center;
        padding: var(--uui-size-space-5) 0;
      }

      .row-actions {
        display: flex;
        align-items: center;
        gap: var(--uui-size-space-3);
        flex-wrap: wrap;
        margin-top: var(--uui-size-space-3);
      }

      uui-table-head-cell:last-child { width: 48px; }
    `
];
u([
  d()
], l.prototype, "_enabled", 2);
u([
  d()
], l.prototype, "_schemaType", 2);
u([
  d()
], l.prototype, "_mappings", 2);
u([
  d()
], l.prototype, "_propertyTypes", 2);
u([
  d()
], l.prototype, "_source", 2);
u([
  d()
], l.prototype, "_default", 2);
u([
  d()
], l.prototype, "_contentTypeName", 2);
u([
  d()
], l.prototype, "_resetError", 2);
u([
  d()
], l.prototype, "_documentUnique", 2);
u([
  d()
], l.prototype, "_pageUrl", 2);
u([
  d()
], l.prototype, "_sampleValues", 2);
u([
  d()
], l.prototype, "_sampleSource", 2);
l = u([
  I("json-ld-mapping-workspace-view")
], l);
const ue = l;
export {
  l as JsonLdMappingWorkspaceViewElement,
  ue as default
};
//# sourceMappingURL=json-ld-mapping-workspace-view.element-Bf1V-P5u.js.map
