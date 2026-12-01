import { a as I, S as j, d as ce, i as B, e as J, f as ue } from "./bundle.manifests-BktxVuE5.js";
import { css as L, property as h, customElement as P, html as c, when as f, state as M, repeat as N } from "@umbraco-cms/backoffice/external/lit";
import { UmbLitElement as A } from "@umbraco-cms/backoffice/lit-element";
import { UUITextStyles as de } from "@umbraco-cms/backoffice/external/uui";
import { umbHttpClient as me } from "@umbraco-cms/backoffice/http-client";
function he(e, t, s = {}, a = !1) {
  const i = /* @__PURE__ */ new Map();
  for (const r of t)
    r.jsonLdTerm && r.propertyAlias && i.set(r.jsonLdTerm, r.propertyAlias);
  return {
    "@context": "https://schema.org",
    "@type": e,
    ...H(j[e] ?? [], "", !0, i, s, a)
  };
}
const ge = "⚠ Missing required value", fe = (e) => /date/i.test(e);
function H(e, t, s, a, i, r) {
  const o = {};
  for (const l of e) {
    const u = t ? `${t}.${l.term}` : l.term, b = s && l.required;
    if (l.subType && a.get(u)?.startsWith("@ref:")) {
      o[l.term] = { "@id": `{{link to ${l.subType} page}}` };
      continue;
    }
    if (l.subType) {
      const p = H(I[l.subType] ?? [], u, b, a, i, r);
      Object.keys(p).length > 0 && (o[l.term] = { "@type": l.subType, ...p });
      continue;
    }
    const d = a.get(u), n = i[u];
    n ? o[l.term] = n : u === "url" && !d ? o[l.term] = "{{page URL}}" : u === "inLanguage" ? o[l.term] = "{{culture}}" : d && !r ? o[l.term] = fe(l.term) ? (/* @__PURE__ */ new Date()).toISOString() : `{{${d}}}` : b && (o[l.term] = ge);
  }
  return o;
}
const ve = {
  BreadcrumbList: {
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://example.com/" },
      { "@type": "ListItem", position: 2, name: "Current page" }
    ]
  }
};
function Je(e, t, s, a, i = !1) {
  const r = he(e, t, s, i);
  if (a.length === 0) return r;
  const { "@context": o, ...l } = r;
  return {
    "@context": o,
    "@graph": [
      l,
      ...a.map((u) => ve[u] ?? { "@type": u })
    ]
  };
}
const ye = /^\d{4}-\d{2}-\d{2}/, $e = /^https?:\/\//i, _e = (e) => /date/i.test(e), be = (e) => e === "url" || e.endsWith(".url");
function G(e, t, s, a) {
  for (const i of e) {
    const r = t ? `${t}.${i.term}` : i.term, o = s && i.required;
    a.push({ term: r, required: o, container: !!i.subType }), i.subType && G(I[i.subType] ?? [], r, o, a);
  }
}
function Ne(e, t, s = {}, a = !1, i = "the sample page") {
  const r = [], o = [];
  if (!e) return { errors: r, warnings: o };
  const l = [];
  G(j[e] ?? [], "", !0, l);
  const u = new Set(l.map((n) => n.term)), b = new Set(l.filter((n) => n.required && !n.container).map((n) => n.term)), d = /* @__PURE__ */ new Map();
  for (const n of t)
    n.jsonLdTerm && d.set(n.jsonLdTerm, [...d.get(n.jsonLdTerm) ?? [], n]);
  for (const n of l) {
    if (!n.required || n.container || n.term === "url") continue;
    (d.get(n.term) ?? []).some((W) => W.propertyAlias) || r.push(`Required property "${n.term}" isn't mapped to a property.`);
  }
  for (const [n, p] of d) {
    if (u.has(n) || o.push(`"${n}" isn't a known ${e} property.`), p.length > 1 && o.push(`"${n}" is mapped more than once.`), p.some((D) => D.propertyAlias?.startsWith("@ref:"))) continue;
    if (p.filter((D) => D.propertyAlias).length === 0) {
      o.push(`"${n}" has no property selected, so it won't appear in the output.`);
      continue;
    }
    const E = s[n];
    a && (E ? _e(n) && !ye.test(E) ? o.push(`"${n}" should be an ISO 8601 date (e.g. 2026-11-27), but is "${E}".`) : be(n) && !$e.test(E) && o.push(`"${n}" should be an absolute URL (starting https://), but is "${E}".`) : b.has(n) ? r.push(`Required property "${n}" is empty on ${i}.`) : o.push(`"${n}" is mapped but has no value on ${i}, so it's left out.`));
  }
  return { errors: r, warnings: o };
}
var we = Object.defineProperty, Te = Object.getOwnPropertyDescriptor, F = (e) => {
  throw TypeError(e);
}, V = (e, t, s, a) => {
  for (var i = a > 1 ? void 0 : a ? Te(t, s) : t, r = e.length - 1, o; r >= 0; r--)
    (o = e[r]) && (i = (a ? o(t, s, i) : o(i)) || i);
  return a && i && we(t, s, i), i;
}, Ee = (e, t, s) => t.has(e) || F("Cannot " + s), Ce = (e, t, s) => t.has(e) ? F("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, s), xe = (e, t, s) => (Ee(e, t, "access private method"), s), R, Y;
let x = class extends A {
  constructor() {
    super(...arguments), Ce(this, R), this.value = "";
  }
  render() {
    return c`
      <uui-select
        .value=${this.value}
        .options=${ce.map((e) => ({
      name: e.label,
      value: e.value,
      selected: e.value === this.value
    }))}
        @change=${xe(this, R, Y)}
        placeholder="Select a schema.org type…"
      ></uui-select>
    `;
  }
};
R = /* @__PURE__ */ new WeakSet();
Y = function(e) {
  const t = e.target;
  this.dispatchEvent(
    new CustomEvent("change", {
      detail: { value: t.value },
      bubbles: !0,
      composed: !0
    })
  );
};
x.styles = [
  L`
      :host {
        display: block;
      }
      uui-select {
        width: 100%;
      }
    `
];
V([
  h({ type: String })
], x.prototype, "value", 2);
x = V([
  P("json-ld-type-picker")
], x);
var Se = Object.defineProperty, Le = Object.getOwnPropertyDescriptor, X = (e, t, s, a) => {
  for (var i = a > 1 ? void 0 : a ? Le(t, s) : t, r = e.length - 1, o; r >= 0; r--)
    (o = e[r]) && (i = (a ? o(t, s, i) : o(i)) || i);
  return a && i && Se(t, s, i), i;
};
let S = class extends A {
  constructor() {
    super(...arguments), this.result = { errors: [], warnings: [] };
  }
  render() {
    const { errors: e, warnings: t } = this.result, s = e.length > 0, a = s ? "invalid" : t.length > 0 ? "warning" : "valid", i = s ? "icon-wrong" : t.length > 0 ? "icon-alert" : "icon-check", r = s ? `Not valid: ${e.length} ${e.length === 1 ? "issue" : "issues"}` : t.length > 0 ? `Valid, ${t.length} ${t.length === 1 ? "warning" : "warnings"}` : "Valid";
    return c`
      <div class="status ${a}" role="status">
        <uui-icon name=${i}></uui-icon>
        <strong>${r}</strong>
      </div>
      ${f(e.length + t.length > 0, () => c`
        <ul class="messages">
          ${e.map((o) => c`<li class="invalid">${o}</li>`)}
          ${t.map((o) => c`<li class="warning">${o}</li>`)}
        </ul>
      `)}
    `;
  }
};
S.styles = L`
    :host { display: block; margin-bottom: var(--uui-size-space-4); }
    .status { display: flex; align-items: center; gap: var(--uui-size-space-2); }
    .valid { color: var(--uui-color-positive-standalone); }
    .warning { color: var(--uui-color-warning-standalone); }
    .invalid { color: var(--uui-color-danger-standalone); }
    .messages { margin: var(--uui-size-space-2) 0 0; padding-left: var(--uui-size-space-6); }
  `;
X([
  h({ attribute: !1 })
], S.prototype, "result", 2);
S = X([
  P("json-ld-validation-status")
], S);
var Pe = Object.defineProperty, Me = Object.getOwnPropertyDescriptor, K = (e) => {
  throw TypeError(e);
}, _ = (e, t, s, a) => {
  for (var i = a > 1 ? void 0 : a ? Me(t, s) : t, r = e.length - 1, o; r >= 0; r--)
    (o = e[r]) && (i = (a ? o(t, s, i) : o(i)) || i);
  return a && i && Pe(t, s, i), i;
}, Q = (e, t, s) => t.has(e) || K("Cannot " + s), Ae = (e, t, s) => (Q(e, t, "read from private field"), s ? s.call(e) : t.get(e)), Oe = (e, t, s) => t.has(e) ? K("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, s), v = (e, t, s) => (Q(e, t, "access private method"), s), m, Z, ee, te, se, k, ae, O;
const ie = "__custom__";
let g = class extends A {
  constructor() {
    super(...arguments), Oe(this, m), this.availablePropertyTypes = [], this.schemaTerms = [], this.depth = 0, this.isContainer = !1, this._customMode = !1, this._customDraft = "";
  }
  firstUpdated() {
    const e = this.mapping?.propertyAlias;
    e && this.availablePropertyTypes.length > 0 && (this.availablePropertyTypes.find((s) => s.alias === e) || B(e) || (this._customMode = !0, this._customDraft = e));
  }
  render() {
    const e = this.mapping.propertyAlias, t = this.depth * 20, s = [
      { name: "Select a property…", value: "", selected: !e && !this._customMode },
      ...this.availablePropertyTypes.map((a) => ({
        name: `${a.name} (${a.alias})`,
        value: a.alias,
        selected: a.alias === e && !this._customMode
      })),
      ...J(this.mapping.jsonLdTerm).map((a) => ({
        name: a.name,
        value: a.alias,
        selected: a.alias === e && !this._customMode
      })),
      { name: "Custom…", value: ie, selected: this._customMode }
    ];
    return c`
      <uui-table-row>

        <!-- ── JSON-LD Key column (indented by depth) ── -->
        <uui-table-cell>
          <div class="term-cell" style="padding-left: ${t}px">
            ${this.depth > 0 ? c`<span class="depth-indicator" aria-hidden="true">↳</span>` : ""}
            <datalist id="terms-${this.mapping.id}">
              ${Ae(this, m, Z).map((a) => c`<option value=${a}></option>`)}
            </datalist>
            <uui-input
              class="term-input"
              .value=${this.mapping.jsonLdTerm}
              list="terms-${this.mapping.id}"
              placeholder="e.g. name"
              @change=${v(this, m, k)}
              @input=${v(this, m, k)}
            ></uui-input>
          </div>
        </uui-table-cell>

        <!-- ── Property column ── -->
        <uui-table-cell>
          ${this.isContainer ? c`<span class="container-label">Mapped via sub-properties below</span>` : c`
              <div class="property-cell">
                <uui-select
                  class="property-select"
                  .options=${s}
                  @change=${v(this, m, ee)}
                ></uui-select>

                ${f(
      this._customMode,
      () => c`
                    <uui-input
                      class="custom-alias-input"
                      .value=${this._customDraft}
                      placeholder="Custom value…"
                      @input=${v(this, m, te)}
                      @change=${v(this, m, se)}
                    ></uui-input>
                  `
    )}
              </div>
            `}
        </uui-table-cell>

        <!-- ── Remove ── -->
        <uui-table-cell class="action-cell">
          <uui-button
            look="secondary"
            color="danger"
            compact
            label="Remove mapping"
            @click=${v(this, m, ae)}
          >
            <uui-icon name="icon-trash"></uui-icon>
          </uui-button>
        </uui-table-cell>

      </uui-table-row>
    `;
  }
};
m = /* @__PURE__ */ new WeakSet();
Z = function() {
  return this.schemaTerms.length > 0 ? this.schemaTerms : ue;
};
ee = function(e) {
  const t = e.target.value;
  if (t === ie) {
    this._customMode = !0, this._customDraft = "";
    return;
  }
  this._customMode = !1, t && v(this, m, O).call(this, { ...this.mapping, propertyAlias: t });
};
te = function(e) {
  this._customDraft = e.target.value;
};
se = function(e) {
  const t = e.target.value.trim();
  t && v(this, m, O).call(this, { ...this.mapping, propertyAlias: t });
};
k = function(e) {
  v(this, m, O).call(this, { ...this.mapping, jsonLdTerm: e.target.value });
};
ae = function() {
  this.dispatchEvent(
    new CustomEvent("mapping-remove", {
      detail: { id: this.mapping.id },
      bubbles: !0,
      composed: !0
    })
  );
};
O = function(e) {
  this.dispatchEvent(
    new CustomEvent("mapping-change", {
      detail: { mapping: e },
      bubbles: !0,
      composed: !0
    })
  );
};
g.styles = [
  L`
      :host {
        display: contents;
      }

      .term-cell {
        display: flex;
        align-items: center;
        gap: var(--uui-size-space-2);
      }

      .depth-indicator {
        color: var(--uui-color-text-alt);
        font-size: 0.9em;
        flex-shrink: 0;
        user-select: none;
      }

      .term-input {
        flex: 1;
        font-family: var(--uui-font-monospace, monospace);
        font-size: 0.85em;
      }

      .property-cell {
        display: flex;
        flex-direction: column;
        gap: var(--uui-size-space-2);
        width: 100%;
      }

      .property-select,
      .custom-alias-input {
        width: 100%;
      }

      .container-label {
        font-size: 0.8em;
        color: var(--uui-color-text-alt);
        font-style: italic;
      }

      .action-cell {
        text-align: center;
      }
    `
];
_([
  h({ attribute: !1 })
], g.prototype, "mapping", 2);
_([
  h({ attribute: !1 })
], g.prototype, "availablePropertyTypes", 2);
_([
  h({ attribute: !1 })
], g.prototype, "schemaTerms", 2);
_([
  h({ type: Number })
], g.prototype, "depth", 2);
_([
  h({ type: Boolean })
], g.prototype, "isContainer", 2);
_([
  M()
], g.prototype, "_customMode", 2);
_([
  M()
], g.prototype, "_customDraft", 2);
g = _([
  P("json-ld-mapping-row")
], g);
var ze = Object.defineProperty, De = Object.getOwnPropertyDescriptor, re = (e) => {
  throw TypeError(e);
}, T = (e, t, s, a) => {
  for (var i = a > 1 ? void 0 : a ? De(t, s) : t, r = e.length - 1, o; r >= 0; r--)
    (o = e[r]) && (i = (a ? o(t, s, i) : o(i)) || i);
  return a && i && ze(t, s, i), i;
}, Ue = (e, t, s) => t.has(e) || re("Cannot " + s), Re = (e, t, s) => t.has(e) ? re("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, s), w = (e, t, s) => (Ue(e, t, "access private method"), s), y, z, oe, ne, q;
const le = "__custom__", C = "@ref:", pe = {
  Organization: "Organization,LocalBusiness",
  Person: "Person"
}, U = /* @__PURE__ */ new Map();
function ke(e) {
  let t = U.get(e);
  return t || (t = me.get({
    url: `/umbraco/Schema.Map/api/v1/references?types=${encodeURIComponent(e)}`,
    security: [{ type: "http", scheme: "bearer" }]
  }).then(({ data: s, response: a }) => a.ok && Array.isArray(s) ? s : []).catch(() => []), U.set(e, t), setTimeout(() => U.delete(e), 3e4)), t;
}
let $ = class extends A {
  constructor() {
    super(...arguments), Re(this, y), this.schemaType = "", this.mappings = [], this.propertyTypes = [], this.suggestions = {}, this._candidates = {}, this._customTerms = /* @__PURE__ */ new Set();
  }
  connectedCallback() {
    super.connectedCallback();
    for (const [e, t] of Object.entries(pe))
      ke(t).then((s) => {
        this._candidates = { ...this._candidates, [e]: s };
      });
  }
  render() {
    const e = j[this.schemaType] ?? [];
    return c`
      <div class="schema-props-grid">
        ${N(e, (t) => t.term, (t) => w(this, y, q).call(this, t, 0, ""))}
      </div>
    `;
  }
};
y = /* @__PURE__ */ new WeakSet();
z = function(e, t) {
  this.dispatchEvent(
    new CustomEvent("term-alias-change", {
      detail: { term: e, alias: t },
      bubbles: !0,
      composed: !0
    })
  );
};
oe = function(e, t) {
  const s = t.target.value;
  if (s === le) {
    this._customTerms = new Set(this._customTerms).add(e);
    return;
  }
  const a = new Set(this._customTerms);
  a.delete(e), this._customTerms = a, w(this, y, z).call(this, e, s);
};
ne = function(e, t, s) {
  const a = this._candidates[e.subType ?? ""] ?? [];
  if (!(e.subType in pe))
    return c`<span class="container-label">Mapped via sub-properties</span>`;
  const i = [
    { name: "Define here (sub-properties below)", value: "", selected: !s },
    ...a.map((r) => ({
      name: `Link to: ${r.name} (${r.schemaType})`,
      value: `${C}${r.key}`,
      selected: `${C}${r.key}` === s
    })),
    // A saved link to a page that's no longer listed (unpublished, schema off) stays visible.
    ...s && !a.some((r) => `${C}${r.key}` === s) ? [{ name: "Link to: (page not found)", value: s, selected: !0 }] : []
  ];
  return c`
      <uui-select
        class="prop-select"
        label="Source for ${t}"
        .options=${i}
        @change=${(r) => w(this, y, z).call(this, t, r.target.value)}
      ></uui-select>
      ${f(s, () => c`<span class="suggested-badge">Output as an @id link; the page's schema is added to the graph</span>`)}
    `;
};
q = function(e, t, s) {
  const a = s ? `${s}.${e.term}` : e.term, i = e.subType ? I[e.subType] ?? [] : [], r = this.mappings.find((p) => p.jsonLdTerm === a)?.propertyAlias ?? "", o = r ? void 0 : this.suggestions[a], l = r || o?.propertyAlias || "", u = r.startsWith(C) ? r : "", b = this.propertyTypes.some((p) => p.alias === l) || B(l), d = this._customTerms.has(a) || !!l && !b, n = [
    { name: "Not mapped", value: "", selected: !l && !d },
    ...this.propertyTypes.map((p) => ({
      name: `${p.name} (${p.alias})`,
      value: p.alias,
      selected: p.alias === l && !d
    })),
    ...J(a).map((p) => ({
      name: p.name,
      value: p.alias,
      selected: p.alias === l && !d
    })),
    { name: "Custom…", value: le, selected: d }
  ];
  return c`
      <div
        class="schema-prop-row ${e.required ? "is-required" : ""}"
        style="padding-left: calc(var(--uui-size-space-4) + ${t * 20}px)"
      >
        <div class="schema-prop-info">
          ${t > 0 ? c`<span class="depth-indicator" aria-hidden="true">↳</span>` : ""}
          <span class="schema-prop-term">
            ${e.required ? c`<span class="required-star" title="Required / strongly recommended by Google">*</span>` : ""}
            ${a}
          </span>
          <span class="schema-prop-label">${e.label}</span>
          <span class="schema-prop-desc">${e.description}</span>
          ${e.subType ? c`<span class="sub-type-badge">${e.subType}</span>` : ""}
        </div>
        <div class="schema-prop-actions">
          ${e.subType ? w(this, y, ne).call(this, e, a, u) : c`
                ${f(
    a !== "inLanguage",
    () => c`
                    <uui-select
                      class="prop-select"
                      label="Property for ${a}"
                      .options=${n}
                      @change=${(p) => w(this, y, oe).call(this, a, p)}
                    ></uui-select>
                  `
  )}
                ${f(
    !l && /\.(width|height)$/.test(a) && this.mappings.some((p) => p.jsonLdTerm === a.replace(/\.(width|height)$/, ".url") && p.propertyAlias),
    () => c`<span class="suggested-badge">Uses the image's size automatically</span>`
  )}
                ${f(
    a === "url" && !l,
    () => c`<span class="suggested-badge">Uses the page's URL automatically</span>`
  )}
                ${f(
    a === "inLanguage",
    () => c`<span class="suggested-badge">Uses the page's culture automatically</span>`
  )}
                ${f(
    o,
    () => c`
                    <span class="suggested-badge">
                      Suggested · ${Math.round(o.confidence * 100)}% · not applied yet
                    </span>
                  `
  )}
                ${f(
    d,
    () => c`
                    <uui-input
                      class="prop-custom"
                      .value=${b ? "" : l}
                      placeholder="Custom value…"
                      label="Custom value for ${a}"
                      @change=${(p) => w(this, y, z).call(this, a, p.target.value.trim())}
                    ></uui-input>
                  `
  )}
              `}
        </div>
      </div>

      ${N(u ? [] : i, (p) => `${a}.${p.term}`, (p) => w(this, y, q).call(this, p, t + 1, a))}
    `;
};
$.styles = [
  de,
  L`
      :host { display: block; }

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

      .schema-prop-info {
        flex: 1;
        display: flex;
        flex-wrap: wrap;
        align-items: baseline;
        gap: var(--uui-size-space-2) var(--uui-size-space-3);
      }

      .schema-prop-actions {
        display: flex;
        flex-direction: column;
        gap: var(--uui-size-space-2);
        width: 280px;
        flex-shrink: 0;
      }

      .prop-select,
      .prop-custom { width: 100%; }

      .depth-indicator { color: var(--uui-color-text-alt); font-size: 0.9em; flex-shrink: 0; }

      .schema-prop-term {
        font-family: var(--uui-font-monospace, monospace);
        font-size: 0.85em;
        white-space: nowrap;
      }

      .schema-prop-label { font-size: 0.875em; font-weight: 600; white-space: nowrap; }
      .schema-prop-desc { font-size: 0.8em; color: var(--uui-color-text-alt); }

      .container-label { font-size: 0.8em; color: var(--uui-color-text-alt); font-style: italic; }

      .suggested-badge { font-size: 0.75em; color: var(--uui-color-warning-standalone); }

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

      .required-star { color: var(--uui-color-danger); font-weight: 700; margin-right: 2px; }
    `
];
T([
  h({ attribute: !1 })
], $.prototype, "schemaType", 2);
T([
  h({ attribute: !1 })
], $.prototype, "mappings", 2);
T([
  h({ attribute: !1 })
], $.prototype, "propertyTypes", 2);
T([
  h({ attribute: !1 })
], $.prototype, "suggestions", 2);
T([
  M()
], $.prototype, "_candidates", 2);
T([
  M()
], $.prototype, "_customTerms", 2);
$ = T([
  P("schema-mapping-grid")
], $);
export {
  Je as b,
  Ne as v
};
//# sourceMappingURL=schema-mapping-grid.element-CAXttEMl.js.map
