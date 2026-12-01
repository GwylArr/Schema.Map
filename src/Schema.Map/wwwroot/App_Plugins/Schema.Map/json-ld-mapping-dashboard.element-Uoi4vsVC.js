import { css as U, property as $, state as d, customElement as W, when as f, html as n, repeat as Q } from "@umbraco-cms/backoffice/external/lit";
import { UmbLitElement as R } from "@umbraco-cms/backoffice/lit-element";
import { j } from "./json-ld-dashboard-selection.store-DY3sNKc4.js";
import { UUITextStyles as Z } from "@umbraco-cms/backoffice/external/uui";
import { umbHttpClient as J } from "@umbraco-cms/backoffice/http-client";
import { b as ke, h as Pe, a as ee, S as te, c as je } from "./bundle.manifests-BktxVuE5.js";
import { UmbControllerBase as Ve } from "@umbraco-cms/backoffice/class-api";
import { UmbStringState as L, UmbBooleanState as V, UmbArrayState as N, UmbObjectState as Ne } from "@umbraco-cms/backoffice/observable-api";
import { b as Je, v as Be } from "./schema-mapping-grid.element-CAXttEMl.js";
const Ie = "schema-map:doctype-defaults:", K = "/umbraco/Schema.Map/api/v1/doctype-defaults";
class Ue extends Ve {
  constructor(t, s) {
    super(t), this.#o = new L(void 0), this.contentTypeAlias = this.#o.asObservable(), this.#n = new V(!1), this.enabled = this.#n.asObservable(), this.#s = new L(""), this.schemaType = this.#s.asObservable(), this.#a = new N([], (a) => a), this.additionalSchemas = this.#a.asObservable(), this.#r = new L("disabled"), this.autoMappingMode = this.#r.asObservable(), this.#p = new N([], (a) => a), this.autoMappingSuppressions = this.#p.asObservable(), this.#e = new N([], (a) => a.id), this.mappings = this.#e.asObservable(), this.#i = new L(void 0), this.saveError = this.#i.asObservable(), this.#u = new V(!1), this.dirty = this.#u.asObservable(), this.#l = new V(!1), this.saving = this.#l.asObservable(), this.#h = new Ne([]), this.propertyTypes = this.#h.asObservable(), this.provideContext(ke, this), this.#o.setValue(s), this.#g(s).catch(console.error);
  }
  #o;
  #n;
  #s;
  #a;
  #r;
  #p;
  #e;
  #i;
  #u;
  #l;
  #h;
  async #g(t) {
    try {
      const { data: s, response: a } = await J.get({
        url: `${K}/${t}`,
        security: [{ type: "http", scheme: "bearer" }]
      });
      if (a.ok && Pe(a, s)) {
        this.#d(s), localStorage.setItem(this.#c(t), JSON.stringify(s));
        return;
      }
    } catch {
    }
    try {
      const s = localStorage.getItem(this.#c(t));
      s && this.#d(JSON.parse(s));
    } catch {
    }
  }
  #d(t) {
    const s = t.schemaType ?? "";
    this.#n.setValue(!!t.enabled && !!s), this.#s.setValue(s), this.#a.setValue(t.additionalSchemas ?? []), this.#r.setValue(t.autoMappingMode ?? "disabled"), this.#p.setValue(t.autoMappingSuppressions ?? []);
    const a = (t.mappings ?? []).map(
      (i) => i.id ? i : { ...i, id: this.#m() }
    );
    this.#e.setValue(a);
  }
  /** Edits are held in memory until the editor presses Save. */
  #t() {
    this.#u.setValue(!0), this.#i.setValue(void 0);
  }
  /** Persist the current edits. Resolves true on success; failures set `saveError`. */
  async save() {
    const t = this.#o.value;
    if (!t || this.#l.value) return !1;
    const s = this.getData();
    this.#l.setValue(!0);
    try {
      const { response: a } = await J.post({
        url: K,
        body: s,
        security: [{ type: "http", scheme: "bearer" }]
      });
      return a.ok ? (localStorage.setItem(this.#c(t), JSON.stringify(s)), this.#i.setValue(void 0), this.#u.setValue(!1), !0) : (this.#i.setValue(`The server rejected the save (${a.status} ${a.statusText}).`), !1);
    } catch (a) {
      return console.error(a), this.#i.setValue("Could not reach the server."), !1;
    } finally {
      this.#l.setValue(!1);
    }
  }
  #c(t) {
    return `${Ie}${t}`;
  }
  #m() {
    return crypto.randomUUID();
  }
  setEnabled(t) {
    this.#n.setValue(t), this.#t();
  }
  setSchemaType(t) {
    this.#s.setValue(t), this.#t();
  }
  /** Include or exclude a sitewide schema (e.g. "BreadcrumbList") on this content type. */
  toggleAdditionalSchema(t, s) {
    const a = this.#a.value ?? [], i = s ? [...a.filter((o) => o !== t), t] : a.filter((o) => o !== t);
    this.#a.setValue(i), this.#t();
  }
  setAutoMappingMode(t) {
    this.#r.setValue(t), this.#t();
  }
  setAutoMappingSuppressions(t) {
    this.#p.setValue(t), this.#t();
  }
  /** Adds a blank row, optionally pre-filled with `jsonLdTerm`. */
  addMapping(t = {}) {
    const s = {
      id: this.#m(),
      propertyAlias: t.propertyAlias ?? "",
      jsonLdTerm: t.jsonLdTerm ?? ""
    };
    this.#e.appendOne(s), this.#t();
  }
  upsertMapping(t) {
    const s = this.#e.value ?? [], a = s.findIndex((i) => i.id === t.id);
    if (a >= 0) {
      const i = [...s];
      i[a] = t, this.#e.setValue(i);
    } else
      this.#e.appendOne(t);
    this.#t();
  }
  removeMapping(t) {
    const s = (this.#e.value ?? []).filter((a) => a.id !== t);
    this.#e.setValue(s), this.#t();
  }
  clearMappings() {
    this.#e.setValue([]), this.#t();
  }
  getData() {
    const t = this.#o.value;
    if (t)
      return {
        contentTypeAlias: t,
        enabled: (this.#n.value ?? !1) && !!this.#s.value,
        schemaType: this.#s.value ?? "",
        mappings: this.#e.value ?? [],
        additionalSchemas: this.#a.value ?? [],
        autoMappingMode: this.#r.value ?? "disabled",
        autoMappingSuppressions: this.#p.value ?? []
      };
  }
}
const X = {
  headline: ["title", "pagetitle", "heading", "name"],
  name: ["title", "pagetitle", "name"],
  description: ["summary", "excerpt", "intro", "teaser", "metadescription"],
  datepublished: ["publishdate", "publisheddate", "publishedat", "date", "created"],
  datemodified: ["updatedate", "modifieddate", "updatedat", "lastupdated"],
  image: ["image", "featureimage", "heroimage", "thumbnail", "mainimage"],
  "image.url": ["image", "featureimage", "heroimage", "thumbnail", "mainimage"],
  "author.name": ["author", "authorname", "byline"],
  articlebody: ["bodytext", "body", "content", "maincontent"]
}, M = (e) => e.toLowerCase().replace(/[^a-z0-9]/g, "");
function We(e) {
  const t = [], s = (a, i) => {
    for (const o of a) {
      const h = i ? `${i}.${o.term}` : o.term;
      o.subType ? s(ee[o.subType] ?? [], h) : t.push(h);
    }
  };
  return s(te[e] ?? [], ""), t;
}
function Re(e, t, s) {
  const a = We(e), i = new Set(s.map(M)), o = /* @__PURE__ */ new Map();
  for (const m of t) {
    if (i.has(M(m.alias))) continue;
    const b = M(m.alias);
    for (const T of a) {
      const P = M(T), O = M(T.split(".").pop() ?? T);
      let w = 0;
      if (b === P || b === O ? w = 0.95 : (X[T.toLowerCase()] ?? X[O] ?? []).includes(b) ? w = 0.85 : b.length > 3 && (b.includes(O) || O.includes(b)) && (w = 0.7), !w) continue;
      const G = o.get(T);
      (!G || w > G.confidence) && o.set(T, { propertyAlias: m.alias, propertyName: m.name, jsonLdTerm: T, confidence: w });
    }
  }
  const h = [
    ["url", "@url", "Page URL", 0.9],
    ["name", "@name", "Node name", 0.5],
    ["headline", "@name", "Node name", 0.5],
    ["datePublished", "@createDate", "Created date", 0.6],
    ["dateModified", "@updateDate", "Updated date", 0.6]
  ];
  for (const m of a)
    o.has(m) || (m.endsWith(".width") ? h.push([m, "@mediaWidth", "Image width", 0.9]) : m.endsWith(".height") && h.push([m, "@mediaHeight", "Image height", 0.9]));
  for (const [m, b, T, P] of h)
    a.includes(m) && !o.has(m) && o.set(m, { propertyAlias: b, propertyName: T, jsonLdTerm: m, confidence: P });
  return [...o.values()].sort((m, b) => b.confidence - m.confidence);
}
var Ye = Object.defineProperty, Fe = Object.getOwnPropertyDescriptor, se = (e) => {
  throw TypeError(e);
}, S = (e, t, s, a) => {
  for (var i = a > 1 ? void 0 : a ? Fe(t, s) : t, o = e.length - 1, h; o >= 0; o--)
    (h = e[o]) && (i = (a ? h(t, s, i) : h(i)) || i);
  return a && i && Ye(t, s, i), i;
}, ae = (e, t, s) => t.has(e) || se("Cannot " + s), ie = (e, t, s) => (ae(e, t, "read from private field"), s ? s.call(e) : t.get(e)), He = (e, t, s) => t.has(e) ? se("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, s), v = (e, t, s) => (ae(e, t, "access private method"), s), y, oe, Y, B, ne, F, re, pe, I;
let _ = class extends R {
  constructor() {
    super(...arguments), He(this, y), this.contentTypeAlias = "", this.schemaType = "", this.contentTypeProperties = [], this.mappings = [], this.mode = "disabled", this.suppressions = [], this._suppressionDraft = "";
  }
  render() {
    return n`
      <uui-box headline="Auto-Mapping Mode">
        <p class="description">
          Choose how auto-mapping suggestions should be applied to documents of this content type.
        </p>
        <div class="modes">
          ${v(this, y, I).call(this, "disabled", "Disabled", "No auto-mapping; only use explicit mappings")}
          ${v(this, y, I).call(this, "suggested", "Suggested", "Pre-fill the mapping fields with the properties we think match each schema property, for you to review and apply")}
        </div>
      </uui-box>

      ${f(this.mode === "suggested", () => v(this, y, pe).call(this))}
    `;
  }
};
y = /* @__PURE__ */ new WeakSet();
oe = function(e) {
  this.dispatchEvent(new CustomEvent("mode-change", { detail: e.target.value }));
};
Y = function(e) {
  this.dispatchEvent(new CustomEvent("suppressions-change", { detail: e }));
};
B = function() {
  const e = this._suppressionDraft.trim();
  !e || this.suppressions.includes(e) || (v(this, y, Y).call(this, [...this.suppressions, e]), this._suppressionDraft = "");
};
ne = function(e) {
  v(this, y, Y).call(this, this.suppressions.filter((t) => t !== e));
};
F = function() {
  const e = new Set(this.mappings.filter((a) => a.propertyAlias).map((a) => a.jsonLdTerm)), t = {}, s = Re(
    this.schemaType,
    this.contentTypeProperties.map((a) => ({ alias: a.alias, name: a.name })),
    this.suppressions
  );
  for (const a of s)
    e.has(a.jsonLdTerm) || (t[a.jsonLdTerm] = { propertyAlias: a.propertyAlias, confidence: a.confidence });
  return t;
};
re = function() {
  for (const [e, t] of Object.entries(ie(this, y, F)))
    this.dispatchEvent(
      new CustomEvent("term-alias-change", {
        detail: { term: e, alias: t.propertyAlias },
        bubbles: !0,
        composed: !0
      })
    );
};
pe = function() {
  if (!this.schemaType)
    return n`<uui-box><p class="description">Choose a schema type on the Basic tab to see suggestions.</p></uui-box>`;
  const e = ie(this, y, F), t = Object.keys(e).length;
  return n`
      <uui-box headline="Suppressions">
        <p class="description">Property aliases that should never be suggested.</p>
        ${f(
    this.suppressions.length > 0,
    () => n`
            <ul class="suppressions">
              ${Q(
      this.suppressions,
      (s) => s,
      (s) => n`
                  <li>
                    <code>${s}</code>
                    <uui-button compact look="secondary" color="danger" label="Remove ${s}" @click=${() => v(this, y, ne).call(this, s)}>
                      <uui-icon name="icon-trash"></uui-icon>
                    </uui-button>
                  </li>
                `
    )}
            </ul>
          `
  )}
        <div class="add-row">
          <uui-input
            .value=${this._suppressionDraft}
            placeholder="Property alias…"
            label="Property alias to suppress"
            @input=${(s) => this._suppressionDraft = s.target.value}
            @keydown=${(s) => s.key === "Enter" && v(this, y, B).call(this)}
          ></uui-input>
          <uui-button look="secondary" label="Add suppression" @click=${v(this, y, B)}>Add</uui-button>
        </div>
      </uui-box>

      <uui-box headline="${this.schemaType} Properties">
        <p class="description">
          Suggested properties are pre-filled below. Change any of them, then apply to save.
        </p>
        <schema-mapping-grid
          .schemaType=${this.schemaType}
          .mappings=${this.mappings}
          .propertyTypes=${this.contentTypeProperties}
          .suggestions=${e}
        ></schema-mapping-grid>
        <div class="apply-row">
          <uui-button
            look="primary"
            color="positive"
            label="Apply suggestions"
            ?disabled=${t === 0}
            @click=${v(this, y, re)}
          >
            Apply ${t} suggestion${t === 1 ? "" : "s"}
          </uui-button>
        </div>
      </uui-box>
    `;
};
I = function(e, t, s) {
  return n`
      <label class="mode">
        <input
          type="radio"
          name="auto-mapping-mode"
          .value=${e}
          .checked=${this.mode === e}
          @change=${v(this, y, oe)}
        />
        <span class="mode-text">
          <strong>${t}</strong>
          <span class="description-text">${s}</span>
        </span>
      </label>
    `;
};
_.styles = [
  Z,
  U`
      :host { display: flex; flex-direction: column; gap: var(--uui-size-layout-1); }
      .description, .description-text { color: var(--uui-color-text-alt); }
      .description { margin: 0 0 var(--uui-size-space-3); }
      .modes { display: flex; flex-direction: column; gap: var(--uui-size-space-3); }
      .mode { display: flex; align-items: flex-start; gap: var(--uui-size-space-3); cursor: pointer; }
      .mode-text { display: flex; flex-direction: column; }
      .description-text { font-size: 0.85em; }
      code { font-family: var(--uui-font-monospace, monospace); background: var(--uui-color-surface-alt); padding: 0 4px; border-radius: 3px; }
      ul { list-style: none; margin: 0 0 var(--uui-size-space-3); padding: 0; }
      .suppressions li { display: flex; align-items: center; justify-content: space-between; padding: var(--uui-size-space-2) 0; border-bottom: 1px solid var(--uui-color-border); }
      .add-row { display: flex; gap: var(--uui-size-space-2); }
      .add-row uui-input { flex: 1; }
      .apply-row { margin-top: var(--uui-size-space-4); }
    `
];
S([
  $({ attribute: !1 })
], _.prototype, "contentTypeAlias", 2);
S([
  $({ attribute: !1 })
], _.prototype, "schemaType", 2);
S([
  $({ attribute: !1 })
], _.prototype, "contentTypeProperties", 2);
S([
  $({ attribute: !1 })
], _.prototype, "mappings", 2);
S([
  $({ attribute: !1 })
], _.prototype, "mode", 2);
S([
  $({ attribute: !1 })
], _.prototype, "suppressions", 2);
S([
  d()
], _.prototype, "_suppressionDraft", 2);
_ = S([
  W("auto-mapping-tab")
], _);
var qe = Object.defineProperty, Ge = Object.getOwnPropertyDescriptor, le = (e) => {
  throw TypeError(e);
}, g = (e, t, s, a) => {
  for (var i = a > 1 ? void 0 : a ? Ge(t, s) : t, o = e.length - 1, h; o >= 0; o--)
    (h = e[o]) && (i = (a ? h(t, s, i) : h(i)) || i);
  return a && i && qe(t, s, i), i;
}, H = (e, t, s) => t.has(e) || le("Cannot " + s), p = (e, t, s) => (H(e, t, "read from private field"), s ? s.call(e) : t.get(e)), C = (e, t, s) => t.has(e) ? le("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, s), E = (e, t, s, a) => (H(e, t, "write to private field"), t.set(e, s), s), u = (e, t, s) => (H(e, t, "access private method"), s), Ke = (e, t, s, a) => ({
  set _(i) {
    E(e, t, i);
  },
  get _() {
    return p(e, t, a);
  }
}), l, D, A, r, ue, ce, he, de, me, ge, fe, ye, be, ve, z, _e, Te, $e, Se, xe, we, Me, Ae, Ee, De, Oe, Le, Ce, q, ze;
let c = class extends R {
  constructor() {
    super(...arguments), C(this, r), C(this, l), this._contentTypeAlias = "", this._dirty = !1, this._typeError = !1, this._saving = !1, this._enabled = !1, this._schemaType = "", this._additionalSchemas = [], this._autoMappingMode = "disabled", this._autoMappingSuppressions = [], this._mappings = [], this._propertyTypes = [], this._sampleValues = {}, C(this, D), C(this, A, 0), this._activeTab = "basic";
  }
  set contentTypeAlias(e) {
    e !== this._contentTypeAlias && (this._contentTypeAlias = e, u(this, r, ue).call(this));
  }
  get contentTypeAlias() {
    return this._contentTypeAlias;
  }
  set contentType(e) {
    this._contentType = e, this._propertyTypes = e?.properties ?? [];
  }
  get contentType() {
    return this._contentType;
  }
  disconnectedCallback() {
    super.disconnectedCallback(), clearTimeout(p(this, D)), p(this, l)?.destroy(), E(this, l, void 0);
  }
  render() {
    return this._contentTypeAlias ? n`
      <umb-body-layout headline="JSON-LD Mapping Defaults">
        <div class="layout">
          <p class="intro">
            Default JSON-LD schema mappings for this content type. They apply to all content of
            this type unless overridden on the page itself. Changes take effect when you press Save.
          </p>
          <uui-box headline="${this.contentType?.name ?? this._contentTypeAlias}">
            ${u(this, r, _e).call(this)}
            <div class="tab-content">
              ${f(this._activeTab === "basic", () => u(this, r, Se).call(this))}
              ${f(this._activeTab === "auto-mapping", () => u(this, r, Me).call(this))}
              ${f(this._activeTab === "manual", () => u(this, r, Ae).call(this))}
            </div>
          </uui-box>
        </div>
        ${u(this, r, $e).call(this)}
      </umb-body-layout>
    ` : n`
        <div class="empty-panel">
          <uui-icon name="icon-brackets"></uui-icon>
          <p>Select a content type on the left to configure its default JSON-LD mappings.</p>
        </div>
      `;
  }
};
l = /* @__PURE__ */ new WeakMap();
D = /* @__PURE__ */ new WeakMap();
A = /* @__PURE__ */ new WeakMap();
r = /* @__PURE__ */ new WeakSet();
ue = function() {
  p(this, l)?.destroy(), E(this, l, void 0), this._activeTab = "basic", this._typeError = !1, this._contentTypeAlias && (E(this, l, new Ue(this, this._contentTypeAlias)), this.observe(p(this, l).dirty, (e) => {
    this._dirty = e ?? !1;
  }, "jsonLdDefaultDirty"), this.observe(p(this, l).saving, (e) => {
    this._saving = e ?? !1;
  }, "jsonLdDefaultSaving"), this.observe(p(this, l).saveError, (e) => {
    this._saveError = e;
  }, "jsonLdDefaultSaveError"), this.observe(p(this, l).enabled, (e) => {
    this._enabled = e ?? !1;
  }, "jsonLdDefaultEnabled"), this.observe(p(this, l).schemaType, (e) => {
    this._schemaType = e ?? "";
  }, "jsonLdDefaultSchemaType"), this.observe(p(this, l).additionalSchemas, (e) => {
    this._additionalSchemas = e ?? [];
  }, "jsonLdDefaultAdditionalSchemas"), this.observe(p(this, l).autoMappingMode, (e) => {
    this._autoMappingMode = e ?? "disabled";
  }, "jsonLdDefaultAutoMode"), this.observe(p(this, l).autoMappingSuppressions, (e) => {
    this._autoMappingSuppressions = e ?? [];
  }, "jsonLdDefaultAutoSuppressions"), this.observe(p(this, l).mappings, (e) => {
    this._mappings = e ?? [], u(this, r, ce).call(this);
  }, "jsonLdDefaultMappings"));
};
ce = function() {
  clearTimeout(p(this, D)), E(this, D, setTimeout(() => u(this, r, he).call(this), 300));
};
he = async function() {
  const e = this._contentTypeAlias;
  if (!e) return;
  const t = ++Ke(this, A)._;
  try {
    const { data: s, response: a } = await J.post({
      url: `/umbraco/Schema.Map/api/v1/doctype-defaults/${e}/sample-values`,
      body: this._mappings.filter((o) => o.jsonLdTerm && o.propertyAlias),
      security: [{ type: "http", scheme: "bearer" }]
    });
    if (t !== p(this, A)) return;
    const i = a.ok ? s : void 0;
    this._sampleValues = i?.values ?? {}, this._sampleSource = i?.sourceName ?? void 0;
  } catch {
    if (t !== p(this, A)) return;
    this._sampleValues = {}, this._sampleSource = void 0;
  }
};
de = function() {
  return [...this._mappings].sort((e, t) => {
    const s = !e.jsonLdTerm, a = !t.jsonLdTerm;
    if (s !== a) return s ? 1 : -1;
    const i = e.jsonLdTerm.split(".")[0], o = t.jsonLdTerm.split(".")[0];
    return i !== o ? i.localeCompare(o) : e.jsonLdTerm.localeCompare(t.jsonLdTerm);
  });
};
me = function(e) {
  return e.split(".").length - 1;
};
ge = function(e) {
  p(this, l)?.setEnabled(e.target.checked);
};
fe = function(e) {
  this._typeError = !1, p(this, l)?.setSchemaType(e.detail.value);
};
ye = function(e) {
  p(this, l)?.upsertMapping(e.detail.mapping);
};
be = function(e) {
  p(this, l)?.removeMapping(e.detail.id);
};
ve = function() {
  confirm("Clear all JSON-LD mappings for this content type?") && p(this, l)?.clearMappings();
};
z = function(e) {
  this._activeTab = e;
};
_e = function() {
  return n`
      <div class="tab-navigation">
        <button
          class="tab-button ${this._activeTab === "basic" ? "active" : ""}"
          @click=${() => u(this, r, z).call(this, "basic")}
        >
          Basic Settings
        </button>
        ${f(
    this._enabled,
    () => n`
            <button
              class="tab-button ${this._activeTab === "auto-mapping" ? "active" : ""}"
              @click=${() => u(this, r, z).call(this, "auto-mapping")}
            >
              Auto-Mapping
            </button>
            <button
              class="tab-button ${this._activeTab === "manual" ? "active" : ""}"
              @click=${() => u(this, r, z).call(this, "manual")}
            >
              Manual Mappings
            </button>
          `
  )}
      </div>
    `;
};
Te = async function() {
  if (this._enabled && !this._schemaType) {
    this._typeError = !0;
    return;
  }
  this._typeError = !1, await p(this, l)?.save();
};
$e = function() {
  return n`
      <umb-footer-layout slot="footer">
        ${f(this._saveError, () => n`
          <div class="save-error" role="alert">
            <uui-icon name="icon-alert"></uui-icon>
            <span><strong>Not saved.</strong> ${this._saveError}</span>
          </div>
        `, () => n`
          <span class="save-status">${this._dirty ? "You have unsaved changes." : "All changes saved."}</span>
        `)}
        <uui-button
          slot="actions"
          look="primary"
          color="positive"
          label="Save"
          .state=${this._saving ? "waiting" : void 0}
          ?disabled=${!this._dirty && !this._saveError}
          @click=${u(this, r, Te)}
        >Save</uui-button>
      </umb-footer-layout>
    `;
};
Se = function() {
  return n`
      ${u(this, r, Ee).call(this)}
      ${f(this._enabled, () => n`
        ${u(this, r, De).call(this)}
        ${f(!!this._schemaType, () => n`
          ${u(this, r, xe).call(this)}
          ${u(this, r, we).call(this)}
        `)}
      `)}
    `;
};
xe = function() {
  return n`
      <uui-box headline="Additional Schemas">
        <p class="description">
          Sitewide schemas to output alongside the ${this._schemaType} on pages of this type.
          Organization and WebSite aren't sitewide — set those as the primary schema on your homepage type.
        </p>
        <div class="additional-schemas">
          ${je.map(
    (e) => n`
              <uui-checkbox
                label="${e.label}"
                .checked=${this._additionalSchemas.includes(e.type)}
                @change=${(t) => p(this, l)?.toggleAdditionalSchema(e.type, t.target.checked)}
              >
                <strong>${e.label}</strong> <span class="description">— ${e.description}</span>
              </uui-checkbox>
            `
  )}
        </div>
      </uui-box>
    `;
};
we = function() {
  const e = Je(this._schemaType, this._mappings, this._sampleValues, this._additionalSchemas, !!this._sampleSource);
  return n`
      <uui-box headline="Example JSON-LD Output">
        <p class="description">
          An example of the <strong>${this._schemaType}</strong> output for this content type.
          ${this._sampleSource ? n`Mapped properties show real content from the first published page
                (<strong>${this._sampleSource}</strong>).` : n`No published page of this type was found, so mapped properties show as
                <code>{{propertyAlias}}</code>.`}
          Optional properties with no value are left out; a mandatory property with no value is flagged.
        </p>
        <json-ld-validation-status
          .result=${Be(this._schemaType, this._mappings, this._sampleValues, !!this._sampleSource)}
        ></json-ld-validation-status>
        <pre class="example-output"><code>${JSON.stringify(e, null, 2)}</code></pre>
      </uui-box>
    `;
};
Me = function() {
  return n`
      <auto-mapping-tab
        .contentTypeAlias=${this._contentTypeAlias}
        .schemaType=${this._schemaType}
        .contentTypeProperties=${this._propertyTypes}
        .mappings=${this._mappings}
        .mode=${this._autoMappingMode}
        .suppressions=${this._autoMappingSuppressions}
        @mode-change=${(e) => p(this, l)?.setAutoMappingMode(e.detail)}
        @suppressions-change=${(e) => p(this, l)?.setAutoMappingSuppressions(e.detail)}
        @term-alias-change=${u(this, r, q)}
      ></auto-mapping-tab>
    `;
};
Ae = function() {
  return n`
      ${u(this, r, ze).call(this)}
    `;
};
Ee = function() {
  return n`
      <uui-box>
        <div class="enabled-row">
          <div class="enabled-info">
            <span class="enabled-label">Enable JSON-LD output</span>
            <span class="enabled-desc">
              When on, a <code>&lt;script type="application/ld+json"&gt;</code> block
              will be rendered for documents of this type using the mappings below.
            </span>
          </div>
          <uui-toggle
            .checked=${this._enabled}
            @change=${u(this, r, ge)}
            label="Enable JSON-LD output"
          ></uui-toggle>
        </div>
      </uui-box>
    `;
};
De = function() {
  const e = this._typeError && !this._schemaType;
  return n`
      <uui-box headline="Schema.org Type">
        <p class="description">
          Select the schema.org <code>@type</code> that best describes this
          content type.
        </p>
        <umb-property-layout
          label="Schema type"
          description="e.g. WebPage, Article, Product"
          .invalid=${e}
        >
          <json-ld-type-picker
            slot="editor"
            .value=${this._schemaType}
            @change=${u(this, r, fe)}
          ></json-ld-type-picker>
        </umb-property-layout>
        ${f(
    e,
    () => n`<p class="validation-message">Choose a schema type before saving, or turn JSON-LD output off.</p>`
  )}
      </uui-box>
    `;
};
Oe = function(e) {
  return this._mappings.find((t) => t.jsonLdTerm === e);
};
Le = function() {
  const e = /* @__PURE__ */ new Set(), t = (s, a) => {
    for (const i of s) {
      const o = a ? `${a}.${i.term}` : i.term;
      e.add(o), i.subType && t(ee[i.subType] ?? [], o);
    }
  };
  return t(te[this._schemaType] ?? [], ""), e;
};
Ce = function(e, t) {
  const s = u(this, r, Oe).call(this, e);
  if (!t) {
    s && p(this, l)?.removeMapping(s.id);
    return;
  }
  s ? p(this, l)?.upsertMapping({ ...s, propertyAlias: t }) : p(this, l)?.addMapping({ jsonLdTerm: e, propertyAlias: t });
};
q = function(e) {
  u(this, r, Ce).call(this, e.detail.term, e.detail.alias);
};
ze = function() {
  const e = p(this, r, Le), t = p(this, r, de).filter((s) => !e.has(s.jsonLdTerm));
  return n`
      <uui-box headline="${this._schemaType ? `${this._schemaType} Properties` : "Property Mappings"}">
        ${f(
    !this._schemaType,
    () => n`<p class="empty-state">Choose a schema type on the Basic tab to map its properties.</p>`,
    () => n`
            <p class="description">
              Choose the Umbraco property that supplies each schema.org property.
              <span class="required-star">*</span> = required or strongly recommended by Google.
              Pick <em>Custom…</em> to type a free-form value or alias.
            </p>
            <schema-mapping-grid
              .schemaType=${this._schemaType}
              .mappings=${this._mappings}
              .propertyTypes=${this._propertyTypes}
              @term-alias-change=${u(this, r, q)}
            ></schema-mapping-grid>
          `
  )}

        ${f(
    t.length > 0,
    () => n`
            <h4 class="other-heading">Other mappings</h4>
            <p class="description">These keys aren't part of the selected schema type.</p>
            <uui-table class="mapping-table">
              <uui-table-head>
                <uui-table-head-cell>JSON-LD Key</uui-table-head-cell>
                <uui-table-head-cell>Property</uui-table-head-cell>
                <uui-table-head-cell></uui-table-head-cell>
              </uui-table-head>
              ${Q(
      t,
      (s) => s.id,
      (s) => n`
                  <json-ld-mapping-row
                    .mapping=${s}
                    .availablePropertyTypes=${this._propertyTypes}
                    .schemaTerms=${[...e]}
                    .depth=${u(this, r, me).call(this, s.jsonLdTerm)}
                    @mapping-change=${u(this, r, ye)}
                    @mapping-remove=${u(this, r, be)}
                  ></json-ld-mapping-row>
                `
    )}
            </uui-table>
          `
  )}

        ${f(
    this._mappings.length > 0,
    () => n`
            <div class="row-actions">
              <uui-button look="secondary" color="danger" label="Clear all mappings" @click=${u(this, r, ve)}>
                <uui-icon name="icon-trash"></uui-icon>
                Clear all
              </uui-button>
            </div>
          `
  )}
      </uui-box>
    `;
};
c.styles = [
  Z,
  U`
      :host { display: block; height: 100%; }

      .intro {
        color: var(--uui-color-text-alt);
        margin: 0;
        font-size: 0.9em;
      }

      .layout {
        display: flex;
        flex-direction: column;
        gap: var(--uui-size-layout-1);
        padding: var(--uui-size-layout-1);
      }

      .empty-panel {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: var(--uui-size-space-3);
        padding: var(--uui-size-layout-3) var(--uui-size-layout-1);
        color: var(--uui-color-text-alt);
        text-align: center;
      }

      .empty-panel uui-icon {
        font-size: 2em;
      }

      .save-status {
        margin-left: var(--uui-size-layout-1);
        color: var(--uui-color-text-alt);
      }

      .save-error {
        margin-left: var(--uui-size-layout-1);
        display: flex;
        gap: var(--uui-size-space-3);
        align-items: flex-start;
        color: var(--uui-color-danger-standalone);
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

      .validation-message {
        color: var(--uui-color-danger);
        font-size: 0.85em;
        margin: var(--uui-size-space-2) 0 0;
      }

      .additional-schemas { display: flex; flex-direction: column; gap: var(--uui-size-space-3); }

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

      .tab-navigation {
        display: flex;
        gap: 0;
        border-bottom: 2px solid var(--uui-color-border);
        margin: 0 0 var(--uui-size-layout-1) 0;
      }

      .tab-button {
        padding: var(--uui-size-space-3) var(--uui-size-space-4);
        background: transparent;
        border: none;
        color: var(--uui-color-text-alt);
        font-weight: 500;
        cursor: pointer;
        position: relative;
        white-space: nowrap;
        font-size: 0.95em;
        transition: color 0.2s ease;
      }

      .tab-button:hover {
        color: var(--uui-color-text);
      }

      .tab-button.active {
        color: var(--uui-color-interactive);
      }

      .tab-button.active::after {
        content: "";
        position: absolute;
        bottom: -2px;
        left: 0;
        right: 0;
        height: 2px;
        background: var(--uui-color-interactive);
      }

      .tab-content {
        display: flex;
        flex-direction: column;
        gap: var(--uui-size-layout-1);
      }
    `
];
g([
  $({ attribute: !1 })
], c.prototype, "contentTypeAlias", 1);
g([
  $({ attribute: !1 })
], c.prototype, "contentType", 1);
g([
  d()
], c.prototype, "_saveError", 2);
g([
  d()
], c.prototype, "_dirty", 2);
g([
  d()
], c.prototype, "_typeError", 2);
g([
  d()
], c.prototype, "_saving", 2);
g([
  d()
], c.prototype, "_enabled", 2);
g([
  d()
], c.prototype, "_schemaType", 2);
g([
  d()
], c.prototype, "_additionalSchemas", 2);
g([
  d()
], c.prototype, "_autoMappingMode", 2);
g([
  d()
], c.prototype, "_autoMappingSuppressions", 2);
g([
  d()
], c.prototype, "_mappings", 2);
g([
  d()
], c.prototype, "_propertyTypes", 2);
g([
  d()
], c.prototype, "_sampleValues", 2);
g([
  d()
], c.prototype, "_sampleSource", 2);
g([
  d()
], c.prototype, "_activeTab", 2);
c = g([
  W("doctype-defaults-panel")
], c);
var Xe = Object.defineProperty, Qe = Object.getOwnPropertyDescriptor, k = (e, t, s, a) => {
  for (var i = a > 1 ? void 0 : a ? Qe(t, s) : t, o = e.length - 1, h; o >= 0; o--)
    (h = e[o]) && (i = (a ? h(t, s, i) : h(i)) || i);
  return a && i && Xe(t, s, i), i;
};
let x = class extends R {
  constructor() {
    super(), this._contentTypes = [], this._loadingState = "loading", this.observe(j.contentTypes, (e) => {
      this._contentTypes = e ?? [];
    }), this.observe(j.selectedAlias, (e) => {
      this._selectedAlias = e;
    }), this.observe(j.loadingState, (e) => {
      this._loadingState = e ?? "loading";
    });
  }
  get _selected() {
    return this._contentTypes.find((e) => e.alias === this._selectedAlias);
  }
  render() {
    return this._loadingState === "idle" && this._selected ? n`
        <doctype-defaults-panel
          .contentTypeAlias=${this._selected.alias}
          .contentType=${this._selected}
        ></doctype-defaults-panel>
      ` : n`
      <umb-body-layout .headline="JSON-LD Mapping Defaults">
        <p class="intro">
          Configure default JSON-LD schema mappings for each content type. Pick a content type
          from the menu on the left to get started.
        </p>

        ${f(
      this._loadingState === "loading",
      () => n`
            <div class="loading">
              <uui-loader></uui-loader>
              <p>Loading content types...</p>
            </div>
          `
    )}

        ${f(
      this._loadingState === "idle",
      () => n`<p class="empty-state">No content types found.</p>`
    )}
      </umb-body-layout>
    `;
  }
};
x.styles = U`
    :host {
      display: block;
      height: 100%;
    }

    .intro {
      color: var(--uui-color-text-alt);
      margin: 0 0 var(--uui-size-space-4);
      font-size: 0.9em;
    }

    .loading {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: var(--uui-size-space-3);
      padding: var(--uui-size-space-6) 0;
      color: var(--uui-color-text-alt);
    }

    .empty-state {
      text-align: center;
      color: var(--uui-color-text-alt);
      padding: var(--uui-size-space-5) 0;
      font-style: italic;
    }
  `;
k([
  d()
], x.prototype, "_contentTypes", 2);
k([
  d()
], x.prototype, "_selectedAlias", 2);
k([
  d()
], x.prototype, "_loadingState", 2);
x = k([
  W("json-ld-mapping-dashboard")
], x);
const pt = x;
export {
  x as JsonLdMappingDashboardElement,
  pt as default
};
//# sourceMappingURL=json-ld-mapping-dashboard.element-Uoi4vsVC.js.map
