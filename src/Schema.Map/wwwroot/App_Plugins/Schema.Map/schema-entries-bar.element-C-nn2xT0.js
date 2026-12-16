import { a as R, S as W, e as Se, C as ee, i as re, f as oe, g as Ie } from "./bundle.manifests-DBB4jSVF.js";
import { css as L, property as c, customElement as S, html as l, when as m, state as I, query as ze, repeat as k } from "@umbraco-cms/backoffice/external/lit";
import { UmbLitElement as z } from "@umbraco-cms/backoffice/lit-element";
import { UUITextStyles as te } from "@umbraco-cms/backoffice/external/uui";
import { umbHttpClient as Ae } from "@umbraco-cms/backoffice/http-client";
function Me(e, t, s = {}, a = !1) {
  const i = /* @__PURE__ */ new Map();
  for (const o of t)
    o.jsonLdTerm && o.propertyAlias && i.set(o.jsonLdTerm, o.propertyAlias);
  return {
    "@context": "https://schema.org",
    "@type": e,
    ...ne(W[e] ?? [], "", !0, i, s, a)
  };
}
const De = "⚠ Missing required value", Re = (e) => /date/i.test(e);
function ne(e, t, s, a, i, o) {
  const r = {};
  for (const p of e) {
    const u = t ? `${t}.${p.term}` : p.term, P = s && p.required;
    if (p.subType && a.get(u)?.startsWith("@ref:")) {
      r[p.term] = { "@id": `{{link to ${p.subType} page}}` };
      continue;
    }
    if (p.subType) {
      const x = ne(R[p.subType] ?? [], u, P, a, i, o);
      Object.keys(x).length > 0 && (r[p.term] = { "@type": p.subType, ...x });
      continue;
    }
    const v = a.get(u), n = i[u];
    n ? r[p.term] = n : u === "url" && !v ? r[p.term] = "{{page URL}}" : u === "inLanguage" ? r[p.term] = "{{culture}}" : v && !o ? r[p.term] = Re(p.term) ? (/* @__PURE__ */ new Date()).toISOString() : `{{${v}}}` : P && (r[p.term] = De);
  }
  return r;
}
const Ue = {
  BreadcrumbList: {
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://example.com/" },
      { "@type": "ListItem", position: 2, name: "Current page" }
    ]
  }
};
function gt(e, t, s, a, i = !1) {
  const o = Me(e, t, s, i);
  if (a.length === 0) return o;
  const { "@context": r, ...p } = o;
  return {
    "@context": r,
    "@graph": [
      p,
      ...a.map((u) => Ue[u] ?? { "@type": u })
    ]
  };
}
const qe = /^\d{4}-\d{2}-\d{2}/, je = /^https?:\/\//i, Be = (e) => /date/i.test(e), We = (e) => e === "url" || e.endsWith(".url");
function le(e, t, s, a) {
  for (const i of e) {
    const o = t ? `${t}.${i.term}` : i.term, r = s && i.required;
    a.push({ term: o, required: r, container: !!i.subType }), i.subType && le(R[i.subType] ?? [], o, r, a);
  }
}
function bt(e, t, s = {}, a = !1, i = "the sample page") {
  const o = [], r = [];
  if (!e) return { errors: o, warnings: r };
  const p = [];
  le(W[e] ?? [], "", !0, p);
  const u = new Set(p.map((n) => n.term)), P = new Set(p.filter((n) => n.required && !n.container).map((n) => n.term)), v = /* @__PURE__ */ new Map();
  for (const n of t)
    n.jsonLdTerm && v.set(n.jsonLdTerm, [...v.get(n.jsonLdTerm) ?? [], n]);
  for (const n of p) {
    if (!n.required || n.container || n.term === "url") continue;
    (v.get(n.term) ?? []).some((ae) => ae.propertyAlias) || o.push(`Required property "${n.term}" isn't mapped to a property.`);
  }
  for (const [n, x] of v) {
    if (u.has(n) || r.push(`"${n}" isn't a known ${e} property.`), x.length > 1 && r.push(`"${n}" is mapped more than once.`), x.some((G) => G.propertyAlias?.startsWith("@ref:"))) continue;
    if (x.filter((G) => G.propertyAlias).length === 0) {
      r.push(`"${n}" has no property selected, so it won't appear in the output.`);
      continue;
    }
    const A = s[n];
    a && (A ? Be(n) && !qe.test(A) ? r.push(`"${n}" should be an ISO 8601 date (e.g. 2026-11-27), but is "${A}".`) : We(n) && !je.test(A) && r.push(`"${n}" should be an absolute URL (starting https://), but is "${A}".`) : P.has(n) ? o.push(`Required property "${n}" is empty on ${i}.`) : r.push(`"${n}" is mapped but has no value on ${i}, so it's left out.`));
  }
  return { errors: o, warnings: r };
}
var Ne = Object.defineProperty, Ge = Object.getOwnPropertyDescriptor, pe = (e) => {
  throw TypeError(e);
}, ce = (e, t, s, a) => {
  for (var i = a > 1 ? void 0 : a ? Ge(t, s) : t, o = e.length - 1, r; o >= 0; o--)
    (r = e[o]) && (i = (a ? r(t, s, i) : r(i)) || i);
  return a && i && Ne(t, s, i), i;
}, Je = (e, t, s) => t.has(e) || pe("Cannot " + s), Ke = (e, t, s) => t.has(e) ? pe("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, s), He = (e, t, s) => (Je(e, t, "access private method"), s), V, ue;
let j = class extends z {
  constructor() {
    super(...arguments), Ke(this, V), this.value = "";
  }
  render() {
    return l`
      <uui-select
        .value=${this.value}
        .options=${Se.map((e) => ({
      name: e.label,
      value: e.value,
      selected: e.value === this.value
    }))}
        @change=${He(this, V, ue)}
        placeholder="Select a schema.org type…"
      ></uui-select>
    `;
  }
};
V = /* @__PURE__ */ new WeakSet();
ue = function(e) {
  const t = e.target;
  this.dispatchEvent(
    new CustomEvent("change", {
      detail: { value: t.value },
      bubbles: !0,
      composed: !0
    })
  );
};
j.styles = [
  L`
      :host {
        display: block;
      }
      uui-select {
        width: 100%;
      }
    `
];
ce([
  c({ type: String })
], j.prototype, "value", 2);
j = ce([
  S("json-ld-type-picker")
], j);
var Fe = Object.defineProperty, Ve = Object.getOwnPropertyDescriptor, de = (e, t, s, a) => {
  for (var i = a > 1 ? void 0 : a ? Ve(t, s) : t, o = e.length - 1, r; o >= 0; o--)
    (r = e[o]) && (i = (a ? r(t, s, i) : r(i)) || i);
  return a && i && Fe(t, s, i), i;
};
let B = class extends z {
  constructor() {
    super(...arguments), this.result = { errors: [], warnings: [] };
  }
  render() {
    const { errors: e, warnings: t } = this.result, s = e.length > 0, a = s ? "invalid" : t.length > 0 ? "warning" : "valid", i = s ? "icon-wrong" : t.length > 0 ? "icon-alert" : "icon-check", o = s ? `Not valid: ${e.length} ${e.length === 1 ? "issue" : "issues"}` : t.length > 0 ? `Valid, ${t.length} ${t.length === 1 ? "warning" : "warnings"}` : "Valid";
    return l`
      <div class="status ${a}" role="status">
        <uui-icon name=${i}></uui-icon>
        <strong>${o}</strong>
      </div>
      ${m(e.length + t.length > 0, () => l`
        <ul class="messages">
          ${e.map((r) => l`<li class="invalid">${r}</li>`)}
          ${t.map((r) => l`<li class="warning">${r}</li>`)}
        </ul>
      `)}
    `;
  }
};
B.styles = L`
    :host { display: block; margin-bottom: var(--uui-size-space-4); }
    .status { display: flex; align-items: center; gap: var(--uui-size-space-2); }
    .valid { color: var(--uui-color-positive-standalone); }
    .warning { color: var(--uui-color-warning-standalone); }
    .invalid { color: var(--uui-color-danger-standalone); }
    .messages { margin: var(--uui-size-space-2) 0 0; padding-left: var(--uui-size-space-6); }
  `;
de([
  c({ attribute: !1 })
], B.prototype, "result", 2);
B = de([
  S("json-ld-validation-status")
], B);
var Ye = Object.defineProperty, Xe = Object.getOwnPropertyDescriptor, he = (e) => {
  throw TypeError(e);
}, E = (e, t, s, a) => {
  for (var i = a > 1 ? void 0 : a ? Xe(t, s) : t, o = e.length - 1, r; o >= 0; o--)
    (r = e[o]) && (i = (a ? r(t, s, i) : r(i)) || i);
  return a && i && Ye(t, s, i), i;
}, me = (e, t, s) => t.has(e) || he("Cannot " + s), J = (e, t, s) => (me(e, t, "read from private field"), s ? s.call(e) : t.get(e)), Qe = (e, t, s) => t.has(e) ? he("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, s), C = (e, t, s) => (me(e, t, "access private method"), s), f, ve, Y, O, fe;
let $ = class extends z {
  constructor() {
    super(...arguments), Qe(this, f), this.value = "", this.propertyTypes = [], this.blockPropertyOptions = [], this.builtIns = [], this.label = "Select a property…", this._expandedBlockKey = "";
  }
  render() {
    const e = J(this, f, ve);
    return l`
      <uui-button
        id="picker-trigger"
        popovertarget="picker-popover"
        look="outline"
        .label=${J(this, f, Y)}
      >
        <span class="trigger-label">${J(this, f, Y)}</span>
        <span class="trigger-caret" aria-hidden="true">▾</span>
      </uui-button>

      <uui-popover-container id="picker-popover" placement="bottom-start">
        <div class="picker-menu">
          <uui-menu-item
            label="Not mapped"
            .selectable=${!0}
            .selected=${!this.value}
            @click-label=${() => C(this, f, O).call(this, "")}
          ></uui-menu-item>

          <hr class="divider" />

          ${m(
      this.propertyTypes.length > 0,
      () => l`
              <div class="group-label">Content properties</div>
              ${k(
        this.propertyTypes,
        (t) => t.alias,
        (t) => l`
                  <uui-menu-item
                    label="${t.name} (${t.alias})"
                    .selectable=${!0}
                    .selected=${t.alias === this.value}
                    @click-label=${() => C(this, f, O).call(this, t.alias)}
                  ></uui-menu-item>
                `
      )}
            `
    )}

          ${k(
      e,
      (t) => t.gridLabel,
      (t) => l`
              <div class="group-label">${t.gridLabel} (BLOCK GRID - FIRST OCCURRENCE)</div>
              ${k(
        t.blocks,
        (s) => s.blockLabel,
        (s) => {
          const a = `${t.gridLabel}::${s.blockLabel}`;
          return l`
                    <uui-menu-item
                      label=${s.blockLabel}
                      has-children
                      .showChildren=${this._expandedBlockKey === a}
                      @click-label=${() => C(this, f, fe).call(this, a)}
                    >
                      ${k(
            s.properties,
            (i) => i.alias,
            (i) => l`
                          <uui-menu-item
                            label=${i.label}
                            .selectable=${!0}
                            .selected=${i.alias === this.value}
                            @click-label=${() => C(this, f, O).call(this, i.alias)}
                          ></uui-menu-item>
                        `
          )}
                    </uui-menu-item>
                  `;
        }
      )}
            `
    )}

          ${m(
      this.builtIns.length > 0,
      () => l`
              <div class="group-label">Page values</div>
              ${k(
        this.builtIns,
        (t) => t.alias,
        (t) => l`
                  <uui-menu-item
                    label=${t.name}
                    .selectable=${!0}
                    .selected=${t.alias === this.value}
                    @click-label=${() => C(this, f, O).call(this, t.alias)}
                  ></uui-menu-item>
                `
      )}
            `
    )}

          <hr class="divider" />

          <uui-menu-item
            label="Custom…"
            .selectable=${!0}
            @click-label=${() => C(this, f, O).call(this, ee)}
          ></uui-menu-item>
        </div>
      </uui-popover-container>
    `;
  }
};
f = /* @__PURE__ */ new WeakSet();
ve = function() {
  const e = /* @__PURE__ */ new Map();
  for (const t of this.blockPropertyOptions) {
    let s = e.get(t.gridLabel);
    s || e.set(t.gridLabel, s = /* @__PURE__ */ new Map());
    let a = s.get(t.blockLabel);
    a || s.set(t.blockLabel, a = []), a.push(t);
  }
  return [...e].map(([t, s]) => ({
    gridLabel: t,
    blocks: [...s].map(([a, i]) => ({ blockLabel: a, properties: i }))
  }));
};
Y = function() {
  if (!this.value) return this.label;
  const e = this.propertyTypes.find((a) => a.alias === this.value);
  if (e) return `${e.name} (${e.alias})`;
  const t = this.blockPropertyOptions.find((a) => a.alias === this.value);
  if (t) return `${t.blockLabel}: ${t.label}`;
  const s = this.builtIns.find((a) => a.alias === this.value);
  return s ? s.name : this.value;
};
O = function(e) {
  this._popover?.hidePopover(), this.dispatchEvent(new CustomEvent("change", { detail: { value: e }, bubbles: !0, composed: !0 }));
};
fe = function(e) {
  this._expandedBlockKey = this._expandedBlockKey === e ? "" : e;
};
$.styles = [
  te,
  L`
      :host {
        display: block;
      }

      #picker-trigger {
        width: 100%;
      }

      .trigger-label {
        flex: 1;
        text-align: left;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .trigger-caret {
        color: var(--uui-color-text-alt);
        flex-shrink: 0;
      }

      .picker-menu {
        min-width: 280px;
        max-width: 420px;
        max-height: 60vh;
        overflow-y: auto;
        padding: var(--uui-size-space-2);
        background: var(--uui-color-surface);
        border: 1px solid var(--uui-color-border);
        border-radius: var(--uui-border-radius);
        box-shadow: var(--uui-shadow-depth-3);
      }

      .group-label {
        font-size: 0.75em;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.04em;
        color: var(--uui-color-text-alt);
        padding: var(--uui-size-space-3) var(--uui-size-space-3) var(--uui-size-space-1);
      }

      .divider {
        border: none;
        border-top: 1px solid var(--uui-color-divider);
        margin: var(--uui-size-space-2) 0;
      }
    `
];
E([
  c({ attribute: !1 })
], $.prototype, "value", 2);
E([
  c({ attribute: !1 })
], $.prototype, "propertyTypes", 2);
E([
  c({ attribute: !1 })
], $.prototype, "blockPropertyOptions", 2);
E([
  c({ attribute: !1 })
], $.prototype, "builtIns", 2);
E([
  c()
], $.prototype, "label", 2);
E([
  I()
], $.prototype, "_expandedBlockKey", 2);
E([
  ze("#picker-popover")
], $.prototype, "_popover", 2);
$ = E([
  S("property-picker")
], $);
var Ze = Object.defineProperty, et = Object.getOwnPropertyDescriptor, ge = (e) => {
  throw TypeError(e);
}, w = (e, t, s, a) => {
  for (var i = a > 1 ? void 0 : a ? et(t, s) : t, o = e.length - 1, r; o >= 0; o--)
    (r = e[o]) && (i = (a ? r(t, s, i) : r(i)) || i);
  return a && i && Ze(t, s, i), i;
}, be = (e, t, s) => t.has(e) || ge("Cannot " + s), tt = (e, t, s) => (be(e, t, "read from private field"), s ? s.call(e) : t.get(e)), st = (e, t, s) => t.has(e) ? ge("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, s), _ = (e, t, s) => (be(e, t, "access private method"), s), h, ye, $e, _e, we, X, Te, N;
let b = class extends z {
  constructor() {
    super(...arguments), st(this, h), this.availablePropertyTypes = [], this.blockPropertyOptions = [], this.schemaTerms = [], this.depth = 0, this.isContainer = !1, this._customMode = !1, this._customDraft = "";
  }
  firstUpdated() {
    const e = this.mapping?.propertyAlias;
    e && this.availablePropertyTypes.length > 0 && (this.availablePropertyTypes.find((s) => s.alias === e) || this.blockPropertyOptions.find((s) => s.alias === e) || re(e) || (this._customMode = !0, this._customDraft = e));
  }
  render() {
    const e = this.mapping.propertyAlias, t = this.depth * 20;
    return l`
      <uui-table-row>

        <!-- ── JSON-LD Key column (indented by depth) ── -->
        <uui-table-cell>
          <div class="term-cell" style="padding-left: ${t}px">
            ${this.depth > 0 ? l`<span class="depth-indicator" aria-hidden="true">↳</span>` : ""}
            <datalist id="terms-${this.mapping.id}">
              ${tt(this, h, ye).map((s) => l`<option value=${s}></option>`)}
            </datalist>
            <uui-input
              class="term-input"
              .value=${this.mapping.jsonLdTerm}
              list="terms-${this.mapping.id}"
              placeholder="e.g. name"
              @change=${_(this, h, X)}
              @input=${_(this, h, X)}
            ></uui-input>
          </div>
        </uui-table-cell>

        <!-- ── Property column ── -->
        <uui-table-cell>
          ${this.isContainer ? l`<span class="container-label">Mapped via sub-properties below</span>` : l`
              <div class="property-cell">
                <property-picker
                  class="property-select"
                  .value=${this._customMode ? "" : e}
                  .propertyTypes=${this.availablePropertyTypes}
                  .blockPropertyOptions=${this.blockPropertyOptions}
                  .builtIns=${oe(this.mapping.jsonLdTerm)}
                  @change=${_(this, h, $e)}
                ></property-picker>

                ${m(
      this._customMode,
      () => l`
                    <uui-input
                      class="custom-alias-input"
                      .value=${this._customDraft}
                      placeholder="Custom value…"
                      @input=${_(this, h, _e)}
                      @change=${_(this, h, we)}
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
            @click=${_(this, h, Te)}
          >
            <uui-icon name="icon-trash"></uui-icon>
          </uui-button>
        </uui-table-cell>

      </uui-table-row>
    `;
  }
};
h = /* @__PURE__ */ new WeakSet();
ye = function() {
  return this.schemaTerms.length > 0 ? this.schemaTerms : Ie;
};
$e = function(e) {
  const t = e.detail.value;
  if (t === ee) {
    this._customMode = !0, this._customDraft = "";
    return;
  }
  this._customMode = !1, _(this, h, N).call(this, { ...this.mapping, propertyAlias: t });
};
_e = function(e) {
  this._customDraft = e.target.value;
};
we = function(e) {
  const t = e.target.value.trim();
  t && _(this, h, N).call(this, { ...this.mapping, propertyAlias: t });
};
X = function(e) {
  _(this, h, N).call(this, { ...this.mapping, jsonLdTerm: e.target.value });
};
Te = function() {
  this.dispatchEvent(
    new CustomEvent("mapping-remove", {
      detail: { id: this.mapping.id },
      bubbles: !0,
      composed: !0
    })
  );
};
N = function(e) {
  this.dispatchEvent(
    new CustomEvent("mapping-change", {
      detail: { mapping: e },
      bubbles: !0,
      composed: !0
    })
  );
};
b.styles = [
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
w([
  c({ attribute: !1 })
], b.prototype, "mapping", 2);
w([
  c({ attribute: !1 })
], b.prototype, "availablePropertyTypes", 2);
w([
  c({ attribute: !1 })
], b.prototype, "blockPropertyOptions", 2);
w([
  c({ attribute: !1 })
], b.prototype, "schemaTerms", 2);
w([
  c({ type: Number })
], b.prototype, "depth", 2);
w([
  c({ type: Boolean })
], b.prototype, "isContainer", 2);
w([
  I()
], b.prototype, "_customMode", 2);
w([
  I()
], b.prototype, "_customDraft", 2);
b = w([
  S("json-ld-mapping-row")
], b);
var at = Object.defineProperty, it = Object.getOwnPropertyDescriptor, ke = (e) => {
  throw TypeError(e);
}, T = (e, t, s, a) => {
  for (var i = a > 1 ? void 0 : a ? it(t, s) : t, o = e.length - 1, r; o >= 0; o--)
    (r = e[o]) && (i = (a ? r(t, s, i) : r(i)) || i);
  return a && i && at(t, s, i), i;
}, rt = (e, t, s) => t.has(e) || ke("Cannot " + s), ot = (e, t, s) => t.has(e) ? ke("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, s), g = (e, t, s) => (rt(e, t, "access private method"), s), d, Ee, Q, U, Pe, xe, Z;
const ie = "__none__", Ce = "@ref:", K = (e) => `${Ce}${e.key}:${e.schemaType}`, Oe = {
  Organization: "Organization,LocalBusiness",
  Person: "Person"
}, H = /* @__PURE__ */ new Map();
function nt(e) {
  let t = H.get(e);
  return t || (t = Ae.get({
    url: `/umbraco/Schema.Map/api/v1/references?types=${encodeURIComponent(e)}`,
    security: [{ type: "http", scheme: "bearer" }]
  }).then(({ data: s, response: a }) => a.ok && Array.isArray(s) ? s : []).catch(() => []), H.set(e, t), setTimeout(() => H.delete(e), 3e4)), t;
}
let y = class extends z {
  constructor() {
    super(...arguments), ot(this, d), this.schemaType = "", this.mappings = [], this.propertyTypes = [], this.blockPropertyOptions = [], this.suggestions = {}, this._candidates = {}, this._dismissedTerms = /* @__PURE__ */ new Set(), this._customTerms = /* @__PURE__ */ new Set();
  }
  connectedCallback() {
    super.connectedCallback();
    for (const [e, t] of Object.entries(Oe))
      nt(t).then((s) => {
        this._candidates = { ...this._candidates, [e]: s };
      });
  }
  willUpdate(e) {
    e.has("schemaType") && this._dismissedTerms.size > 0 && (this._dismissedTerms = /* @__PURE__ */ new Set()), (e.has("mappings") || e.has("schemaType")) && g(this, d, Ee).call(this);
  }
  render() {
    const e = W[this.schemaType] ?? [];
    return l`
      <div class="schema-props-grid">
        ${k(e, (t) => t.term, (t) => g(this, d, Z).call(this, t, 0, ""))}
      </div>
    `;
  }
};
d = /* @__PURE__ */ new WeakSet();
Ee = function() {
  for (const e of g(this, d, Q).call(this, W[this.schemaType] ?? [], ""))
    for (const t of R.ImageObject ?? []) {
      const s = `${e}.${t.term}`;
      this.mappings.some((a) => a.jsonLdTerm === s && a.propertyAlias) && g(this, d, U).call(this, s, "");
    }
};
Q = function(e, t) {
  const s = [];
  for (const a of e) {
    const i = t ? `${t}.${a.term}` : a.term;
    a.subType === "ImageObject" ? s.push(i) : a.subType && s.push(...g(this, d, Q).call(this, R[a.subType] ?? [], i));
  }
  return s;
};
U = function(e, t) {
  this.dispatchEvent(
    new CustomEvent("term-alias-change", {
      detail: { term: e, alias: t },
      bubbles: !0,
      composed: !0
    })
  );
};
Pe = function(e, t) {
  const s = t.detail.value;
  if (s === ee) {
    this._customTerms = new Set(this._customTerms).add(e);
    return;
  }
  const a = new Set(this._customTerms);
  a.delete(e), this._customTerms = a, s || (this._dismissedTerms = new Set(this._dismissedTerms).add(e)), g(this, d, U).call(this, e, s);
};
xe = function(e, t, s) {
  const a = this._candidates[e.subType ?? ""] ?? [], i = !!s && !a.some((r) => K(r) === s);
  if (!(e.subType in Oe) || a.length === 0 && !i)
    return l`<span class="container-label">Mapped via sub-properties</span>`;
  const o = [
    { name: "Define here (sub-properties below)", value: ie, selected: !s },
    ...a.map((r) => ({
      name: `Link to: ${r.name} (${r.schemaType})`,
      value: K(r),
      selected: K(r) === s
    })),
    ...i ? [{ name: "Link to: (page not found)", value: s, selected: !0 }] : []
  ];
  return l`
      <uui-select
        class="prop-select"
        label="Source for ${t}"
        .options=${o}
        @change=${(r) => {
    const p = r.target.value;
    g(this, d, U).call(this, t, p === ie ? "" : p);
  }}
      ></uui-select>
      ${m(s, () => l`<span class="suggested-badge">Output as an @id link; the page's schema is added to the graph</span>`)}
    `;
};
Z = function(e, t, s) {
  const a = s ? `${s}.${e.term}` : e.term, i = e.subType && e.subType !== "ImageObject" ? R[e.subType] ?? [] : [], o = this.mappings.find((n) => n.jsonLdTerm === a)?.propertyAlias ?? "", r = !o && !this._dismissedTerms.has(a) ? this.suggestions[a] : void 0, p = o || r?.propertyAlias || "", u = o.startsWith(Ce) ? o : "", P = this.propertyTypes.some((n) => n.alias === p) || this.blockPropertyOptions.some((n) => n.alias === p) || re(p), v = this._customTerms.has(a) || !!p && !P;
  return l`
      <div
        class="schema-prop-row ${e.required ? "is-required" : ""}"
        style="padding-left: calc(var(--uui-size-space-4) + ${t * 20}px)"
      >
        <div class="schema-prop-info">
          ${t > 0 ? l`<span class="depth-indicator" aria-hidden="true">↳</span>` : ""}
          <span class="schema-prop-term">
            ${e.required ? l`<span class="required-star" title="Required / strongly recommended by Google">*</span>` : ""}
            ${a}
          </span>
          <span class="schema-prop-label">${e.label}</span>
          <span class="schema-prop-desc">${e.description}</span>
          ${e.subType ? l`<span class="sub-type-badge">${e.subType}</span>` : ""}
        </div>
        <div class="schema-prop-actions">
          ${e.subType && e.subType !== "ImageObject" ? g(this, d, xe).call(this, e, a, u) : l`
                ${m(
    a !== "inLanguage",
    () => l`
                    <property-picker
                      class="prop-select"
                      label="Property for ${a}"
                      .value=${v ? "" : p}
                      .propertyTypes=${this.propertyTypes}
                      .blockPropertyOptions=${this.blockPropertyOptions}
                      .builtIns=${oe(a)}
                      @change=${(n) => g(this, d, Pe).call(this, a, n)}
                    ></property-picker>
                  `
  )}
                ${m(
    e.subType === "ImageObject",
    () => l`<span class="suggested-badge">Its url, width and height are filled in automatically</span>`
  )}
                ${m(
    a === "url" && !p,
    () => l`<span class="suggested-badge">Uses the page's URL automatically</span>`
  )}
                ${m(
    a === "inLanguage",
    () => l`<span class="suggested-badge">Uses the page's culture automatically</span>`
  )}
                ${m(
    r,
    () => l`
                    <span class="suggested-badge">
                      <uui-icon name="icon-wand"></uui-icon>
                      Suggested · ${Math.round(r.confidence * 100)}% · not applied yet
                    </span>
                  `
  )}
                ${m(
    v,
    () => l`
                    <uui-input
                      class="prop-custom"
                      .value=${P ? "" : p}
                      placeholder="Custom value…"
                      label="Custom value for ${a}"
                      @change=${(n) => g(this, d, U).call(this, a, n.target.value.trim())}
                    ></uui-input>
                  `
  )}
              `}
        </div>
      </div>

      ${k(u ? [] : i, (n) => `${a}.${n.term}`, (n) => g(this, d, Z).call(this, n, t + 1, a))}
    `;
};
y.styles = [
  te,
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
T([
  c({ attribute: !1 })
], y.prototype, "schemaType", 2);
T([
  c({ attribute: !1 })
], y.prototype, "mappings", 2);
T([
  c({ attribute: !1 })
], y.prototype, "propertyTypes", 2);
T([
  c({ attribute: !1 })
], y.prototype, "blockPropertyOptions", 2);
T([
  c({ attribute: !1 })
], y.prototype, "suggestions", 2);
T([
  I()
], y.prototype, "_candidates", 2);
T([
  I()
], y.prototype, "_dismissedTerms", 2);
T([
  I()
], y.prototype, "_customTerms", 2);
y = T([
  S("schema-mapping-grid")
], y);
var lt = Object.defineProperty, pt = Object.getOwnPropertyDescriptor, Le = (e) => {
  throw TypeError(e);
}, se = (e, t, s, a) => {
  for (var i = a > 1 ? void 0 : a ? pt(t, s) : t, o = e.length - 1, r; o >= 0; o--)
    (r = e[o]) && (i = (a ? r(t, s, i) : r(i)) || i);
  return a && i && lt(t, s, i), i;
}, ct = (e, t, s) => t.has(e) || Le("Cannot " + s), ut = (e, t, s) => t.has(e) ? Le("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, s), F = (e, t, s) => (ct(e, t, "access private method"), s), M, q;
let D = class extends z {
  constructor() {
    super(...arguments), ut(this, M), this.entries = [], this.activeId = "";
  }
  render() {
    const e = this.entries.find((t) => t.id === this.activeId);
    return l`
      <div class="bar">
        <span class="label">Schemas</span>
        ${k(
      this.entries,
      (t) => t.id,
      (t) => l`
            <uui-button
              compact
              look=${t.id === this.activeId ? "primary" : "secondary"}
              label=${t.schemaType || "New schema"}
              @click=${() => F(this, M, q).call(this, "entry-select", t.id)}
            >
              ${t.schemaType || "New schema"}
            </uui-button>
          `
    )}
        <uui-button compact look="outline" label="Add schema" @click=${() => F(this, M, q).call(this, "entry-add")}>
          <uui-icon name="icon-add"></uui-icon> Add schema
        </uui-button>
        ${m(
      e && (this.entries.length > 1 || e.schemaType),
      () => l`
            <uui-button
              compact
              look="secondary"
              color="danger"
              label="Remove ${e.schemaType || "schema"}"
              @click=${() => F(this, M, q).call(this, "entry-remove", e.id)}
            >
              <uui-icon name="icon-trash"></uui-icon> Remove
            </uui-button>
          `
    )}
      </div>
    `;
  }
};
M = /* @__PURE__ */ new WeakSet();
q = function(e, t) {
  this.dispatchEvent(new CustomEvent(e, { detail: { id: t }, bubbles: !0, composed: !0 }));
};
D.styles = [
  te,
  L`
      .bar { display: flex; flex-wrap: wrap; align-items: center; gap: var(--uui-size-space-2); }
      .label { font-weight: 700; margin-right: var(--uui-size-space-2); }
    `
];
se([
  c({ attribute: !1 })
], D.prototype, "entries", 2);
se([
  c({ attribute: !1 })
], D.prototype, "activeId", 2);
D = se([
  S("schema-entries-bar")
], D);
export {
  gt as b,
  bt as v
};
//# sourceMappingURL=schema-entries-bar.element-C-nn2xT0.js.map
