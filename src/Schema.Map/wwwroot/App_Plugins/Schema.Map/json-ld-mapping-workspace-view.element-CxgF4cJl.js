import { when as m, html as r, nothing as V, repeat as W, css as B, state as h, customElement as G } from "@umbraco-cms/backoffice/external/lit";
import { UUITextStyles as H } from "@umbraco-cms/backoffice/external/uui";
import { UmbLitElement as F } from "@umbraco-cms/backoffice/lit-element";
import { umbHttpClient as Y } from "@umbraco-cms/backoffice/http-client";
import { J as K, S as X, a as Q } from "./bundle.manifests-bdmnw8_P.js";
import { b as Z, v as ee } from "./schema-entries-bar.element-BF81YauJ.js";
var te = Object.defineProperty, se = Object.getOwnPropertyDescriptor, w = (e) => {
  throw TypeError(e);
}, u = (e, t, s, n) => {
  for (var a = n > 1 ? void 0 : n ? se(t, s) : t, d = e.length - 1, _; d >= 0; d--)
    (_ = e[d]) && (a = (n ? _(t, s, a) : _(a)) || a);
  return n && a && te(t, s, a), a;
}, T = (e, t, s) => t.has(e) || w("Cannot " + s), o = (e, t, s) => (T(e, t, "read from private field"), s ? s.call(e) : t.get(e)), y = (e, t, s) => t.has(e) ? w("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, s), x = (e, t, s, n) => (T(e, t, "write to private field"), t.set(e, s), s), p = (e, t, s) => (T(e, t, "access private method"), s), ae = (e, t, s, n) => ({
  set _(a) {
    x(e, t, a);
  },
  get _() {
    return o(e, t, n);
  }
}), c, g, f, i, v, $, k, E, S, z, C, M, L, N, b, P, j, O, U, D, A, J, q, I, R;
let l = class extends F {
  constructor() {
    super(), y(this, i), y(this, c), this._enabled = !1, this._entries = [], this._activeEntryId = "", this._schemaType = "", this._mappings = [], this._propertyTypes = [], this._source = "none", this._contentTypeName = "", this._sampleValues = {}, y(this, g), y(this, f, 0), this.consumeContext(K, (e) => {
      e && (x(this, c, e), this.observe(e.enabled, (t) => {
        this._enabled = t ?? !1;
      }, "_enabled"), this.observe(e.entries, (t) => {
        this._entries = t ?? [];
      }, "_entries"), this.observe(e.activeEntryId, (t) => {
        this._activeEntryId = t ?? "";
      }, "_activeEntryId"), this.observe(e.schemaType, (t) => {
        this._schemaType = t ?? "";
      }, "_schemaType"), this.observe(e.mappings, (t) => {
        this._mappings = t ?? [], p(this, i, v).call(this);
      }, "_mappings"), this.observe(e.documentUnique, (t) => {
        this._documentUnique = t, p(this, i, v).call(this);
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
    super.disconnectedCallback(), clearTimeout(o(this, g));
  }
  render() {
    return r`
      <umb-body-layout>
        <div class="layout">
          ${p(this, i, P).call(this)}
          ${p(this, i, U).call(this)}
          ${m(this._enabled, () => r`
            <uui-box>
              <schema-entries-bar
                .entries=${this._entries}
                .activeId=${this._activeEntryId}
                @entry-select=${(e) => o(this, c)?.selectEntry(e.detail.id)}
                @entry-add=${() => o(this, c)?.addEntry()}
                @entry-remove=${(e) => o(this, c)?.removeEntry(e.detail.id)}
              ></schema-entries-bar>
            </uui-box>
            ${p(this, i, D).call(this)}
            ${m(!!this._schemaType, () => p(this, i, j).call(this))}
            ${p(this, i, R).call(this)}
          `)}
        </div>
      </umb-body-layout>
    `;
  }
};
c = /* @__PURE__ */ new WeakMap();
g = /* @__PURE__ */ new WeakMap();
f = /* @__PURE__ */ new WeakMap();
i = /* @__PURE__ */ new WeakSet();
v = function() {
  clearTimeout(o(this, g)), x(this, g, setTimeout(() => p(this, i, $).call(this), 300));
};
$ = async function() {
  const e = this._documentUnique;
  if (!e) return;
  const t = ++ae(this, f)._;
  try {
    const { data: s, response: n } = await Y.post({
      url: `/umbraco/Schema.Map/api/v1/mappings/${e}/sample-values`,
      body: this._mappings.filter((d) => d.jsonLdTerm && d.propertyAlias),
      security: [{ type: "http", scheme: "bearer" }]
    });
    if (t !== o(this, f)) return;
    const a = n.ok ? s : void 0;
    this._sampleValues = a?.values ?? {}, this._sampleSource = a?.sourceName ?? void 0, this._pageUrl = a?.pageUrl ?? void 0;
  } catch {
    if (t !== o(this, f)) return;
    this._sampleValues = {}, this._sampleSource = void 0, this._pageUrl = void 0;
  }
};
k = function() {
  return [...this._mappings].sort((e, t) => {
    const s = !e.jsonLdTerm, n = !t.jsonLdTerm;
    if (s !== n) return s ? 1 : -1;
    const a = e.jsonLdTerm.split(".")[0], d = t.jsonLdTerm.split(".")[0];
    return a !== d ? a.localeCompare(d) : e.jsonLdTerm.localeCompare(t.jsonLdTerm);
  });
};
E = function(e) {
  return e.split(".").length - 1;
};
S = function(e) {
  o(this, c)?.setEnabled(e.target.checked);
};
z = function(e) {
  o(this, c)?.setSchemaType(e.detail.value);
};
C = function(e) {
  o(this, c)?.upsertMapping(e.detail.mapping);
};
M = function(e) {
  o(this, c)?.removeMapping(e.detail.id);
};
L = async function() {
  confirm("Discard this page's own settings and use the content type default again?") && await o(this, c)?.resetToDefault();
};
N = function() {
  confirm("Clear all JSON-LD mappings for this content item?") && o(this, c)?.clearMappings();
};
b = function() {
  const e = this._default;
  return e ? e.enabled ? `on, ${e.schemas.map((t) => t.schemaType).filter(Boolean).join(" + ") || "no schema type"}` : "off" : "none set";
};
P = function() {
  const e = this._contentTypeName || "this content type", t = r`<a href="/umbraco/section/schema-map" target="_blank">Schema.Map section</a>`;
  let s = "icon-info", n = "", a = "";
  return this._source === "default" ? (s = "icon-link", n = `Using the default for ${e}`, a = r`These settings come from the ${t} (<strong>${o(this, i, b)}</strong>).
        Change anything below to customise this page; it will then stop following the default.`) : this._source === "override" ? (s = "icon-edit", n = "Customised for this page", a = r`These settings are saved on this page and override the default for ${e}
        (default: <strong>${o(this, i, b)}</strong>, set in the ${t}).
        Changes to the default won't affect this page unless you reset it.`) : (n = `No default set for ${e}`, a = r`Nothing is configured for this content type in the ${t}, so JSON-LD is off
        unless you enable it here.`), r`
      <uui-box>
        <div class="inheritance">
          <uui-icon name=${s}></uui-icon>
          <div class="inheritance-text">
            <strong>${n}</strong>
            <span class="description">${a}</span>
            ${m(this._resetError, () => r`<span class="reset-error">${this._resetError}</span>`)}
          </div>
          ${m(this._source === "override", () => r`
            <uui-button look="secondary" label="Reset to default" @click=${p(this, i, L)}>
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
  return r`
      <uui-box headline="JSON-LD Preview">
        <p class="description">
          An example of the <strong>${this._schemaType}</strong> output for this page.
          ${this._sampleSource ? r`Mapped properties show the page's published content.` : r`This page isn't published yet, so mapped properties show as <code>{{propertyAlias}}</code>.`}
          Optional properties with no value are left out; a mandatory property with no value is flagged.
        </p>
        <json-ld-validation-status
          .result=${ee(this._schemaType, this._mappings, this._sampleValues, !!this._sampleSource, "this page")}
        ></json-ld-validation-status>
        ${p(this, i, O).call(this)}
        <pre class="example-output"><code>${JSON.stringify(e, null, 2)}</code></pre>
      </uui-box>
    `;
};
O = function() {
  const e = this._pageUrl;
  if (!e) return V;
  const t = encodeURIComponent(e);
  return r`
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
  return r`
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
            @change=${p(this, i, S)}
            label="Enable JSON-LD output"
          ></uui-toggle>
        </div>
      </uui-box>
    `;
};
D = function() {
  return r`
      <uui-box headline="Schema.org Type">
        <p class="description">
          Select the schema.org <code>@type</code> that best describes this
          content item.
        </p>
        <umb-property-layout label="Schema type" description="e.g. WebPage, Article, Product">
          <json-ld-type-picker
            slot="editor"
            .value=${this._schemaType}
            @change=${p(this, i, z)}
          ></json-ld-type-picker>
        </umb-property-layout>
      </uui-box>
    `;
};
A = function(e) {
  return this._mappings.find((t) => t.jsonLdTerm === e);
};
J = function() {
  const e = /* @__PURE__ */ new Set(), t = (s, n) => {
    for (const a of s) {
      const d = n ? `${n}.${a.term}` : a.term;
      e.add(d), a.subType && t(Q[a.subType] ?? [], d);
    }
  };
  return t(X[this._schemaType] ?? [], ""), e;
};
q = function(e, t) {
  const s = p(this, i, A).call(this, e);
  if (!t) {
    s && o(this, c)?.removeMapping(s.id);
    return;
  }
  s ? o(this, c)?.upsertMapping({ ...s, propertyAlias: t }) : o(this, c)?.addMapping({ jsonLdTerm: e, propertyAlias: t });
};
I = function(e) {
  p(this, i, q).call(this, e.detail.term, e.detail.alias);
};
R = function() {
  const e = o(this, i, J), t = o(this, i, k).filter((s) => s.jsonLdTerm && !e.has(s.jsonLdTerm));
  return r`
      <uui-box headline="${this._schemaType ? `${this._schemaType} Properties` : "Property Mappings"}">
        ${m(
    !this._schemaType,
    () => r`<p class="empty-state">Choose a schema type above to map its properties.</p>`,
    () => r`
            <p class="description">
              Choose the Umbraco property that supplies each schema.org property.
              <span class="required-star">*</span> = required or strongly recommended by Google.
              Pick <em>Custom…</em> to type a free-form value or alias.
            </p>
            <schema-mapping-grid
              .schemaType=${this._schemaType}
              .mappings=${this._mappings}
              .propertyTypes=${this._propertyTypes}
              @term-alias-change=${p(this, i, I)}
            ></schema-mapping-grid>
          `
  )}

        ${m(
    t.length > 0,
    () => r`
            <h4 class="other-heading">Other mappings</h4>
            <p class="description">These keys aren't part of the selected schema type.</p>
            <uui-table class="mapping-table">
              <uui-table-head>
                <uui-table-head-cell>JSON-LD Key</uui-table-head-cell>
                <uui-table-head-cell>Property</uui-table-head-cell>
                <uui-table-head-cell></uui-table-head-cell>
              </uui-table-head>
              ${W(
      t,
      (s) => s.id,
      (s) => r`
                  <json-ld-mapping-row
                    .mapping=${s}
                    .availablePropertyTypes=${this._propertyTypes}
                    .schemaTerms=${[...e]}
                    .depth=${p(this, i, E).call(this, s.jsonLdTerm)}
                    @mapping-change=${p(this, i, C)}
                    @mapping-remove=${p(this, i, M)}
                  ></json-ld-mapping-row>
                `
    )}
            </uui-table>
          `
  )}

        ${m(
    this._mappings.length > 0,
    () => r`
            <div class="row-actions">
              <uui-button look="secondary" color="danger" label="Clear all mappings" @click=${p(this, i, N)}>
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
  B`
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
        font-size: 0.875em;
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
        font-size: 0.875em;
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
        font-size: 0.875em;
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
        font-size: 0.875em;
        color: var(--uui-color-text-alt);
      }

      .sub-type-badge {
        font-size: 0.875em;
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
        font-size: 0.875em;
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
  h()
], l.prototype, "_enabled", 2);
u([
  h()
], l.prototype, "_entries", 2);
u([
  h()
], l.prototype, "_activeEntryId", 2);
u([
  h()
], l.prototype, "_schemaType", 2);
u([
  h()
], l.prototype, "_mappings", 2);
u([
  h()
], l.prototype, "_propertyTypes", 2);
u([
  h()
], l.prototype, "_source", 2);
u([
  h()
], l.prototype, "_default", 2);
u([
  h()
], l.prototype, "_contentTypeName", 2);
u([
  h()
], l.prototype, "_resetError", 2);
u([
  h()
], l.prototype, "_documentUnique", 2);
u([
  h()
], l.prototype, "_pageUrl", 2);
u([
  h()
], l.prototype, "_sampleValues", 2);
u([
  h()
], l.prototype, "_sampleSource", 2);
l = u([
  G("json-ld-mapping-workspace-view")
], l);
const ce = l;
export {
  l as JsonLdMappingWorkspaceViewElement,
  ce as default
};
//# sourceMappingURL=json-ld-mapping-workspace-view.element-CxgF4cJl.js.map
