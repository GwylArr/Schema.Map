import { when as f, html as o, nothing as w, repeat as se, css as ie, state as d, customElement as ae } from "@umbraco-cms/backoffice/external/lit";
import { UUITextStyles as re } from "@umbraco-cms/backoffice/external/uui";
import { UmbLitElement as oe } from "@umbraco-cms/backoffice/lit-element";
import { umbHttpClient as ne } from "@umbraco-cms/backoffice/http-client";
import { J as pe, N as v, S as le, a as ce } from "./bundle.manifests-BLXakNJN.js";
import { b as ue, v as he, a as de } from "./schema-entries-bar.element-Riz88o_D.js";
var me = Object.defineProperty, fe = Object.getOwnPropertyDescriptor, A = (e) => {
  throw TypeError(e);
}, h = (e, t, s, p) => {
  for (var a = p > 1 ? void 0 : p ? fe(t, s) : t, l = e.length - 1, g; l >= 0; l--)
    (g = e[l]) && (a = (p ? g(t, s, a) : g(a)) || a);
  return p && a && me(t, s, a), a;
}, E = (e, t, s) => t.has(e) || A("Cannot " + s), r = (e, t, s) => (E(e, t, "read from private field"), s ? s.call(e) : t.get(e)), T = (e, t, s) => t.has(e) ? A("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, s), z = (e, t, s, p) => (E(e, t, "write to private field"), t.set(e, s), s), n = (e, t, s) => (E(e, t, "access private method"), s), ge = (e, t, s, p) => ({
  set _(a) {
    z(e, t, a);
  },
  get _() {
    return r(e, t, p);
  }
}), c, b, _, i, y, M, L, O, P, j, N, U, I, D, R, C, J, q, W, x, B, V, k, S, G, H, F, Y, K, X, Q, Z, ee, te;
let u = class extends oe {
  constructor() {
    super(), T(this, i), T(this, c), this._enabled = !1, this._entries = [], this._activeEntryId = "", this._showAll = !0, this._schemaType = "", this._mappings = [], this._propertyTypes = [], this._blockPropertyOptions = [], this._source = "none", this._contentTypeName = "", this._entrySamples = {}, T(this, b), T(this, _, 0), this.consumeContext(pe, (e) => {
      e && (z(this, c, e), this.observe(e.enabled, (t) => {
        this._enabled = t ?? !1;
      }, "_enabled"), this.observe(e.entries, (t) => {
        this._entries = t ?? [], n(this, i, y).call(this);
      }, "_entries"), this.observe(e.activeEntryId, (t) => {
        this._activeEntryId = t ?? "";
      }, "_activeEntryId"), this.observe(e.schemaType, (t) => {
        this._schemaType = t ?? "";
      }, "_schemaType"), this.observe(e.mappings, (t) => {
        this._mappings = t ?? [], n(this, i, y).call(this);
      }, "_mappings"), this.observe(e.documentUnique, (t) => {
        this._documentUnique = t, n(this, i, y).call(this);
      }, "_documentUnique"), this.observe(e.source, (t) => {
        this._source = t ?? "none";
      }, "_source"), this.observe(e.defaultData, (t) => {
        this._default = t, n(this, i, y).call(this);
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
    super.disconnectedCallback(), clearTimeout(r(this, b));
  }
  render() {
    return o`
      <umb-body-layout>
        <div class="layout">
          ${n(this, i, B).call(this)}
          ${n(this, i, F).call(this)}
          ${f(this._enabled, () => o`
            <uui-box>
              <schema-entries-bar
                .entries=${this._entries}
                .activeId=${this._activeEntryId}
                .allActive=${r(this, i, S)}
                @entry-select=${(e) => {
      this._showAll = !1, r(this, c)?.selectEntry(e.detail.id);
    }}
                @all-select=${() => {
      this._showAll = !0;
    }}
                @entry-add=${() => {
      this._showAll = !1, r(this, c)?.addEntry();
    }}
              ></schema-entries-bar>
              ${n(this, i, J).call(this)}
              <div class="schema-panel">
                ${r(this, i, S) ? n(this, i, G).call(this) : o`
                      ${n(this, i, W).call(this)}
                      ${n(this, i, Y).call(this)}
                      ${f(!!this._schemaType, () => n(this, i, V).call(this))}
                      ${n(this, i, te).call(this)}
                    `}
              </div>
            </uui-box>
          `)}
        </div>
      </umb-body-layout>
    `;
  }
  get _activeSamples() {
    return this._entrySamples[this._activeEntryId] ?? {};
  }
};
c = /* @__PURE__ */ new WeakMap();
b = /* @__PURE__ */ new WeakMap();
_ = /* @__PURE__ */ new WeakMap();
i = /* @__PURE__ */ new WeakSet();
y = function() {
  clearTimeout(r(this, b)), z(this, b, setTimeout(() => n(this, i, M).call(this), 300));
};
M = async function() {
  const e = this._documentUnique;
  if (!e) return;
  const t = ++ge(this, _)._, s = r(this, i, L);
  try {
    const p = await Promise.all(s.map(async (l) => {
      const { data: g, response: m } = await ne.post({
        url: `/umbraco/Schema.Map/api/v1/mappings/${e}/sample-values`,
        body: l.mappings.filter(($) => $.jsonLdTerm && $.propertyAlias && $.propertyAlias !== v),
        security: [{ type: "http", scheme: "bearer" }]
      });
      return { id: l.id, result: m.ok ? g : void 0 };
    }));
    if (t !== r(this, _)) return;
    this._entrySamples = Object.fromEntries(p.map((l) => [l.id, l.result?.values ?? {}]));
    const a = p.find((l) => l.result)?.result;
    this._sampleSource = a?.sourceName ?? void 0, this._pageUrl = a?.pageUrl ?? void 0;
  } catch {
    if (t !== r(this, _)) return;
    this._entrySamples = {}, this._sampleSource = void 0, this._pageUrl = void 0;
  }
};
L = function() {
  const e = this._entries.filter((a) => a.schemaType), t = this._default?.enabled ? this._default.schemas : void 0, s = (a) => a.filter((l) => l.propertyAlias !== v);
  if (this._source !== "override" || !t) return e.map((a) => ({ ...a, mappings: s(a.mappings) }));
  const p = [...t];
  return e.map((a) => {
    const l = p.find((m) => m.schemaType?.toLowerCase() === a.schemaType.toLowerCase());
    if (!l) return { ...a, mappings: s(a.mappings) };
    p.splice(p.indexOf(l), 1);
    const g = new Set(a.mappings.filter((m) => m.propertyAlias).map((m) => m.jsonLdTerm.toLowerCase()));
    return { ...a, mappings: s([...l.mappings.filter((m) => !g.has(m.jsonLdTerm.toLowerCase())), ...a.mappings]) };
  });
};
O = function() {
  return [...this._mappings].sort((e, t) => {
    const s = !e.jsonLdTerm, p = !t.jsonLdTerm;
    if (s !== p) return s ? 1 : -1;
    const a = e.jsonLdTerm.split(".")[0], l = t.jsonLdTerm.split(".")[0];
    return a !== l ? a.localeCompare(l) : e.jsonLdTerm.localeCompare(t.jsonLdTerm);
  });
};
P = function(e) {
  return e.split(".").length - 1;
};
j = function(e) {
  r(this, c)?.setEnabled(e.target.checked);
};
N = function(e) {
  r(this, c)?.setSchemaType(e.detail.value);
};
U = function(e) {
  r(this, c)?.upsertMapping(e.detail.mapping);
};
I = function(e) {
  r(this, c)?.removeMapping(e.detail.id);
};
D = async function() {
  confirm("Discard this page's own settings and use the content type default again?") && await r(this, c)?.resetToDefault();
};
R = function() {
  confirm("Clear all JSON-LD mappings for this content item?") && r(this, c)?.clearMappings();
};
C = function() {
  return (this._default?.schemas ?? []).map((e) => e.schemaType).filter(Boolean);
};
J = function() {
  if (this._source !== "override" || this._default?.enabled === !1) return w;
  const e = new Set(this._entries.map((s) => s.schemaType.toLowerCase())), t = r(this, i, C).filter((s) => !e.has(s.toLowerCase()));
  return t.length === 0 ? w : o`
      <div class="missing-defaults" role="status">
        <uui-icon name="icon-alert"></uui-icon>
        <span>
          The content type default also outputs <strong>${t.join(", ")}</strong>, but this page doesn't,
          because it has its own list of schemas.
        </span>
        ${t.map((s) => o`
          <uui-button compact look="secondary" label="Add ${s}" @click=${() => n(this, i, q).call(this, s)}>
            Add ${s}
          </uui-button>
        `)}
      </div>
    `;
};
q = function(e) {
  r(this, c)?.addEntry(), r(this, c)?.setSchemaType(e);
};
W = function() {
  const e = this._entries.find((s) => s.id === this._activeEntryId), t = !!e && (this._entries.length > 1 || !!e.schemaType);
  return o`
      <div class="panel-header">
        <h3>${this._schemaType || "New schema"}</h3>
        ${f(t, () => o`
          <uui-button
            compact
            look="secondary"
            color="danger"
            label="Remove ${this._schemaType || "schema"}"
            @click=${() => r(this, c)?.removeEntry(this._activeEntryId)}
          >
            <uui-icon name="icon-trash"></uui-icon> Remove
          </uui-button>
        `)}
      </div>
    `;
};
x = function() {
  const e = this._default;
  return e ? e.enabled ? `on, ${e.schemas.map((t) => t.schemaType).filter(Boolean).join(" + ") || "no schema type"}` : "off" : "none set";
};
B = function() {
  const e = this._contentTypeName || "this content type", t = o`<a href="/umbraco/section/schema-map" target="_blank">Schema.Map section</a>`;
  let s = "icon-info", p = "", a = "";
  return this._source === "default" ? (s = "icon-link", p = `Using the default for ${e}`, a = o`These settings come from the ${t} (<strong>${r(this, i, x)}</strong>).
        Change anything below to customise this page; it will then stop following the default.`) : this._source === "override" ? (s = "icon-edit", p = "Customised for this page", a = o`These settings are saved on this page and override the default for ${e}
        (default: <strong>${r(this, i, x)}</strong>, set in the ${t}).
        Changes to the default won't affect this page unless you reset it.`) : (p = `No default set for ${e}`, a = o`Nothing is configured for this content type in the ${t}, so JSON-LD is off
        unless you enable it here.`), o`
      <uui-box>
        <div class="inheritance">
          <uui-icon name=${s}></uui-icon>
          <div class="inheritance-text">
            <strong>${p}</strong>
            <span class="description">${a}</span>
            ${f(this._resetError, () => o`<span class="reset-error">${this._resetError}</span>`)}
          </div>
          ${f(this._source === "override", () => o`
            <uui-button look="secondary" label="Reset to default" @click=${n(this, i, D)}>
              Reset to default
            </uui-button>
          `)}
        </div>
      </uui-box>
    `;
};
V = function() {
  const e = ue(
    this._schemaType,
    r(this, i, k),
    this._activeSamples,
    this._default?.additionalSchemas ?? [],
    !!this._sampleSource
  );
  return o`
      <section class="panel-section">
        <h4>JSON-LD Preview</h4>
        <p class="description">
          An example of the <strong>${this._schemaType}</strong> output for this page.
          ${this._sampleSource ? o`Mapped properties show the page's published content.` : o`This page isn't published yet, so mapped properties show as <code>{{propertyAlias}}</code>.`}
          Optional properties with no value are left out; a mandatory property with no value is flagged.
        </p>
        <json-ld-validation-status
          .result=${he(this._schemaType, r(this, i, k), this._activeSamples, !!this._sampleSource, "this page")}
        ></json-ld-validation-status>
        ${n(this, i, H).call(this)}
        <pre class="example-output"><code>${JSON.stringify(e, null, 2)}</code></pre>
      </section>
    `;
};
k = function() {
  return this._mappings.filter((e) => e.propertyAlias !== v);
};
S = function() {
  return this._showAll && this._entries.filter((e) => e.schemaType).length > 1;
};
G = function() {
  const e = r(this, i, L), t = de(
    e.map((s) => ({ schemaType: s.schemaType, mappings: s.mappings, sampleValues: this._entrySamples[s.id] ?? {} })),
    this._default?.additionalSchemas ?? [],
    !!this._sampleSource,
    this._pageUrl
  );
  return o`
      <section class="panel-section">
        <h3 class="panel-title">All schemas</h3>
        <ul class="schema-list">
          ${this._entries.filter((s) => s.schemaType).map((s) => o`
            <li>
              <uui-icon name="icon-check"></uui-icon>
              <button type="button" class="link" @click=${() => {
    this._showAll = !1, r(this, c)?.selectEntry(s.id);
  }}>
                ${s.schemaType}
              </button>
            </li>
          `)}
          ${(this._default?.additionalSchemas ?? []).map((s) => o`
            <li>
              <uui-icon name="icon-check"></uui-icon>
              <span>${s}</span>
            </li>
          `)}
        </ul>
        <p class="description">
          All ${e.length} schemas together, as they'll render in the page's single
          <code>&lt;script type="application/ld+json"&gt;</code> block.
          ${this._source === "override" && r(this, i, C).length ? o`Terms a schema doesn't set itself are filled in from the content type default.` : w}
        </p>
        <pre class="example-output"><code>${JSON.stringify(t, null, 2)}</code></pre>
      </section>
    `;
};
H = function() {
  const e = this._pageUrl;
  if (!e) return w;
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
F = function() {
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
            @change=${n(this, i, j)}
            label="Enable JSON-LD output"
          ></uui-toggle>
        </div>
      </uui-box>
    `;
};
Y = function() {
  return o`
      <section class="panel-section">
        <h4>Schema.org Type</h4>
        <p class="description">
          Select the schema.org <code>@type</code> that best describes this
          content item.
        </p>
        <umb-property-layout label="Schema type" description="e.g. WebPage, Article, Product">
          <json-ld-type-picker
            slot="editor"
            .value=${this._schemaType}
            @change=${n(this, i, N)}
          ></json-ld-type-picker>
        </umb-property-layout>
      </section>
    `;
};
K = function(e) {
  return this._mappings.find((t) => t.jsonLdTerm === e);
};
X = function() {
  const e = /* @__PURE__ */ new Set(), t = (s, p) => {
    for (const a of s) {
      const l = p ? `${p}.${a.term}` : a.term;
      e.add(l), a.subType && t(ce[a.subType] ?? [], l);
    }
  };
  return t(le[this._schemaType] ?? [], ""), e;
};
Q = function(e, t) {
  const s = n(this, i, K).call(this, e);
  if (!t) {
    n(this, i, Z).call(this, e) ? s ? r(this, c)?.upsertMapping({ ...s, propertyAlias: v }) : r(this, c)?.addMapping({ jsonLdTerm: e, propertyAlias: v }) : s && r(this, c)?.removeMapping(s.id);
    return;
  }
  s ? r(this, c)?.upsertMapping({ ...s, propertyAlias: t }) : r(this, c)?.addMapping({ jsonLdTerm: e, propertyAlias: t });
};
Z = function(e) {
  return !!this._default?.schemas.find((s) => s.schemaType?.toLowerCase() === this._schemaType.toLowerCase())?.mappings.some((s) => s.jsonLdTerm.toLowerCase() === e.toLowerCase() && s.propertyAlias);
};
ee = function(e) {
  n(this, i, Q).call(this, e.detail.term, e.detail.alias);
};
te = function() {
  const e = r(this, i, X), t = r(this, i, O).filter((s) => s.jsonLdTerm && !e.has(s.jsonLdTerm));
  return o`
      <section class="panel-section">
        <h4>${this._schemaType ? `${this._schemaType} Properties` : "Property Mappings"}</h4>
        ${f(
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
              .cleanupOrphans=${this._source !== "default"}
              @term-alias-change=${n(this, i, ee)}
            ></schema-mapping-grid>
          `
  )}

        ${f(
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
              ${se(
      t,
      (s) => s.id,
      (s) => o`
                  <json-ld-mapping-row
                    .mapping=${s}
                    .availablePropertyTypes=${this._propertyTypes}
                    .blockPropertyOptions=${this._blockPropertyOptions}
                    .schemaTerms=${[...e]}
                    .depth=${n(this, i, P).call(this, s.jsonLdTerm)}
                    @mapping-change=${n(this, i, U)}
                    @mapping-remove=${n(this, i, I)}
                  ></json-ld-mapping-row>
                `
    )}
            </uui-table>
          `
  )}

        ${f(
    this._mappings.length > 0,
    () => o`
            <div class="row-actions">
              <uui-button look="secondary" color="danger" label="Clear all mappings" @click=${n(this, i, R)}>
                <uui-icon name="icon-trash"></uui-icon>
                Clear all
              </uui-button>
            </div>
          `
  )}
      </section>
    `;
};
u.styles = [
  re,
  ie`
      :host { display: block; }

      .schema-panel {
        display: flex;
        flex-direction: column;
        gap: var(--uui-size-layout-1);
        padding-top: var(--uui-size-space-5);
      }

      .panel-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: var(--uui-size-space-3);
      }
      .schema-list { list-style: none; margin: 0 0 var(--uui-size-space-4); padding: 0; display: flex; flex-direction: column; gap: var(--uui-size-space-2); }
      .schema-list li { display: flex; align-items: center; gap: var(--uui-size-space-2); }
      .schema-list uui-icon { color: var(--uui-color-positive); }
      .schema-list .link { background: none; border: 0; padding: 0; font: inherit; font-weight: 600; color: var(--uui-color-interactive); cursor: pointer; }
      .schema-list .link:hover { text-decoration: underline; }
      .panel-header h3, .panel-title { margin: 0 0 var(--uui-size-space-3); }
      .panel-header h3 { margin: 0; }

      .panel-section h4 { margin: 0 0 var(--uui-size-space-3); }

      .missing-defaults {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--uui-size-space-3);
        margin-top: var(--uui-size-space-4);
        padding: var(--uui-size-space-3) var(--uui-size-space-4);
        background: var(--uui-color-warning);
        color: var(--uui-color-warning-contrast);
        border-radius: var(--uui-border-radius);
      }
      .missing-defaults span { flex: 1; min-width: 12em; }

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
h([
  d()
], u.prototype, "_enabled", 2);
h([
  d()
], u.prototype, "_entries", 2);
h([
  d()
], u.prototype, "_activeEntryId", 2);
h([
  d()
], u.prototype, "_showAll", 2);
h([
  d()
], u.prototype, "_schemaType", 2);
h([
  d()
], u.prototype, "_mappings", 2);
h([
  d()
], u.prototype, "_propertyTypes", 2);
h([
  d()
], u.prototype, "_blockPropertyOptions", 2);
h([
  d()
], u.prototype, "_source", 2);
h([
  d()
], u.prototype, "_default", 2);
h([
  d()
], u.prototype, "_contentTypeName", 2);
h([
  d()
], u.prototype, "_resetError", 2);
h([
  d()
], u.prototype, "_documentUnique", 2);
h([
  d()
], u.prototype, "_pageUrl", 2);
h([
  d()
], u.prototype, "_entrySamples", 2);
h([
  d()
], u.prototype, "_sampleSource", 2);
u = h([
  ae("json-ld-mapping-workspace-view")
], u);
const $e = u;
export {
  u as JsonLdMappingWorkspaceViewElement,
  $e as default
};
//# sourceMappingURL=json-ld-mapping-workspace-view.element-YSclhWYD.js.map
