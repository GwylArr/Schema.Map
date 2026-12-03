import { a as J, S as H, e as _e, i as Y, f as X, g as be } from "./bundle.manifests-bdmnw8_P.js";
import { css as P, property as m, customElement as L, html as p, when as v, state as A, repeat as V } from "@umbraco-cms/backoffice/external/lit";
import { UmbLitElement as M } from "@umbraco-cms/backoffice/lit-element";
import { UUITextStyles as K } from "@umbraco-cms/backoffice/external/uui";
import { umbHttpClient as $e } from "@umbraco-cms/backoffice/http-client";
function we(e, t, s = {}, a = !1) {
  const i = /* @__PURE__ */ new Map();
  for (const r of t)
    r.jsonLdTerm && r.propertyAlias && i.set(r.jsonLdTerm, r.propertyAlias);
  return {
    "@context": "https://schema.org",
    "@type": e,
    ...Q(H[e] ?? [], "", !0, i, s, a)
  };
}
const Te = "⚠ Missing required value", Ee = (e) => /date/i.test(e);
function Q(e, t, s, a, i, r) {
  const n = {};
  for (const l of e) {
    const u = t ? `${t}.${l.term}` : l.term, w = s && l.required;
    if (l.subType && a.get(u)?.startsWith("@ref:")) {
      n[l.term] = { "@id": `{{link to ${l.subType} page}}` };
      continue;
    }
    if (l.subType) {
      const c = Q(J[l.subType] ?? [], u, w, a, i, r);
      Object.keys(c).length > 0 && (n[l.term] = { "@type": l.subType, ...c });
      continue;
    }
    const d = a.get(u), o = i[u];
    o ? n[l.term] = o : u === "url" && !d ? n[l.term] = "{{page URL}}" : u === "inLanguage" ? n[l.term] = "{{culture}}" : d && !r ? n[l.term] = Ee(l.term) ? (/* @__PURE__ */ new Date()).toISOString() : `{{${d}}}` : w && (n[l.term] = Te);
  }
  return n;
}
const Ce = {
  BreadcrumbList: {
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://example.com/" },
      { "@type": "ListItem", position: 2, name: "Current page" }
    ]
  }
};
function tt(e, t, s, a, i = !1) {
  const r = we(e, t, s, i);
  if (a.length === 0) return r;
  const { "@context": n, ...l } = r;
  return {
    "@context": n,
    "@graph": [
      l,
      ...a.map((u) => Ce[u] ?? { "@type": u })
    ]
  };
}
const xe = /^\d{4}-\d{2}-\d{2}/, Se = /^https?:\/\//i, Pe = (e) => /date/i.test(e), Le = (e) => e === "url" || e.endsWith(".url");
function Z(e, t, s, a) {
  for (const i of e) {
    const r = t ? `${t}.${i.term}` : i.term, n = s && i.required;
    a.push({ term: r, required: n, container: !!i.subType }), i.subType && Z(J[i.subType] ?? [], r, n, a);
  }
}
function st(e, t, s = {}, a = !1, i = "the sample page") {
  const r = [], n = [];
  if (!e) return { errors: r, warnings: n };
  const l = [];
  Z(H[e] ?? [], "", !0, l);
  const u = new Set(l.map((o) => o.term)), w = new Set(l.filter((o) => o.required && !o.container).map((o) => o.term)), d = /* @__PURE__ */ new Map();
  for (const o of t)
    o.jsonLdTerm && d.set(o.jsonLdTerm, [...d.get(o.jsonLdTerm) ?? [], o]);
  for (const o of l) {
    if (!o.required || o.container || o.term === "url") continue;
    (d.get(o.term) ?? []).some((F) => F.propertyAlias) || r.push(`Required property "${o.term}" isn't mapped to a property.`);
  }
  for (const [o, c] of d) {
    if (u.has(o) || n.push(`"${o}" isn't a known ${e} property.`), c.length > 1 && n.push(`"${o}" is mapped more than once.`), c.some((R) => R.propertyAlias?.startsWith("@ref:"))) continue;
    if (c.filter((R) => R.propertyAlias).length === 0) {
      n.push(`"${o}" has no property selected, so it won't appear in the output.`);
      continue;
    }
    const E = s[o];
    a && (E ? Pe(o) && !xe.test(E) ? n.push(`"${o}" should be an ISO 8601 date (e.g. 2026-11-27), but is "${E}".`) : Le(o) && !Se.test(E) && n.push(`"${o}" should be an absolute URL (starting https://), but is "${E}".`) : w.has(o) ? r.push(`Required property "${o}" is empty on ${i}.`) : n.push(`"${o}" is mapped but has no value on ${i}, so it's left out.`));
  }
  return { errors: r, warnings: n };
}
var Ae = Object.defineProperty, Me = Object.getOwnPropertyDescriptor, ee = (e) => {
  throw TypeError(e);
}, te = (e, t, s, a) => {
  for (var i = a > 1 ? void 0 : a ? Me(t, s) : t, r = e.length - 1, n; r >= 0; r--)
    (n = e[r]) && (i = (a ? n(t, s, i) : n(i)) || i);
  return a && i && Ae(t, s, i), i;
}, Oe = (e, t, s) => t.has(e) || ee("Cannot " + s), ze = (e, t, s) => t.has(e) ? ee("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, s), De = (e, t, s) => (Oe(e, t, "access private method"), s), W, se;
let z = class extends M {
  constructor() {
    super(...arguments), ze(this, W), this.value = "";
  }
  render() {
    return p`
      <uui-select
        .value=${this.value}
        .options=${_e.map((e) => ({
      name: e.label,
      value: e.value,
      selected: e.value === this.value
    }))}
        @change=${De(this, W, se)}
        placeholder="Select a schema.org type…"
      ></uui-select>
    `;
  }
};
W = /* @__PURE__ */ new WeakSet();
se = function(e) {
  const t = e.target;
  this.dispatchEvent(
    new CustomEvent("change", {
      detail: { value: t.value },
      bubbles: !0,
      composed: !0
    })
  );
};
z.styles = [
  P`
      :host {
        display: block;
      }
      uui-select {
        width: 100%;
      }
    `
];
te([
  m({ type: String })
], z.prototype, "value", 2);
z = te([
  L("json-ld-type-picker")
], z);
var Ue = Object.defineProperty, Ie = Object.getOwnPropertyDescriptor, ae = (e, t, s, a) => {
  for (var i = a > 1 ? void 0 : a ? Ie(t, s) : t, r = e.length - 1, n; r >= 0; r--)
    (n = e[r]) && (i = (a ? n(t, s, i) : n(i)) || i);
  return a && i && Ue(t, s, i), i;
};
let D = class extends M {
  constructor() {
    super(...arguments), this.result = { errors: [], warnings: [] };
  }
  render() {
    const { errors: e, warnings: t } = this.result, s = e.length > 0, a = s ? "invalid" : t.length > 0 ? "warning" : "valid", i = s ? "icon-wrong" : t.length > 0 ? "icon-alert" : "icon-check", r = s ? `Not valid: ${e.length} ${e.length === 1 ? "issue" : "issues"}` : t.length > 0 ? `Valid, ${t.length} ${t.length === 1 ? "warning" : "warnings"}` : "Valid";
    return p`
      <div class="status ${a}" role="status">
        <uui-icon name=${i}></uui-icon>
        <strong>${r}</strong>
      </div>
      ${v(e.length + t.length > 0, () => p`
        <ul class="messages">
          ${e.map((n) => p`<li class="invalid">${n}</li>`)}
          ${t.map((n) => p`<li class="warning">${n}</li>`)}
        </ul>
      `)}
    `;
  }
};
D.styles = P`
    :host { display: block; margin-bottom: var(--uui-size-space-4); }
    .status { display: flex; align-items: center; gap: var(--uui-size-space-2); }
    .valid { color: var(--uui-color-positive-standalone); }
    .warning { color: var(--uui-color-warning-standalone); }
    .invalid { color: var(--uui-color-danger-standalone); }
    .messages { margin: var(--uui-size-space-2) 0 0; padding-left: var(--uui-size-space-6); }
  `;
ae([
  m({ attribute: !1 })
], D.prototype, "result", 2);
D = ae([
  L("json-ld-validation-status")
], D);
var Re = Object.defineProperty, ke = Object.getOwnPropertyDescriptor, ie = (e) => {
  throw TypeError(e);
}, b = (e, t, s, a) => {
  for (var i = a > 1 ? void 0 : a ? ke(t, s) : t, r = e.length - 1, n; r >= 0; r--)
    (n = e[r]) && (i = (a ? n(t, s, i) : n(i)) || i);
  return a && i && Re(t, s, i), i;
}, re = (e, t, s) => t.has(e) || ie("Cannot " + s), qe = (e, t, s) => (re(e, t, "read from private field"), s ? s.call(e) : t.get(e)), je = (e, t, s) => t.has(e) ? ie("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, s), y = (e, t, s) => (re(e, t, "access private method"), s), h, ne, oe, le, ce, N, pe, U;
const ue = "__custom__";
let f = class extends M {
  constructor() {
    super(...arguments), je(this, h), this.availablePropertyTypes = [], this.schemaTerms = [], this.depth = 0, this.isContainer = !1, this._customMode = !1, this._customDraft = "";
  }
  firstUpdated() {
    const e = this.mapping?.propertyAlias;
    e && this.availablePropertyTypes.length > 0 && (this.availablePropertyTypes.find((s) => s.alias === e) || Y(e) || (this._customMode = !0, this._customDraft = e));
  }
  render() {
    const e = this.mapping.propertyAlias, t = this.depth * 20, s = [
      { name: "Select a property…", value: "", selected: !e && !this._customMode },
      ...this.availablePropertyTypes.map((a) => ({
        name: `${a.name} (${a.alias})`,
        value: a.alias,
        selected: a.alias === e && !this._customMode
      })),
      ...X(this.mapping.jsonLdTerm).map((a) => ({
        name: a.name,
        value: a.alias,
        selected: a.alias === e && !this._customMode
      })),
      { name: "Custom…", value: ue, selected: this._customMode }
    ];
    return p`
      <uui-table-row>

        <!-- ── JSON-LD Key column (indented by depth) ── -->
        <uui-table-cell>
          <div class="term-cell" style="padding-left: ${t}px">
            ${this.depth > 0 ? p`<span class="depth-indicator" aria-hidden="true">↳</span>` : ""}
            <datalist id="terms-${this.mapping.id}">
              ${qe(this, h, ne).map((a) => p`<option value=${a}></option>`)}
            </datalist>
            <uui-input
              class="term-input"
              .value=${this.mapping.jsonLdTerm}
              list="terms-${this.mapping.id}"
              placeholder="e.g. name"
              @change=${y(this, h, N)}
              @input=${y(this, h, N)}
            ></uui-input>
          </div>
        </uui-table-cell>

        <!-- ── Property column ── -->
        <uui-table-cell>
          ${this.isContainer ? p`<span class="container-label">Mapped via sub-properties below</span>` : p`
              <div class="property-cell">
                <uui-select
                  class="property-select"
                  .options=${s}
                  @change=${y(this, h, oe)}
                ></uui-select>

                ${v(
      this._customMode,
      () => p`
                    <uui-input
                      class="custom-alias-input"
                      .value=${this._customDraft}
                      placeholder="Custom value…"
                      @input=${y(this, h, le)}
                      @change=${y(this, h, ce)}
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
            @click=${y(this, h, pe)}
          >
            <uui-icon name="icon-trash"></uui-icon>
          </uui-button>
        </uui-table-cell>

      </uui-table-row>
    `;
  }
};
h = /* @__PURE__ */ new WeakSet();
ne = function() {
  return this.schemaTerms.length > 0 ? this.schemaTerms : be;
};
oe = function(e) {
  const t = e.target.value;
  if (t === ue) {
    this._customMode = !0, this._customDraft = "";
    return;
  }
  this._customMode = !1, t && y(this, h, U).call(this, { ...this.mapping, propertyAlias: t });
};
le = function(e) {
  this._customDraft = e.target.value;
};
ce = function(e) {
  const t = e.target.value.trim();
  t && y(this, h, U).call(this, { ...this.mapping, propertyAlias: t });
};
N = function(e) {
  y(this, h, U).call(this, { ...this.mapping, jsonLdTerm: e.target.value });
};
pe = function() {
  this.dispatchEvent(
    new CustomEvent("mapping-remove", {
      detail: { id: this.mapping.id },
      bubbles: !0,
      composed: !0
    })
  );
};
U = function(e) {
  this.dispatchEvent(
    new CustomEvent("mapping-change", {
      detail: { mapping: e },
      bubbles: !0,
      composed: !0
    })
  );
};
f.styles = [
  P`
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
        font-size: 0.875em;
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
        font-size: 0.875em;
        color: var(--uui-color-text-alt);
        font-style: italic;
      }

      .action-cell {
        text-align: center;
      }
    `
];
b([
  m({ attribute: !1 })
], f.prototype, "mapping", 2);
b([
  m({ attribute: !1 })
], f.prototype, "availablePropertyTypes", 2);
b([
  m({ attribute: !1 })
], f.prototype, "schemaTerms", 2);
b([
  m({ type: Number })
], f.prototype, "depth", 2);
b([
  m({ type: Boolean })
], f.prototype, "isContainer", 2);
b([
  A()
], f.prototype, "_customMode", 2);
b([
  A()
], f.prototype, "_customDraft", 2);
f = b([
  L("json-ld-mapping-row")
], f);
var We = Object.defineProperty, Ne = Object.getOwnPropertyDescriptor, de = (e) => {
  throw TypeError(e);
}, $ = (e, t, s, a) => {
  for (var i = a > 1 ? void 0 : a ? Ne(t, s) : t, r = e.length - 1, n; r >= 0; r--)
    (n = e[r]) && (i = (a ? n(t, s, i) : n(i)) || i);
  return a && i && We(t, s, i), i;
}, Be = (e, t, s) => t.has(e) || de("Cannot " + s), Je = (e, t, s) => t.has(e) ? de("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, s), T = (e, t, s) => (Be(e, t, "access private method"), s), _, I, me, he, B;
const ve = "__custom__", x = "__none__", fe = "@ref:", k = (e) => `${fe}${e.key}:${e.schemaType}`, ge = {
  Organization: "Organization,LocalBusiness",
  Person: "Person"
}, q = /* @__PURE__ */ new Map();
function He(e) {
  let t = q.get(e);
  return t || (t = $e.get({
    url: `/umbraco/Schema.Map/api/v1/references?types=${encodeURIComponent(e)}`,
    security: [{ type: "http", scheme: "bearer" }]
  }).then(({ data: s, response: a }) => a.ok && Array.isArray(s) ? s : []).catch(() => []), q.set(e, t), setTimeout(() => q.delete(e), 3e4)), t;
}
let g = class extends M {
  constructor() {
    super(...arguments), Je(this, _), this.schemaType = "", this.mappings = [], this.propertyTypes = [], this.suggestions = {}, this._candidates = {}, this._dismissedTerms = /* @__PURE__ */ new Set(), this._customTerms = /* @__PURE__ */ new Set();
  }
  connectedCallback() {
    super.connectedCallback();
    for (const [e, t] of Object.entries(ge))
      He(t).then((s) => {
        this._candidates = { ...this._candidates, [e]: s };
      });
  }
  willUpdate(e) {
    e.has("schemaType") && this._dismissedTerms.size > 0 && (this._dismissedTerms = /* @__PURE__ */ new Set());
  }
  render() {
    const e = H[this.schemaType] ?? [];
    return p`
      <div class="schema-props-grid">
        ${V(e, (t) => t.term, (t) => T(this, _, B).call(this, t, 0, ""))}
      </div>
    `;
  }
};
_ = /* @__PURE__ */ new WeakSet();
I = function(e, t) {
  this.dispatchEvent(
    new CustomEvent("term-alias-change", {
      detail: { term: e, alias: t },
      bubbles: !0,
      composed: !0
    })
  );
};
me = function(e, t) {
  const s = t.target.value;
  if (s === ve) {
    this._customTerms = new Set(this._customTerms).add(e);
    return;
  }
  const a = new Set(this._customTerms);
  a.delete(e), this._customTerms = a, s === x && (this._dismissedTerms = new Set(this._dismissedTerms).add(e)), T(this, _, I).call(this, e, s === x ? "" : s);
};
he = function(e, t, s) {
  const a = this._candidates[e.subType ?? ""] ?? [];
  if (!(e.subType in ge))
    return p`<span class="container-label">Mapped via sub-properties</span>`;
  const i = [
    { name: "Define here (sub-properties below)", value: x, selected: !s },
    ...a.map((r) => ({
      name: `Link to: ${r.name} (${r.schemaType})`,
      value: k(r),
      selected: k(r) === s
    })),
    // A saved link to a page that's no longer listed (unpublished, schema off) stays visible.
    ...s && !a.some((r) => k(r) === s) ? [{ name: "Link to: (page not found)", value: s, selected: !0 }] : []
  ];
  return p`
      <uui-select
        class="prop-select"
        label="Source for ${t}"
        .options=${i}
        @change=${(r) => {
    const n = r.target.value;
    T(this, _, I).call(this, t, n === x ? "" : n);
  }}
      ></uui-select>
      ${v(s, () => p`<span class="suggested-badge">Output as an @id link; the page's schema is added to the graph</span>`)}
    `;
};
B = function(e, t, s) {
  const a = s ? `${s}.${e.term}` : e.term, i = e.subType ? J[e.subType] ?? [] : [], r = this.mappings.find((c) => c.jsonLdTerm === a)?.propertyAlias ?? "", n = !r && !this._dismissedTerms.has(a) ? this.suggestions[a] : void 0, l = r || n?.propertyAlias || "", u = r.startsWith(fe) ? r : "", w = this.propertyTypes.some((c) => c.alias === l) || Y(l), d = this._customTerms.has(a) || !!l && !w, o = [
    { name: "Not mapped", value: x, selected: !l && !d },
    ...this.propertyTypes.map((c) => ({
      name: `${c.name} (${c.alias})`,
      value: c.alias,
      selected: c.alias === l && !d
    })),
    ...X(a).map((c) => ({
      name: c.name,
      value: c.alias,
      selected: c.alias === l && !d
    })),
    { name: "Custom…", value: ve, selected: d }
  ];
  return p`
      <div
        class="schema-prop-row ${e.required ? "is-required" : ""}"
        style="padding-left: calc(var(--uui-size-space-4) + ${t * 20}px)"
      >
        <div class="schema-prop-info">
          ${t > 0 ? p`<span class="depth-indicator" aria-hidden="true">↳</span>` : ""}
          <span class="schema-prop-term">
            ${e.required ? p`<span class="required-star" title="Required / strongly recommended by Google">*</span>` : ""}
            ${a}
          </span>
          <span class="schema-prop-label">${e.label}</span>
          <span class="schema-prop-desc">${e.description}</span>
          ${e.subType ? p`<span class="sub-type-badge">${e.subType}</span>` : ""}
        </div>
        <div class="schema-prop-actions">
          ${e.subType ? T(this, _, he).call(this, e, a, u) : p`
                ${v(
    a !== "inLanguage",
    () => p`
                    <uui-select
                      class="prop-select"
                      label="Property for ${a}"
                      .options=${o}
                      @change=${(c) => T(this, _, me).call(this, a, c)}
                    ></uui-select>
                  `
  )}
                ${v(
    !l && /\.(width|height)$/.test(a) && this.mappings.some((c) => c.jsonLdTerm === a.replace(/\.(width|height)$/, ".url") && c.propertyAlias),
    () => p`<span class="suggested-badge">Uses the image's size automatically</span>`
  )}
                ${v(
    a === "url" && !l,
    () => p`<span class="suggested-badge">Uses the page's URL automatically</span>`
  )}
                ${v(
    a === "inLanguage",
    () => p`<span class="suggested-badge">Uses the page's culture automatically</span>`
  )}
                ${v(
    n,
    () => p`
                    <span class="suggested-badge">
                      <uui-icon name="icon-wand"></uui-icon>
                      Suggested · ${Math.round(n.confidence * 100)}% · not applied yet
                    </span>
                  `
  )}
                ${v(
    d,
    () => p`
                    <uui-input
                      class="prop-custom"
                      .value=${w ? "" : l}
                      placeholder="Custom value…"
                      label="Custom value for ${a}"
                      @change=${(c) => T(this, _, I).call(this, a, c.target.value.trim())}
                    ></uui-input>
                  `
  )}
              `}
        </div>
      </div>

      ${V(u ? [] : i, (c) => `${a}.${c.term}`, (c) => T(this, _, B).call(this, c, t + 1, a))}
    `;
};
g.styles = [
  K,
  P`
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
        font-size: 0.875em;
        white-space: nowrap;
      }

      .schema-prop-label { font-size: 0.875em; font-weight: 600; white-space: nowrap; }
      .schema-prop-desc { font-size: 0.875em; color: var(--uui-color-text-alt); }

      .container-label { font-size: 0.875em; color: var(--uui-color-text-alt); font-style: italic; }

      .suggested-badge { font-size: 0.875em; color: var(--uui-color-text-alt); }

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

      .required-star { color: var(--uui-color-danger); font-weight: 700; margin-right: 2px; }
    `
];
$([
  m({ attribute: !1 })
], g.prototype, "schemaType", 2);
$([
  m({ attribute: !1 })
], g.prototype, "mappings", 2);
$([
  m({ attribute: !1 })
], g.prototype, "propertyTypes", 2);
$([
  m({ attribute: !1 })
], g.prototype, "suggestions", 2);
$([
  A()
], g.prototype, "_candidates", 2);
$([
  A()
], g.prototype, "_dismissedTerms", 2);
$([
  A()
], g.prototype, "_customTerms", 2);
g = $([
  L("schema-mapping-grid")
], g);
var Ve = Object.defineProperty, Ge = Object.getOwnPropertyDescriptor, ye = (e) => {
  throw TypeError(e);
}, G = (e, t, s, a) => {
  for (var i = a > 1 ? void 0 : a ? Ge(t, s) : t, r = e.length - 1, n; r >= 0; r--)
    (n = e[r]) && (i = (a ? n(t, s, i) : n(i)) || i);
  return a && i && Ve(t, s, i), i;
}, Fe = (e, t, s) => t.has(e) || ye("Cannot " + s), Ye = (e, t, s) => t.has(e) ? ye("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, s), j = (e, t, s) => (Fe(e, t, "access private method"), s), C, O;
let S = class extends M {
  constructor() {
    super(...arguments), Ye(this, C), this.entries = [], this.activeId = "";
  }
  render() {
    const e = this.entries.find((t) => t.id === this.activeId);
    return p`
      <div class="bar">
        <span class="label">Schemas</span>
        ${V(
      this.entries,
      (t) => t.id,
      (t) => p`
            <uui-button
              compact
              look=${t.id === this.activeId ? "primary" : "secondary"}
              label=${t.schemaType || "New schema"}
              @click=${() => j(this, C, O).call(this, "entry-select", t.id)}
            >
              ${t.schemaType || "New schema"}
            </uui-button>
          `
    )}
        <uui-button compact look="outline" label="Add schema" @click=${() => j(this, C, O).call(this, "entry-add")}>
          <uui-icon name="icon-add"></uui-icon> Add schema
        </uui-button>
        ${v(
      e && (this.entries.length > 1 || e.schemaType),
      () => p`
            <uui-button
              compact
              look="secondary"
              color="danger"
              label="Remove ${e.schemaType || "schema"}"
              @click=${() => j(this, C, O).call(this, "entry-remove", e.id)}
            >
              <uui-icon name="icon-trash"></uui-icon> Remove
            </uui-button>
          `
    )}
      </div>
    `;
  }
};
C = /* @__PURE__ */ new WeakSet();
O = function(e, t) {
  this.dispatchEvent(new CustomEvent(e, { detail: { id: t }, bubbles: !0, composed: !0 }));
};
S.styles = [
  K,
  P`
      .bar { display: flex; flex-wrap: wrap; align-items: center; gap: var(--uui-size-space-2); }
      .label { font-weight: 700; margin-right: var(--uui-size-space-2); }
    `
];
G([
  m({ attribute: !1 })
], S.prototype, "entries", 2);
G([
  m({ attribute: !1 })
], S.prototype, "activeId", 2);
S = G([
  L("schema-entries-bar")
], S);
export {
  tt as b,
  st as v
};
//# sourceMappingURL=schema-entries-bar.element-BF81YauJ.js.map
