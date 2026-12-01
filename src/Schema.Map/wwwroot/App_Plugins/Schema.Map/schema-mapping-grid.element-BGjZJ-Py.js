import { a as D, S as R, d as oe, i as j, e as k, f as ne } from "./bundle.manifests-BQ4x4ME7.js";
import { css as C, property as m, customElement as P, html as p, when as b, state as U, repeat as J } from "@umbraco-cms/backoffice/external/lit";
import { UmbLitElement as M } from "@umbraco-cms/backoffice/lit-element";
import { UUITextStyles as le } from "@umbraco-cms/backoffice/external/uui";
function pe(e, t, a = {}, s = !1) {
  const i = /* @__PURE__ */ new Map();
  for (const n of t)
    n.jsonLdTerm && n.propertyAlias && i.set(n.jsonLdTerm, n.propertyAlias);
  return {
    "@context": "https://schema.org",
    "@type": e,
    ...W(R[e] ?? [], "", !0, i, a, s)
  };
}
const ce = "⚠ Missing required value", ue = (e) => /date/i.test(e);
function W(e, t, a, s, i, n) {
  const o = {};
  for (const l of e) {
    const c = t ? `${t}.${l.term}` : l.term, d = a && l.required;
    if (l.subType) {
      const $ = W(D[l.subType] ?? [], c, d, s, i, n);
      Object.keys($).length > 0 && (o[l.term] = { "@type": l.subType, ...$ });
      continue;
    }
    const h = s.get(c), r = i[c];
    r ? o[l.term] = r : c === "url" && !h ? o[l.term] = "{{page URL}}" : h && !n ? o[l.term] = ue(l.term) ? (/* @__PURE__ */ new Date()).toISOString() : `{{${h}}}` : d && (o[l.term] = ce);
  }
  return o;
}
const me = {
  BreadcrumbList: {
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://example.com/" },
      { "@type": "ListItem", position: 2, name: "Current page" }
    ]
  }
};
function Ue(e, t, a, s, i = !1) {
  const n = pe(e, t, a, i);
  if (s.length === 0) return n;
  const { "@context": o, ...l } = n;
  return {
    "@context": o,
    "@graph": [
      l,
      ...s.map((c) => me[c] ?? { "@type": c })
    ]
  };
}
const de = /^\d{4}-\d{2}-\d{2}/, he = /^https?:\/\//i, ve = (e) => /date/i.test(e), fe = (e) => e === "url" || e.endsWith(".url");
function N(e, t, a, s) {
  for (const i of e) {
    const n = t ? `${t}.${i.term}` : i.term, o = a && i.required;
    s.push({ term: n, required: o, container: !!i.subType }), i.subType && N(D[i.subType] ?? [], n, o, s);
  }
}
function qe(e, t, a = {}, s = !1, i = "the sample page") {
  const n = [], o = [];
  if (!e) return { errors: n, warnings: o };
  const l = [];
  N(R[e] ?? [], "", !0, l);
  const c = new Set(l.map((r) => r.term)), d = new Set(l.filter((r) => r.required && !r.container).map((r) => r.term)), h = /* @__PURE__ */ new Map();
  for (const r of t)
    r.jsonLdTerm && h.set(r.jsonLdTerm, [...h.get(r.jsonLdTerm) ?? [], r]);
  for (const r of l) {
    if (!r.required || r.container || r.term === "url") continue;
    (h.get(r.term) ?? []).some((I) => I.propertyAlias) || n.push(`Required property "${r.term}" isn't mapped to a property.`);
  }
  for (const [r, $] of h) {
    if (c.has(r) || o.push(`"${r}" isn't a known ${e} property.`), $.length > 1 && o.push(`"${r}" is mapped more than once.`), $.filter((ie) => ie.propertyAlias).length === 0) {
      o.push(`"${r}" has no property selected, so it won't appear in the output.`);
      continue;
    }
    const T = a[r];
    s && (T ? ve(r) && !de.test(T) ? o.push(`"${r}" should be an ISO 8601 date (e.g. 2026-11-27), but is "${T}".`) : fe(r) && !he.test(T) && o.push(`"${r}" should be an absolute URL (starting https://), but is "${T}".`) : d.has(r) ? n.push(`Required property "${r}" is empty on ${i}.`) : o.push(`"${r}" is mapped but has no value on ${i}, so it's left out.`));
  }
  return { errors: n, warnings: o };
}
var ge = Object.defineProperty, ye = Object.getOwnPropertyDescriptor, B = (e) => {
  throw TypeError(e);
}, G = (e, t, a, s) => {
  for (var i = s > 1 ? void 0 : s ? ye(t, a) : t, n = e.length - 1, o; n >= 0; n--)
    (o = e[n]) && (i = (s ? o(t, a, i) : o(i)) || i);
  return s && i && ge(t, a, i), i;
}, _e = (e, t, a) => t.has(e) || B("Cannot " + a), $e = (e, t, a) => t.has(e) ? B("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, a), be = (e, t, a) => (_e(e, t, "access private method"), a), z, H;
let E = class extends M {
  constructor() {
    super(...arguments), $e(this, z), this.value = "";
  }
  render() {
    return p`
      <uui-select
        .value=${this.value}
        .options=${oe.map((e) => ({
      name: e.label,
      value: e.value,
      selected: e.value === this.value
    }))}
        @change=${be(this, z, H)}
        placeholder="Select a schema.org type…"
      ></uui-select>
    `;
  }
};
z = /* @__PURE__ */ new WeakSet();
H = function(e) {
  const t = e.target;
  this.dispatchEvent(
    new CustomEvent("change", {
      detail: { value: t.value },
      bubbles: !0,
      composed: !0
    })
  );
};
E.styles = [
  C`
      :host {
        display: block;
      }
      uui-select {
        width: 100%;
      }
    `
];
G([
  m({ type: String })
], E.prototype, "value", 2);
E = G([
  P("json-ld-type-picker")
], E);
var we = Object.defineProperty, Te = Object.getOwnPropertyDescriptor, V = (e, t, a, s) => {
  for (var i = s > 1 ? void 0 : s ? Te(t, a) : t, n = e.length - 1, o; n >= 0; n--)
    (o = e[n]) && (i = (s ? o(t, a, i) : o(i)) || i);
  return s && i && we(t, a, i), i;
};
let S = class extends M {
  constructor() {
    super(...arguments), this.result = { errors: [], warnings: [] };
  }
  render() {
    const { errors: e, warnings: t } = this.result, a = e.length > 0, s = a ? "invalid" : t.length > 0 ? "warning" : "valid", i = a ? "icon-wrong" : t.length > 0 ? "icon-alert" : "icon-check", n = a ? `Not valid: ${e.length} ${e.length === 1 ? "issue" : "issues"}` : t.length > 0 ? `Valid, ${t.length} ${t.length === 1 ? "warning" : "warnings"}` : "Valid";
    return p`
      <div class="status ${s}" role="status">
        <uui-icon name=${i}></uui-icon>
        <strong>${n}</strong>
      </div>
      ${b(e.length + t.length > 0, () => p`
        <ul class="messages">
          ${e.map((o) => p`<li class="invalid">${o}</li>`)}
          ${t.map((o) => p`<li class="warning">${o}</li>`)}
        </ul>
      `)}
      <p class="note">
        Checked against Schema.Map's schema.org definitions. For a full check, paste the page's
        output into <a href="https://validator.schema.org/" target="_blank" rel="noopener">validator.schema.org</a>.
      </p>
    `;
  }
};
S.styles = C`
    :host { display: block; margin-bottom: var(--uui-size-space-4); }
    .status { display: flex; align-items: center; gap: var(--uui-size-space-2); }
    .valid { color: var(--uui-color-positive-standalone); }
    .warning { color: var(--uui-color-warning-standalone); }
    .invalid { color: var(--uui-color-danger-standalone); }
    .messages { margin: var(--uui-size-space-2) 0 0; padding-left: var(--uui-size-space-6); }
    .note { margin: var(--uui-size-space-2) 0 0; font-size: 0.85em; color: var(--uui-color-text-alt); }
  `;
V([
  m({ attribute: !1 })
], S.prototype, "result", 2);
S = V([
  P("json-ld-validation-status")
], S);
var xe = Object.defineProperty, Ee = Object.getOwnPropertyDescriptor, Y = (e) => {
  throw TypeError(e);
}, y = (e, t, a, s) => {
  for (var i = s > 1 ? void 0 : s ? Ee(t, a) : t, n = e.length - 1, o; n >= 0; n--)
    (o = e[n]) && (i = (s ? o(t, a, i) : o(i)) || i);
  return s && i && xe(t, a, i), i;
}, F = (e, t, a) => t.has(e) || Y("Cannot " + a), Se = (e, t, a) => (F(e, t, "read from private field"), a ? a.call(e) : t.get(e)), Ce = (e, t, a) => t.has(e) ? Y("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, a), f = (e, t, a) => (F(e, t, "access private method"), a), u, K, Q, X, Z, A, ee, L;
const te = "__custom__";
let v = class extends M {
  constructor() {
    super(...arguments), Ce(this, u), this.availablePropertyTypes = [], this.schemaTerms = [], this.depth = 0, this.isContainer = !1, this._customMode = !1, this._customDraft = "";
  }
  // ── Lifecycle ────────────────────────────────────────────────────────────
  firstUpdated() {
    const e = this.mapping?.propertyAlias;
    e && this.availablePropertyTypes.length > 0 && (this.availablePropertyTypes.find((a) => a.alias === e) || j(e) || (this._customMode = !0, this._customDraft = e));
  }
  // ── Render ───────────────────────────────────────────────────────────────
  render() {
    const e = this.mapping.propertyAlias, t = this.depth * 20, a = [
      { name: "Select a property…", value: "", selected: !e && !this._customMode },
      ...this.availablePropertyTypes.map((s) => ({
        name: `${s.name} (${s.alias})`,
        value: s.alias,
        selected: s.alias === e && !this._customMode
      })),
      ...k(this.mapping.jsonLdTerm).map((s) => ({
        name: s.name,
        value: s.alias,
        selected: s.alias === e && !this._customMode
      })),
      { name: "Custom…", value: te, selected: this._customMode }
    ];
    return p`
      <uui-table-row>

        <!-- ── JSON-LD Key column (indented by depth) ── -->
        <uui-table-cell>
          <div class="term-cell" style="padding-left: ${t}px">
            ${this.depth > 0 ? p`<span class="depth-indicator" aria-hidden="true">↳</span>` : ""}
            <datalist id="terms-${this.mapping.id}">
              ${Se(this, u, K).map((s) => p`<option value=${s}></option>`)}
            </datalist>
            <uui-input
              class="term-input"
              .value=${this.mapping.jsonLdTerm}
              list="terms-${this.mapping.id}"
              placeholder="e.g. name"
              @change=${f(this, u, A)}
              @input=${f(this, u, A)}
            ></uui-input>
          </div>
        </uui-table-cell>

        <!-- ── Property column ── -->
        <uui-table-cell>
          ${this.isContainer ? p`<span class="container-label">Mapped via sub-properties below</span>` : p`
              <div class="property-cell">
                <uui-select
                  class="property-select"
                  .options=${a}
                  @change=${f(this, u, Q)}
                ></uui-select>

                ${b(
      this._customMode,
      () => p`
                    <uui-input
                      class="custom-alias-input"
                      .value=${this._customDraft}
                      placeholder="Custom value…"
                      @input=${f(this, u, X)}
                      @change=${f(this, u, Z)}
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
            @click=${f(this, u, ee)}
          >
            <uui-icon name="icon-trash"></uui-icon>
          </uui-button>
        </uui-table-cell>

      </uui-table-row>
    `;
  }
};
u = /* @__PURE__ */ new WeakSet();
K = function() {
  return this.schemaTerms.length > 0 ? this.schemaTerms : ne;
};
Q = function(e) {
  const t = e.target.value;
  if (t === te) {
    this._customMode = !0, this._customDraft = "";
    return;
  }
  this._customMode = !1, t && f(this, u, L).call(this, { ...this.mapping, propertyAlias: t });
};
X = function(e) {
  this._customDraft = e.target.value;
};
Z = function(e) {
  const t = e.target.value.trim();
  t && f(this, u, L).call(this, { ...this.mapping, propertyAlias: t });
};
A = function(e) {
  f(this, u, L).call(this, { ...this.mapping, jsonLdTerm: e.target.value });
};
ee = function() {
  this.dispatchEvent(
    new CustomEvent("mapping-remove", {
      detail: { id: this.mapping.id },
      bubbles: !0,
      composed: !0
    })
  );
};
L = function(e) {
  this.dispatchEvent(
    new CustomEvent("mapping-change", {
      detail: { mapping: e },
      bubbles: !0,
      composed: !0
    })
  );
};
v.styles = [
  C`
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
y([
  m({ attribute: !1 })
], v.prototype, "mapping", 2);
y([
  m({ attribute: !1 })
], v.prototype, "availablePropertyTypes", 2);
y([
  m({ attribute: !1 })
], v.prototype, "schemaTerms", 2);
y([
  m({ type: Number })
], v.prototype, "depth", 2);
y([
  m({ type: Boolean })
], v.prototype, "isContainer", 2);
y([
  U()
], v.prototype, "_customMode", 2);
y([
  U()
], v.prototype, "_customDraft", 2);
v = y([
  P("json-ld-mapping-row")
], v);
var Pe = Object.defineProperty, Me = Object.getOwnPropertyDescriptor, se = (e) => {
  throw TypeError(e);
}, w = (e, t, a, s) => {
  for (var i = s > 1 ? void 0 : s ? Me(t, a) : t, n = e.length - 1, o; n >= 0; n--)
    (o = e[n]) && (i = (s ? o(t, a, i) : o(i)) || i);
  return s && i && Pe(t, a, i), i;
}, Le = (e, t, a) => t.has(e) || se("Cannot " + a), ze = (e, t, a) => t.has(e) ? se("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, a), x = (e, t, a) => (Le(e, t, "access private method"), a), _, q, ae, O;
const re = "__custom__";
let g = class extends M {
  constructor() {
    super(...arguments), ze(this, _), this.schemaType = "", this.mappings = [], this.propertyTypes = [], this.suggestions = {}, this._customTerms = /* @__PURE__ */ new Set();
  }
  render() {
    const e = R[this.schemaType] ?? [];
    return p`
      <div class="schema-props-grid">
        ${J(e, (t) => t.term, (t) => x(this, _, O).call(this, t, 0, ""))}
      </div>
    `;
  }
};
_ = /* @__PURE__ */ new WeakSet();
q = function(e, t) {
  this.dispatchEvent(
    new CustomEvent("term-alias-change", {
      detail: { term: e, alias: t },
      bubbles: !0,
      composed: !0
    })
  );
};
ae = function(e, t) {
  const a = t.target.value;
  if (a === re) {
    this._customTerms = new Set(this._customTerms).add(e);
    return;
  }
  const s = new Set(this._customTerms);
  s.delete(e), this._customTerms = s, x(this, _, q).call(this, e, a);
};
O = function(e, t, a) {
  const s = a ? `${a}.${e.term}` : e.term, i = e.subType ? D[e.subType] ?? [] : [], n = this.mappings.find((r) => r.jsonLdTerm === s)?.propertyAlias ?? "", o = n ? void 0 : this.suggestions[s], l = n || o?.propertyAlias || "", c = this.propertyTypes.some((r) => r.alias === l) || j(l), d = this._customTerms.has(s) || !!l && !c, h = [
    { name: "Not mapped", value: "", selected: !l && !d },
    ...this.propertyTypes.map((r) => ({
      name: `${r.name} (${r.alias})`,
      value: r.alias,
      selected: r.alias === l && !d
    })),
    ...k(s).map((r) => ({
      name: r.name,
      value: r.alias,
      selected: r.alias === l && !d
    })),
    { name: "Custom…", value: re, selected: d }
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
            ${s}
          </span>
          <span class="schema-prop-label">${e.label}</span>
          <span class="schema-prop-desc">${e.description}</span>
          ${e.subType ? p`<span class="sub-type-badge">${e.subType}</span>` : ""}
        </div>
        <div class="schema-prop-actions">
          ${e.subType ? p`<span class="container-label">Mapped via sub-properties</span>` : p`
                <uui-select
                  class="prop-select"
                  label="Property for ${s}"
                  .options=${h}
                  @change=${(r) => x(this, _, ae).call(this, s, r)}
                ></uui-select>
                ${b(
    !l && /\.(width|height)$/.test(s) && this.mappings.some((r) => r.jsonLdTerm === s.replace(/\.(width|height)$/, ".url") && r.propertyAlias),
    () => p`<span class="suggested-badge">Uses the image's size automatically</span>`
  )}
                ${b(
    s === "url" && !l,
    () => p`<span class="suggested-badge">Uses the page's URL automatically</span>`
  )}
                ${b(
    o,
    () => p`
                    <span class="suggested-badge">
                      Suggested · ${Math.round(o.confidence * 100)}% · not applied yet
                    </span>
                  `
  )}
                ${b(
    d,
    () => p`
                    <uui-input
                      class="prop-custom"
                      .value=${c ? "" : l}
                      placeholder="Custom value…"
                      label="Custom value for ${s}"
                      @change=${(r) => x(this, _, q).call(this, s, r.target.value.trim())}
                    ></uui-input>
                  `
  )}
              `}
        </div>
      </div>

      ${J(i, (r) => `${s}.${r.term}`, (r) => x(this, _, O).call(this, r, t + 1, s))}
    `;
};
g.styles = [
  le,
  C`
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
w([
  m({ attribute: !1 })
], g.prototype, "schemaType", 2);
w([
  m({ attribute: !1 })
], g.prototype, "mappings", 2);
w([
  m({ attribute: !1 })
], g.prototype, "propertyTypes", 2);
w([
  m({ attribute: !1 })
], g.prototype, "suggestions", 2);
w([
  U()
], g.prototype, "_customTerms", 2);
g = w([
  P("schema-mapping-grid")
], g);
export {
  Ue as b,
  qe as v
};
//# sourceMappingURL=schema-mapping-grid.element-BGjZJ-Py.js.map
