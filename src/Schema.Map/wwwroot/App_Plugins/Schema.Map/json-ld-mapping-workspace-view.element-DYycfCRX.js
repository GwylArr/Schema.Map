import { when as m, html as o, nothing as V, repeat as W, css as B, state as h, customElement as G } from "@umbraco-cms/backoffice/external/lit";
import { UUITextStyles as H } from "@umbraco-cms/backoffice/external/uui";
import { UmbLitElement as F } from "@umbraco-cms/backoffice/lit-element";
import { umbHttpClient as Y } from "@umbraco-cms/backoffice/http-client";
import { J as K, S as X, a as Q } from "./bundle.manifests-DBB4jSVF.js";
import { b as Z, v as ee } from "./schema-entries-bar.element-C-nn2xT0.js";
var te = Object.defineProperty, se = Object.getOwnPropertyDescriptor, w = (e) => {
  throw TypeError(e);
}, c = (e, t, s, n) => {
  for (var i = n > 1 ? void 0 : n ? se(t, s) : t, d = e.length - 1, _; d >= 0; d--)
    (_ = e[d]) && (i = (n ? _(t, s, i) : _(i)) || i);
  return n && i && te(t, s, i), i;
}, T = (e, t, s) => t.has(e) || w("Cannot " + s), r = (e, t, s) => (T(e, t, "read from private field"), s ? s.call(e) : t.get(e)), y = (e, t, s) => t.has(e) ? w("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, s), x = (e, t, s, n) => (T(e, t, "write to private field"), t.set(e, s), s), p = (e, t, s) => (T(e, t, "access private method"), s), ie = (e, t, s, n) => ({
  set _(i) {
    x(e, t, i);
  },
  get _() {
    return r(e, t, n);
  }
}), u, g, f, a, b, $, k, E, S, z, C, P, M, L, v, O, N, j, U, D, A, J, q, I, R;
let l = class extends F {
  constructor() {
    super(), y(this, a), y(this, u), this._enabled = !1, this._entries = [], this._activeEntryId = "", this._schemaType = "", this._mappings = [], this._propertyTypes = [], this._blockPropertyOptions = [], this._source = "none", this._contentTypeName = "", this._sampleValues = {}, y(this, g), y(this, f, 0), this.consumeContext(K, (e) => {
      e && (x(this, u, e), this.observe(e.enabled, (t) => {
        this._enabled = t ?? !1;
      }, "_enabled"), this.observe(e.entries, (t) => {
        this._entries = t ?? [];
      }, "_entries"), this.observe(e.activeEntryId, (t) => {
        this._activeEntryId = t ?? "";
      }, "_activeEntryId"), this.observe(e.schemaType, (t) => {
        this._schemaType = t ?? "";
      }, "_schemaType"), this.observe(e.mappings, (t) => {
        this._mappings = t ?? [], p(this, a, b).call(this);
      }, "_mappings"), this.observe(e.documentUnique, (t) => {
        this._documentUnique = t, p(this, a, b).call(this);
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
      }, "_propertyTypes"), this.observe(e.blockPropertyOptions, (t) => {
        this._blockPropertyOptions = t ?? [];
      }, "_blockPropertyOptions"));
    });
  }
  disconnectedCallback() {
    super.disconnectedCallback(), clearTimeout(r(this, g));
  }
  render() {
    return o`
      <umb-body-layout>
        <div class="layout">
          ${p(this, a, O).call(this)}
          ${p(this, a, U).call(this)}
          ${m(this._enabled, () => o`
            <uui-box>
              <schema-entries-bar
                .entries=${this._entries}
                .activeId=${this._activeEntryId}
                @entry-select=${(e) => r(this, u)?.selectEntry(e.detail.id)}
                @entry-add=${() => r(this, u)?.addEntry()}
                @entry-remove=${(e) => r(this, u)?.removeEntry(e.detail.id)}
              ></schema-entries-bar>
            </uui-box>
            ${p(this, a, D).call(this)}
            ${m(!!this._schemaType, () => p(this, a, N).call(this))}
            ${p(this, a, R).call(this)}
          `)}
        </div>
      </umb-body-layout>
    `;
  }
};
u = /* @__PURE__ */ new WeakMap();
g = /* @__PURE__ */ new WeakMap();
f = /* @__PURE__ */ new WeakMap();
a = /* @__PURE__ */ new WeakSet();
b = function() {
  clearTimeout(r(this, g)), x(this, g, setTimeout(() => p(this, a, $).call(this), 300));
};
$ = async function() {
  const e = this._documentUnique;
  if (!e) return;
  const t = ++ie(this, f)._;
  try {
    const { data: s, response: n } = await Y.post({
      url: `/umbraco/Schema.Map/api/v1/mappings/${e}/sample-values`,
      body: this._mappings.filter((d) => d.jsonLdTerm && d.propertyAlias),
      security: [{ type: "http", scheme: "bearer" }]
    });
    if (t !== r(this, f)) return;
    const i = n.ok ? s : void 0;
    this._sampleValues = i?.values ?? {}, this._sampleSource = i?.sourceName ?? void 0, this._pageUrl = i?.pageUrl ?? void 0;
  } catch {
    if (t !== r(this, f)) return;
    this._sampleValues = {}, this._sampleSource = void 0, this._pageUrl = void 0;
  }
};
k = function() {
  return [...this._mappings].sort((e, t) => {
    const s = !e.jsonLdTerm, n = !t.jsonLdTerm;
    if (s !== n) return s ? 1 : -1;
    const i = e.jsonLdTerm.split(".")[0], d = t.jsonLdTerm.split(".")[0];
    return i !== d ? i.localeCompare(d) : e.jsonLdTerm.localeCompare(t.jsonLdTerm);
  });
};
E = function(e) {
  return e.split(".").length - 1;
};
S = function(e) {
  r(this, u)?.setEnabled(e.target.checked);
};
z = function(e) {
  r(this, u)?.setSchemaType(e.detail.value);
};
C = function(e) {
  r(this, u)?.upsertMapping(e.detail.mapping);
};
P = function(e) {
  r(this, u)?.removeMapping(e.detail.id);
};
M = async function() {
  confirm("Discard this page's own settings and use the content type default again?") && await r(this, u)?.resetToDefault();
};
L = function() {
  confirm("Clear all JSON-LD mappings for this content item?") && r(this, u)?.clearMappings();
};
v = function() {
  const e = this._default;
  return e ? e.enabled ? `on, ${e.schemas.map((t) => t.schemaType).filter(Boolean).join(" + ") || "no schema type"}` : "off" : "none set";
};
O = function() {
  const e = this._contentTypeName || "this content type", t = o`<a href="/umbraco/section/schema-map" target="_blank">Schema.Map section</a>`;
  let s = "icon-info", n = "", i = "";
  return this._source === "default" ? (s = "icon-link", n = `Using the default for ${e}`, i = o`These settings come from the ${t} (<strong>${r(this, a, v)}</strong>).
        Change anything below to customise this page; it will then stop following the default.`) : this._source === "override" ? (s = "icon-edit", n = "Customised for this page", i = o`These settings are saved on this page and override the default for ${e}
        (default: <strong>${r(this, a, v)}</strong>, set in the ${t}).
        Changes to the default won't affect this page unless you reset it.`) : (n = `No default set for ${e}`, i = o`Nothing is configured for this content type in the ${t}, so JSON-LD is off
        unless you enable it here.`), o`
      <uui-box>
        <div class="inheritance">
          <uui-icon name=${s}></uui-icon>
          <div class="inheritance-text">
            <strong>${n}</strong>
            <span class="description">${i}</span>
            ${m(this._resetError, () => o`<span class="reset-error">${this._resetError}</span>`)}
          </div>
          ${m(this._source === "override", () => o`
            <uui-button look="secondary" label="Reset to default" @click=${p(this, a, M)}>
              Reset to default
            </uui-button>
          `)}
        </div>
      </uui-box>
    `;
};
N = function() {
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
        ${p(this, a, j).call(this)}
        <pre class="example-output"><code>${JSON.stringify(e, null, 2)}</code></pre>
      </uui-box>
    `;
};
j = function() {
  const e = this._pageUrl;
  if (!e) return V;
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
            @change=${p(this, a, S)}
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
            @change=${p(this, a, z)}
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
    for (const i of s) {
      const d = n ? `${n}.${i.term}` : i.term;
      e.add(d), i.subType && t(Q[i.subType] ?? [], d);
    }
  };
  return t(X[this._schemaType] ?? [], ""), e;
};
q = function(e, t) {
  const s = p(this, a, A).call(this, e);
  if (!t) {
    s && r(this, u)?.removeMapping(s.id);
    return;
  }
  s ? r(this, u)?.upsertMapping({ ...s, propertyAlias: t }) : r(this, u)?.addMapping({ jsonLdTerm: e, propertyAlias: t });
};
I = function(e) {
  p(this, a, q).call(this, e.detail.term, e.detail.alias);
};
R = function() {
  const e = r(this, a, J), t = r(this, a, k).filter((s) => s.jsonLdTerm && !e.has(s.jsonLdTerm));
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
              .blockPropertyOptions=${this._blockPropertyOptions}
              @term-alias-change=${p(this, a, I)}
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
              ${W(
      t,
      (s) => s.id,
      (s) => o`
                  <json-ld-mapping-row
                    .mapping=${s}
                    .availablePropertyTypes=${this._propertyTypes}
                    .blockPropertyOptions=${this._blockPropertyOptions}
                    .schemaTerms=${[...e]}
                    .depth=${p(this, a, E).call(this, s.jsonLdTerm)}
                    @mapping-change=${p(this, a, C)}
                    @mapping-remove=${p(this, a, P)}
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
              <uui-button look="secondary" color="danger" label="Clear all mappings" @click=${p(this, a, L)}>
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
c([
  h()
], l.prototype, "_enabled", 2);
c([
  h()
], l.prototype, "_entries", 2);
c([
  h()
], l.prototype, "_activeEntryId", 2);
c([
  h()
], l.prototype, "_schemaType", 2);
c([
  h()
], l.prototype, "_mappings", 2);
c([
  h()
], l.prototype, "_propertyTypes", 2);
c([
  h()
], l.prototype, "_blockPropertyOptions", 2);
c([
  h()
], l.prototype, "_source", 2);
c([
  h()
], l.prototype, "_default", 2);
c([
  h()
], l.prototype, "_contentTypeName", 2);
c([
  h()
], l.prototype, "_resetError", 2);
c([
  h()
], l.prototype, "_documentUnique", 2);
c([
  h()
], l.prototype, "_pageUrl", 2);
c([
  h()
], l.prototype, "_sampleValues", 2);
c([
  h()
], l.prototype, "_sampleSource", 2);
l = c([
  G("json-ld-mapping-workspace-view")
], l);
const ce = l;
export {
  l as JsonLdMappingWorkspaceViewElement,
  ce as default
};
//# sourceMappingURL=json-ld-mapping-workspace-view.element-DYycfCRX.js.map
