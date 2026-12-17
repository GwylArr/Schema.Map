import { a as U, S as W, e as ze, C as se, i as re, f as oe, g as Me, N as ne } from "./bundle.manifests-DycaboGj.js";
import { css as A, property as c, customElement as I, html as l, when as $, state as z, query as De, repeat as P } from "@umbraco-cms/backoffice/external/lit";
import { UmbLitElement as M } from "@umbraco-cms/backoffice/lit-element";
import { UUITextStyles as ae } from "@umbraco-cms/backoffice/external/uui";
import { umbHttpClient as Re } from "@umbraco-cms/backoffice/http-client";
function le(e, t, s = {}, a = !1) {
  const i = /* @__PURE__ */ new Map();
  for (const o of t)
    o.jsonLdTerm && o.propertyAlias && i.set(o.jsonLdTerm, o.propertyAlias);
  return {
    "@context": "https://schema.org",
    "@type": e,
    ...pe(W[e] ?? [], "", !0, i, s, a)
  };
}
const Ue = "⚠ Missing required value", qe = (e) => /date/i.test(e);
function pe(e, t, s, a, i, o) {
  const r = {};
  for (const p of e) {
    const d = t ? `${t}.${p.term}` : p.term, m = s && p.required;
    if (p.subType && a.get(d)?.startsWith("@ref:")) {
      r[p.term] = { "@id": `{{link to ${p.subType} page}}` };
      continue;
    }
    if (p.subType) {
      const f = pe(U[p.subType] ?? [], d, m, a, i, o);
      Object.keys(f).length > 0 && (r[p.term] = { "@type": p.subType, ...f });
      continue;
    }
    const h = a.get(d), n = i[d];
    n ? r[p.term] = n : d === "url" && !h ? r[p.term] = "{{page URL}}" : d === "inLanguage" ? r[p.term] = "{{culture}}" : h && !o ? r[p.term] = qe(p.term) ? (/* @__PURE__ */ new Date()).toISOString() : `{{${h}}}` : m && (r[p.term] = Ue);
  }
  return r;
}
const ce = {
  BreadcrumbList: {
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://example.com/" },
      { "@type": "ListItem", position: 2, name: "Current page" }
    ]
  }
};
function bt(e, t, s, a, i = !1) {
  const o = le(e, t, s, i);
  if (a.length === 0) return o;
  const { "@context": r, ...p } = o;
  return {
    "@context": r,
    "@graph": [
      p,
      ...a.map((d) => ce[d] ?? { "@type": d })
    ]
  };
}
function yt(e, t, s, a = "{{page URL}}") {
  const i = /* @__PURE__ */ new Set();
  return {
    "@context": "https://schema.org",
    "@graph": [...e.map((r) => {
      const { "@context": p, ...d } = le(r.schemaType, r.mappings, r.sampleValues, s), m = `${a}#${r.schemaType.toLowerCase()}`;
      let h = m;
      for (let u = 2; i.has(h); u++) h = `${m}-${u}`;
      i.add(h);
      const { "@type": n, ...f } = d;
      return { "@type": n, "@id": h, ...f };
    }), ...t.map((r) => ce[r] ?? { "@type": r })]
  };
}
const je = /^\d{4}-\d{2}-\d{2}/, Be = /^https?:\/\//i, Ne = (e) => /date/i.test(e), We = (e) => e === "url" || e.endsWith(".url");
function ue(e, t, s, a) {
  for (const i of e) {
    const o = t ? `${t}.${i.term}` : i.term, r = s && i.required;
    a.push({ term: o, required: r, container: !!i.subType }), i.subType && ue(U[i.subType] ?? [], o, r, a);
  }
}
function $t(e, t, s = {}, a = !1, i = "the sample page") {
  const o = [], r = [];
  if (!e) return { errors: o, warnings: r };
  const p = [];
  ue(W[e] ?? [], "", !0, p);
  const d = new Set(p.map((n) => n.term)), m = new Set(p.filter((n) => n.required && !n.container).map((n) => n.term)), h = /* @__PURE__ */ new Map();
  for (const n of t)
    n.jsonLdTerm && h.set(n.jsonLdTerm, [...h.get(n.jsonLdTerm) ?? [], n]);
  for (const n of p) {
    if (!n.required || n.container || n.term === "url") continue;
    (h.get(n.term) ?? []).some((u) => u.propertyAlias) || o.push(`Required property "${n.term}" isn't mapped to a property.`);
  }
  for (const [n, f] of h) {
    if (d.has(n) || r.push(`"${n}" isn't a known ${e} property.`), f.length > 1 && r.push(`"${n}" is mapped more than once.`), f.some((K) => K.propertyAlias?.startsWith("@ref:"))) continue;
    if (f.filter((K) => K.propertyAlias).length === 0) {
      r.push(`"${n}" has no property selected, so it won't appear in the output.`);
      continue;
    }
    const D = s[n];
    a && (D ? Ne(n) && !je.test(D) ? r.push(`"${n}" should be an ISO 8601 date (e.g. 2026-11-27), but is "${D}".`) : We(n) && !Be.test(D) && r.push(`"${n}" should be an absolute URL (starting https://), but is "${D}".`) : m.has(n) ? o.push(`Required property "${n}" is empty on ${i}.`) : r.push(`"${n}" is mapped but has no value on ${i}, so it's left out.`));
  }
  return { errors: o, warnings: r };
}
var Ge = Object.defineProperty, Je = Object.getOwnPropertyDescriptor, de = (e) => {
  throw TypeError(e);
}, he = (e, t, s, a) => {
  for (var i = a > 1 ? void 0 : a ? Je(t, s) : t, o = e.length - 1, r; o >= 0; o--)
    (r = e[o]) && (i = (a ? r(t, s, i) : r(i)) || i);
  return a && i && Ge(t, s, i), i;
}, Ke = (e, t, s) => t.has(e) || de("Cannot " + s), Ve = (e, t, s) => t.has(e) ? de("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, s), He = (e, t, s) => (Ke(e, t, "access private method"), s), X, me;
let B = class extends M {
  constructor() {
    super(...arguments), Ve(this, X), this.value = "";
  }
  render() {
    return l`
      <uui-select
        .value=${this.value}
        .options=${ze.map((e) => ({
      name: e.label,
      value: e.value,
      selected: e.value === this.value
    }))}
        @change=${He(this, X, me)}
        placeholder="Select a schema.org type…"
      ></uui-select>
    `;
  }
};
X = /* @__PURE__ */ new WeakSet();
me = function(e) {
  const t = e.target;
  this.dispatchEvent(
    new CustomEvent("change", {
      detail: { value: t.value },
      bubbles: !0,
      composed: !0
    })
  );
};
B.styles = [
  A`
      :host {
        display: block;
      }
      uui-select {
        width: 100%;
      }
    `
];
he([
  c({ type: String })
], B.prototype, "value", 2);
B = he([
  I("json-ld-type-picker")
], B);
var Fe = Object.defineProperty, Ye = Object.getOwnPropertyDescriptor, ve = (e, t, s, a) => {
  for (var i = a > 1 ? void 0 : a ? Ye(t, s) : t, o = e.length - 1, r; o >= 0; o--)
    (r = e[o]) && (i = (a ? r(t, s, i) : r(i)) || i);
  return a && i && Fe(t, s, i), i;
};
let N = class extends M {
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
      ${$(e.length + t.length > 0, () => l`
        <ul class="messages">
          ${e.map((r) => l`<li class="invalid">${r}</li>`)}
          ${t.map((r) => l`<li class="warning">${r}</li>`)}
        </ul>
      `)}
    `;
  }
};
N.styles = A`
    :host { display: block; margin-bottom: var(--uui-size-space-4); }
    .status { display: flex; align-items: center; gap: var(--uui-size-space-2); }
    .valid { color: var(--uui-color-positive-standalone); }
    .warning { color: var(--uui-color-warning-standalone); }
    .invalid { color: var(--uui-color-danger-standalone); }
    .messages { margin: var(--uui-size-space-2) 0 0; padding-left: var(--uui-size-space-6); }
  `;
ve([
  c({ attribute: !1 })
], N.prototype, "result", 2);
N = ve([
  I("json-ld-validation-status")
], N);
var Xe = Object.defineProperty, Qe = Object.getOwnPropertyDescriptor, fe = (e) => {
  throw TypeError(e);
}, C = (e, t, s, a) => {
  for (var i = a > 1 ? void 0 : a ? Qe(t, s) : t, o = e.length - 1, r; o >= 0; o--)
    (r = e[o]) && (i = (a ? r(t, s, i) : r(i)) || i);
  return a && i && Xe(t, s, i), i;
}, ge = (e, t, s) => t.has(e) || fe("Cannot " + s), V = (e, t, s) => (ge(e, t, "read from private field"), s ? s.call(e) : t.get(e)), Ze = (e, t, s) => t.has(e) ? fe("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, s), O = (e, t, s) => (ge(e, t, "access private method"), s), y, be, Q, L, ye;
let T = class extends M {
  constructor() {
    super(...arguments), Ze(this, y), this.value = "", this.propertyTypes = [], this.blockPropertyOptions = [], this.builtIns = [], this.label = "Select a property…", this._expandedBlockKey = "";
  }
  render() {
    const e = V(this, y, be);
    return l`
      <uui-button
        id="picker-trigger"
        popovertarget="picker-popover"
        look="outline"
        .label=${V(this, y, Q)}
      >
        <span class="trigger-label">${V(this, y, Q)}</span>
        <span class="trigger-caret" aria-hidden="true">▾</span>
      </uui-button>

      <uui-popover-container id="picker-popover" placement="bottom-start">
        <div class="picker-menu">
          <uui-menu-item
            label="Not mapped"
            .selectable=${!0}
            .selected=${!this.value}
            @click-label=${() => O(this, y, L).call(this, "")}
          ></uui-menu-item>

          <hr class="divider" />

          ${$(
      this.propertyTypes.length > 0,
      () => l`
              <div class="group-label">Content properties</div>
              ${P(
        this.propertyTypes,
        (t) => t.alias,
        (t) => l`
                  <uui-menu-item
                    label="${t.name} (${t.alias})"
                    .selectable=${!0}
                    .selected=${t.alias === this.value}
                    @click-label=${() => O(this, y, L).call(this, t.alias)}
                  ></uui-menu-item>
                `
      )}
            `
    )}

          ${P(
      e,
      (t) => t.gridLabel,
      (t) => l`
              <div class="group-label">${t.gridLabel} (BLOCK GRID - FIRST OCCURRENCE)</div>
              ${P(
        t.blocks,
        (s) => s.blockLabel,
        (s) => {
          const a = `${t.gridLabel}::${s.blockLabel}`;
          return l`
                    <uui-menu-item
                      label=${s.blockLabel}
                      has-children
                      .showChildren=${this._expandedBlockKey === a}
                      @click-label=${() => O(this, y, ye).call(this, a)}
                    >
                      ${P(
            s.properties,
            (i) => i.alias,
            (i) => l`
                          <uui-menu-item
                            label=${i.label}
                            .selectable=${!0}
                            .selected=${i.alias === this.value}
                            @click-label=${() => O(this, y, L).call(this, i.alias)}
                          ></uui-menu-item>
                        `
          )}
                    </uui-menu-item>
                  `;
        }
      )}
            `
    )}

          ${$(
      this.builtIns.length > 0,
      () => l`
              <div class="group-label">Page values</div>
              ${P(
        this.builtIns,
        (t) => t.alias,
        (t) => l`
                  <uui-menu-item
                    label=${t.name}
                    .selectable=${!0}
                    .selected=${t.alias === this.value}
                    @click-label=${() => O(this, y, L).call(this, t.alias)}
                  ></uui-menu-item>
                `
      )}
            `
    )}

          <hr class="divider" />

          <uui-menu-item
            label="Custom…"
            .selectable=${!0}
            @click-label=${() => O(this, y, L).call(this, se)}
          ></uui-menu-item>
        </div>
      </uui-popover-container>
    `;
  }
};
y = /* @__PURE__ */ new WeakSet();
be = function() {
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
Q = function() {
  if (!this.value) return this.label;
  const e = this.propertyTypes.find((a) => a.alias === this.value);
  if (e) return `${e.name} (${e.alias})`;
  const t = this.blockPropertyOptions.find((a) => a.alias === this.value);
  if (t) return `${t.blockLabel}: ${t.label}`;
  const s = this.builtIns.find((a) => a.alias === this.value);
  return s ? s.name : this.value;
};
L = function(e) {
  this._popover?.hidePopover(), this.dispatchEvent(new CustomEvent("change", { detail: { value: e }, bubbles: !0, composed: !0 }));
};
ye = function(e) {
  this._expandedBlockKey = this._expandedBlockKey === e ? "" : e;
};
T.styles = [
  ae,
  A`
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
C([
  c({ attribute: !1 })
], T.prototype, "value", 2);
C([
  c({ attribute: !1 })
], T.prototype, "propertyTypes", 2);
C([
  c({ attribute: !1 })
], T.prototype, "blockPropertyOptions", 2);
C([
  c({ attribute: !1 })
], T.prototype, "builtIns", 2);
C([
  c()
], T.prototype, "label", 2);
C([
  z()
], T.prototype, "_expandedBlockKey", 2);
C([
  De("#picker-popover")
], T.prototype, "_popover", 2);
T = C([
  I("property-picker")
], T);
var et = Object.defineProperty, tt = Object.getOwnPropertyDescriptor, $e = (e) => {
  throw TypeError(e);
}, E = (e, t, s, a) => {
  for (var i = a > 1 ? void 0 : a ? tt(t, s) : t, o = e.length - 1, r; o >= 0; o--)
    (r = e[o]) && (i = (a ? r(t, s, i) : r(i)) || i);
  return a && i && et(t, s, i), i;
}, _e = (e, t, s) => t.has(e) || $e("Cannot " + s), st = (e, t, s) => (_e(e, t, "read from private field"), s ? s.call(e) : t.get(e)), at = (e, t, s) => t.has(e) ? $e("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, s), k = (e, t, s) => (_e(e, t, "access private method"), s), g, we, Te, xe, ke, Z, Ee, G;
let w = class extends M {
  constructor() {
    super(...arguments), at(this, g), this.availablePropertyTypes = [], this.blockPropertyOptions = [], this.schemaTerms = [], this.depth = 0, this.isContainer = !1, this._customMode = !1, this._customDraft = "";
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
              ${st(this, g, we).map((s) => l`<option value=${s}></option>`)}
            </datalist>
            <uui-input
              class="term-input"
              .value=${this.mapping.jsonLdTerm}
              list="terms-${this.mapping.id}"
              placeholder="e.g. name"
              @change=${k(this, g, Z)}
              @input=${k(this, g, Z)}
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
                  @change=${k(this, g, Te)}
                ></property-picker>

                ${$(
      this._customMode,
      () => l`
                    <uui-input
                      class="custom-alias-input"
                      .value=${this._customDraft}
                      placeholder="Custom value…"
                      @input=${k(this, g, xe)}
                      @change=${k(this, g, ke)}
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
            @click=${k(this, g, Ee)}
          >
            <uui-icon name="icon-trash"></uui-icon>
          </uui-button>
        </uui-table-cell>

      </uui-table-row>
    `;
  }
};
g = /* @__PURE__ */ new WeakSet();
we = function() {
  return this.schemaTerms.length > 0 ? this.schemaTerms : Me;
};
Te = function(e) {
  const t = e.detail.value;
  if (t === se) {
    this._customMode = !0, this._customDraft = "";
    return;
  }
  this._customMode = !1, k(this, g, G).call(this, { ...this.mapping, propertyAlias: t });
};
xe = function(e) {
  this._customDraft = e.target.value;
};
ke = function(e) {
  const t = e.target.value.trim();
  t && k(this, g, G).call(this, { ...this.mapping, propertyAlias: t });
};
Z = function(e) {
  k(this, g, G).call(this, { ...this.mapping, jsonLdTerm: e.target.value });
};
Ee = function() {
  this.dispatchEvent(
    new CustomEvent("mapping-remove", {
      detail: { id: this.mapping.id },
      bubbles: !0,
      composed: !0
    })
  );
};
G = function(e) {
  this.dispatchEvent(
    new CustomEvent("mapping-change", {
      detail: { mapping: e },
      bubbles: !0,
      composed: !0
    })
  );
};
w.styles = [
  A`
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
E([
  c({ attribute: !1 })
], w.prototype, "mapping", 2);
E([
  c({ attribute: !1 })
], w.prototype, "availablePropertyTypes", 2);
E([
  c({ attribute: !1 })
], w.prototype, "blockPropertyOptions", 2);
E([
  c({ attribute: !1 })
], w.prototype, "schemaTerms", 2);
E([
  c({ type: Number })
], w.prototype, "depth", 2);
E([
  c({ type: Boolean })
], w.prototype, "isContainer", 2);
E([
  z()
], w.prototype, "_customMode", 2);
E([
  z()
], w.prototype, "_customDraft", 2);
w = E([
  I("json-ld-mapping-row")
], w);
var it = Object.defineProperty, rt = Object.getOwnPropertyDescriptor, Pe = (e) => {
  throw TypeError(e);
}, x = (e, t, s, a) => {
  for (var i = a > 1 ? void 0 : a ? rt(t, s) : t, o = e.length - 1, r; o >= 0; o--)
    (r = e[o]) && (i = (a ? r(t, s, i) : r(i)) || i);
  return a && i && it(t, s, i), i;
}, ot = (e, t, s) => t.has(e) || Pe("Cannot " + s), nt = (e, t, s) => t.has(e) ? Pe("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, s), _ = (e, t, s) => (ot(e, t, "access private method"), s), v, Ce, ee, q, Oe, Le, te;
const ie = "__none__", Se = "@ref:", H = (e) => `${Se}${e.key}:${e.schemaType}`, Ae = {
  Organization: "Organization,LocalBusiness",
  Person: "Person"
}, F = /* @__PURE__ */ new Map();
function lt(e) {
  let t = F.get(e);
  return t || (t = Re.get({
    url: `/umbraco/Schema.Map/api/v1/references?types=${encodeURIComponent(e)}`,
    security: [{ type: "http", scheme: "bearer" }]
  }).then(({ data: s, response: a }) => a.ok && Array.isArray(s) ? s : []).catch(() => []), F.set(e, t), setTimeout(() => F.delete(e), 3e4)), t;
}
let b = class extends M {
  constructor() {
    super(...arguments), nt(this, v), this.schemaType = "", this.mappings = [], this.propertyTypes = [], this.blockPropertyOptions = [], this.cleanupOrphans = !0, this.suggestions = {}, this._candidates = {}, this._dismissedTerms = /* @__PURE__ */ new Set(), this._customTerms = /* @__PURE__ */ new Set();
  }
  connectedCallback() {
    super.connectedCallback();
    for (const [e, t] of Object.entries(Ae))
      lt(t).then((s) => {
        this._candidates = { ...this._candidates, [e]: s };
      });
  }
  willUpdate(e) {
    e.has("schemaType") && this._dismissedTerms.size > 0 && (this._dismissedTerms = /* @__PURE__ */ new Set()), this.cleanupOrphans && (e.has("mappings") || e.has("schemaType")) && _(this, v, Ce).call(this);
  }
  render() {
    const e = W[this.schemaType] ?? [];
    return l`
      <div class="schema-props-grid">
        ${P(e, (t) => t.term, (t) => _(this, v, te).call(this, t, 0, ""))}
      </div>
    `;
  }
};
v = /* @__PURE__ */ new WeakSet();
Ce = function() {
  for (const e of _(this, v, ee).call(this, W[this.schemaType] ?? [], ""))
    for (const t of U.ImageObject ?? []) {
      const s = `${e}.${t.term}`;
      this.mappings.some((a) => a.jsonLdTerm === s && a.propertyAlias && a.propertyAlias !== ne) && _(this, v, q).call(this, s, "");
    }
};
ee = function(e, t) {
  const s = [];
  for (const a of e) {
    const i = t ? `${t}.${a.term}` : a.term;
    a.subType === "ImageObject" ? s.push(i) : a.subType && s.push(..._(this, v, ee).call(this, U[a.subType] ?? [], i));
  }
  return s;
};
q = function(e, t) {
  this.dispatchEvent(
    new CustomEvent("term-alias-change", {
      detail: { term: e, alias: t },
      bubbles: !0,
      composed: !0
    })
  );
};
Oe = function(e, t) {
  const s = t.detail.value;
  if (s === se) {
    this._customTerms = new Set(this._customTerms).add(e);
    return;
  }
  const a = new Set(this._customTerms);
  a.delete(e), this._customTerms = a, s || (this._dismissedTerms = new Set(this._dismissedTerms).add(e)), _(this, v, q).call(this, e, s);
};
Le = function(e, t, s) {
  const a = this._candidates[e.subType ?? ""] ?? [], i = !!s && !a.some((r) => H(r) === s);
  if (!(e.subType in Ae) || a.length === 0 && !i)
    return l`<span class="container-label">Mapped via sub-properties</span>`;
  const o = [
    { name: "Define here (sub-properties below)", value: ie, selected: !s },
    ...a.map((r) => ({
      name: `Link to: ${r.name} (${r.schemaType})`,
      value: H(r),
      selected: H(r) === s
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
    _(this, v, q).call(this, t, p === ie ? "" : p);
  }}
      ></uui-select>
      ${$(s, () => l`<span class="suggested-badge">Output as an @id link; the page's schema is added to the graph</span>`)}
    `;
};
te = function(e, t, s) {
  const a = s ? `${s}.${e.term}` : e.term, i = e.subType && e.subType !== "ImageObject" ? U[e.subType] ?? [] : [], o = this.mappings.find((u) => u.jsonLdTerm === a)?.propertyAlias ?? "", r = o === ne, p = r ? "" : o, d = !p && !r && !this._dismissedTerms.has(a) ? this.suggestions[a] : void 0, m = p || d?.propertyAlias || "", h = p.startsWith(Se) ? p : "", n = this.propertyTypes.some((u) => u.alias === m) || this.blockPropertyOptions.some((u) => u.alias === m) || re(m), f = this._customTerms.has(a) || !!m && !n;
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
          ${e.subType && e.subType !== "ImageObject" ? _(this, v, Le).call(this, e, a, h) : l`
                ${$(
    a !== "inLanguage",
    () => l`
                    <property-picker
                      class="prop-select"
                      label="Property for ${a}"
                      .value=${f ? "" : m}
                      .propertyTypes=${this.propertyTypes}
                      .blockPropertyOptions=${this.blockPropertyOptions}
                      .builtIns=${oe(a)}
                      @change=${(u) => _(this, v, Oe).call(this, a, u)}
                    ></property-picker>
                  `
  )}
                ${$(
    e.subType === "ImageObject",
    () => l`<span class="suggested-badge">Its url, width and height are filled in automatically</span>`
  )}
                ${$(
    a === "url" && !m,
    () => l`<span class="suggested-badge">Uses the page's URL automatically</span>`
  )}
                ${$(
    a === "inLanguage",
    () => l`<span class="suggested-badge">Uses the page's culture automatically</span>`
  )}
                ${$(
    d,
    () => l`
                    <span class="suggested-badge">
                      <uui-icon name="icon-wand"></uui-icon>
                      Suggested · ${Math.round(d.confidence * 100)}% · not applied yet
                    </span>
                  `
  )}
                ${$(
    f,
    () => l`
                    <uui-input
                      class="prop-custom"
                      .value=${n ? "" : m}
                      placeholder="Custom value…"
                      label="Custom value for ${a}"
                      @change=${(u) => _(this, v, q).call(this, a, u.target.value.trim())}
                    ></uui-input>
                  `
  )}
              `}
        </div>
      </div>

      ${P(h ? [] : i, (u) => `${a}.${u.term}`, (u) => _(this, v, te).call(this, u, t + 1, a))}
    `;
};
b.styles = [
  ae,
  A`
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
x([
  c({ attribute: !1 })
], b.prototype, "schemaType", 2);
x([
  c({ attribute: !1 })
], b.prototype, "mappings", 2);
x([
  c({ attribute: !1 })
], b.prototype, "propertyTypes", 2);
x([
  c({ attribute: !1 })
], b.prototype, "blockPropertyOptions", 2);
x([
  c({ attribute: !1 })
], b.prototype, "cleanupOrphans", 2);
x([
  c({ attribute: !1 })
], b.prototype, "suggestions", 2);
x([
  z()
], b.prototype, "_candidates", 2);
x([
  z()
], b.prototype, "_dismissedTerms", 2);
x([
  z()
], b.prototype, "_customTerms", 2);
b = x([
  I("schema-mapping-grid")
], b);
var pt = Object.defineProperty, ct = Object.getOwnPropertyDescriptor, Ie = (e) => {
  throw TypeError(e);
}, J = (e, t, s, a) => {
  for (var i = a > 1 ? void 0 : a ? ct(t, s) : t, o = e.length - 1, r; o >= 0; o--)
    (r = e[o]) && (i = (a ? r(t, s, i) : r(i)) || i);
  return a && i && pt(t, s, i), i;
}, ut = (e, t, s) => t.has(e) || Ie("Cannot " + s), dt = (e, t, s) => t.has(e) ? Ie("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, s), Y = (e, t, s) => (ut(e, t, "access private method"), s), R, j;
let S = class extends M {
  constructor() {
    super(...arguments), dt(this, R), this.entries = [], this.activeId = "", this.allActive = !1;
  }
  render() {
    const e = this.entries.filter((t) => t.schemaType).length;
    return l`
      <div class="bar">
        <uui-tab-group dropdown-content-direction="vertical">
          ${e > 1 ? l`
                <uui-tab label="All schemas" ?active=${this.allActive} @click=${() => Y(this, R, j).call(this, "all-select")}>
                  <span class=${this.allActive ? "current" : ""}>All schemas</span>
                  <span class="count">(${e})</span>
                </uui-tab>
              ` : ""}
          ${P(
      this.entries,
      (t) => t.id,
      (t) => l`
                <uui-tab
                  label=${t.schemaType || "New schema"}
                  ?active=${!this.allActive && t.id === this.activeId}
                  @click=${() => Y(this, R, j).call(this, "entry-select", t.id)}
                >
                  <span class=${!this.allActive && t.id === this.activeId ? "current" : ""}>${t.schemaType || "New schema"}</span>
                </uui-tab>
              `
    )}
        </uui-tab-group>
        <uui-button compact look="outline" label="Add schema" @click=${() => Y(this, R, j).call(this, "entry-add")}>
          <uui-icon name="icon-add"></uui-icon> Add schema
        </uui-button>
      </div>
    `;
  }
};
R = /* @__PURE__ */ new WeakSet();
j = function(e, t) {
  this.dispatchEvent(new CustomEvent(e, { detail: { id: t }, bubbles: !0, composed: !0 }));
};
S.styles = [
  ae,
  A`
      .bar {
        display: flex;
        align-items: center;
        gap: var(--uui-size-space-4);
        border-bottom: 1px solid var(--uui-color-border);
      }
      .count { margin-left: var(--uui-size-space-1); color: var(--uui-color-text-alt); }
      uui-tab-group { flex: 1; min-width: 0; }
      .current { font-weight: 700; }
    `
];
J([
  c({ attribute: !1 })
], S.prototype, "entries", 2);
J([
  c({ attribute: !1 })
], S.prototype, "activeId", 2);
J([
  c({ attribute: !1 })
], S.prototype, "allActive", 2);
S = J([
  I("schema-entries-bar")
], S);
export {
  yt as a,
  bt as b,
  $t as v
};
//# sourceMappingURL=schema-entries-bar.element-H4jObYrk.js.map
