import { css as I, property as w, state as h, customElement as U, when as f, html as n, repeat as X } from "@umbraco-cms/backoffice/external/lit";
import { UmbLitElement as W } from "@umbraco-cms/backoffice/lit-element";
import { j as P } from "./json-ld-dashboard-selection.store-DY3sNKc4.js";
import { UUITextStyles as Q } from "@umbraco-cms/backoffice/external/uui";
import { umbHttpClient as V } from "@umbraco-cms/backoffice/http-client";
import { b as Ce, h as ke, a as Z, S as ee, c as Pe } from "./bundle.manifests-DgPB8moo.js";
import { UmbControllerBase as je } from "@umbraco-cms/backoffice/class-api";
import { UmbStringState as j, UmbBooleanState as N, UmbArrayState as q, UmbObjectState as Ne } from "@umbraco-cms/backoffice/observable-api";
import { b as Ve, v as Je } from "./schema-mapping-grid.element-BwNmITM3.js";
const Be = "schema-map:doctype-defaults:", G = "/umbraco/Schema.Map/api/v1/doctype-defaults";
class Ie extends je {
  // ── Construction ──────────────────────────────────────────────────────────
  constructor(t, s) {
    super(t), this.#o = new j(void 0), this.contentTypeAlias = this.#o.asObservable(), this.#n = new N(!1), this.enabled = this.#n.asObservable(), this.#s = new j(""), this.schemaType = this.#s.asObservable(), this.#a = new q([], (a) => a), this.additionalSchemas = this.#a.asObservable(), this.#e = new q([], (a) => a.id), this.mappings = this.#e.asObservable(), this.#i = new j(void 0), this.saveError = this.#i.asObservable(), this.#p = new N(!1), this.dirty = this.#p.asObservable(), this.#r = new N(!1), this.saving = this.#r.asObservable(), this.#c = new Ne([]), this.propertyTypes = this.#c.asObservable(), this.provideContext(Ce, this), this.#o.setValue(s), this.#d(s).catch(console.error);
  }
  #o;
  #n;
  #s;
  #a;
  #e;
  #i;
  #p;
  #r;
  #c;
  // ── Persistence ───────────────────────────────────────────────────────────
  async #d(t) {
    try {
      const { data: s, response: a } = await V.get({
        url: `${G}/${t}`,
        security: [{ type: "http", scheme: "bearer" }]
      });
      if (a.ok && ke(a, s)) {
        this.#u(s), localStorage.setItem(this.#l(t), JSON.stringify(s));
        return;
      }
    } catch {
    }
    try {
      const s = localStorage.getItem(this.#l(t));
      s && this.#u(JSON.parse(s));
    } catch {
    }
  }
  #u(t) {
    const s = t.schemaType ?? "";
    this.#n.setValue(!!t.enabled && !!s), this.#s.setValue(s), this.#a.setValue(t.additionalSchemas ?? []);
    const a = (t.mappings ?? []).map(
      (i) => i.id ? i : { ...i, id: this.#h() }
    );
    this.#e.setValue(a);
  }
  /** Edits are held in memory until the editor presses Save. */
  #t() {
    this.#p.setValue(!0), this.#i.setValue(void 0);
  }
  /** Persist the current edits. Resolves true on success; failures set `saveError`. */
  async save() {
    const t = this.#o.value;
    if (!t || this.#r.value) return !1;
    const s = this.getData();
    this.#r.setValue(!0);
    try {
      const { response: a } = await V.post({
        url: G,
        body: s,
        security: [{ type: "http", scheme: "bearer" }]
      });
      return a.ok ? (localStorage.setItem(this.#l(t), JSON.stringify(s)), this.#i.setValue(void 0), this.#p.setValue(!1), !0) : (this.#i.setValue(`The server rejected the save (${a.status} ${a.statusText}).`), !1);
    } catch (a) {
      return console.error(a), this.#i.setValue("Could not reach the server."), !1;
    } finally {
      this.#r.setValue(!1);
    }
  }
  #l(t) {
    return `${Be}${t}`;
  }
  #h() {
    return crypto.randomUUID();
  }
  // ── Public API ────────────────────────────────────────────────────────────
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
  /**
   * Add a fresh blank row. Optionally pre-fill `jsonLdTerm` (e.g. from the
   * schema properties reference panel).
   */
  addMapping(t = {}) {
    const s = {
      id: this.#h(),
      propertyAlias: t.propertyAlias ?? "",
      jsonLdTerm: t.jsonLdTerm ?? ""
    };
    this.#e.appendOne(s), this.#t();
  }
  /** Update an existing row in-place, matched by `id`. */
  upsertMapping(t) {
    const s = this.#e.value ?? [], a = s.findIndex((i) => i.id === t.id);
    if (a >= 0) {
      const i = [...s];
      i[a] = t, this.#e.setValue(i);
    } else
      this.#e.appendOne(t);
    this.#t();
  }
  /** Remove a mapping row by its UUID. */
  removeMapping(t) {
    const s = (this.#e.value ?? []).filter((a) => a.id !== t);
    this.#e.setValue(s), this.#t();
  }
  /** Clear all mappings for the current content type. */
  clearMappings() {
    this.#e.setValue([]), this.#t();
  }
  /** Return the full data object for the current content type. */
  getData() {
    const t = this.#o.value;
    if (t)
      return {
        contentTypeAlias: t,
        enabled: (this.#n.value ?? !1) && !!this.#s.value,
        schemaType: this.#s.value ?? "",
        mappings: this.#e.value ?? [],
        additionalSchemas: this.#a.value ?? []
      };
  }
}
const K = {
  headline: ["title", "pagetitle", "heading", "name"],
  name: ["title", "pagetitle", "name"],
  description: ["summary", "excerpt", "intro", "teaser", "metadescription"],
  datepublished: ["publishdate", "publisheddate", "publishedat", "date", "created"],
  datemodified: ["updatedate", "modifieddate", "updatedat", "lastupdated"],
  image: ["image", "featureimage", "heroimage", "thumbnail", "mainimage"],
  "image.url": ["image", "featureimage", "heroimage", "thumbnail", "mainimage"],
  "author.name": ["author", "authorname", "byline"],
  articlebody: ["bodytext", "body", "content", "maincontent"]
}, A = (e) => e.toLowerCase().replace(/[^a-z0-9]/g, "");
function Ue(e) {
  const t = [], s = (a, i) => {
    for (const o of a) {
      const u = i ? `${i}.${o.term}` : o.term;
      o.subType ? s(Z[o.subType] ?? [], u) : t.push(u);
    }
  };
  return s(ee[e] ?? [], ""), t;
}
function We(e, t, s) {
  const a = Ue(e), i = new Set(s.map(A)), o = /* @__PURE__ */ new Map();
  for (const d of t) {
    if (i.has(A(d.alias))) continue;
    const v = A(d.alias);
    for (const _ of a) {
      const k = A(_), L = A(_.split(".").pop() ?? _);
      let S = 0;
      if (v === k || v === L ? S = 0.95 : (K[_.toLowerCase()] ?? K[L] ?? []).includes(v) ? S = 0.85 : v.length > 3 && (v.includes(L) || L.includes(v)) && (S = 0.7), !S) continue;
      const H = o.get(_);
      (!H || S > H.confidence) && o.set(_, { propertyAlias: d.alias, propertyName: d.name, jsonLdTerm: _, confidence: S });
    }
  }
  const u = [
    ["url", "@url", "Page URL", 0.9],
    ["datePublished", "@createDate", "Created date", 0.6],
    ["dateModified", "@updateDate", "Updated date", 0.6]
  ];
  for (const d of a)
    o.has(d) || (d.endsWith(".width") ? u.push([d, "@mediaWidth", "Image width", 0.9]) : d.endsWith(".height") && u.push([d, "@mediaHeight", "Image height", 0.9]));
  for (const [d, v, _, k] of u)
    a.includes(d) && !o.has(d) && o.set(d, { propertyAlias: v, propertyName: _, jsonLdTerm: d, confidence: k });
  return [...o.values()].sort((d, v) => v.confidence - d.confidence);
}
var Re = Object.defineProperty, Ye = Object.getOwnPropertyDescriptor, te = (e) => {
  throw TypeError(e);
}, $ = (e, t, s, a) => {
  for (var i = a > 1 ? void 0 : a ? Ye(t, s) : t, o = e.length - 1, u; o >= 0; o--)
    (u = e[o]) && (i = (a ? u(t, s, i) : u(i)) || i);
  return a && i && Re(t, s, i), i;
}, se = (e, t, s) => t.has(e) || te("Cannot " + s), ae = (e, t, s) => (se(e, t, "read from private field"), s ? s.call(e) : t.get(e)), Fe = (e, t, s) => t.has(e) ? te("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, s), T = (e, t, s) => (se(e, t, "access private method"), s), g, ie, J, oe, R, ne, re, B;
let b = class extends W {
  constructor() {
    super(...arguments), Fe(this, g), this.contentTypeAlias = "", this.schemaType = "", this.contentTypeProperties = [], this.mappings = [], this._mode = "disabled", this._suppressions = [], this._suppressionDraft = "";
  }
  render() {
    return n`
      <uui-box headline="Auto-Mapping Mode">
        <p class="description">
          Choose how auto-mapping suggestions should be applied to documents of this content type.
        </p>
        <div class="modes">
          ${T(this, g, B).call(this, "disabled", "Disabled", "No auto-mapping; only use explicit mappings")}
          ${T(this, g, B).call(this, "suggested", "Suggested", "Pre-fill the mapping fields with the properties we think match each schema property, for you to review and apply")}
        </div>
      </uui-box>

      ${f(this._mode === "suggested", () => T(this, g, re).call(this))}
    `;
  }
};
g = /* @__PURE__ */ new WeakSet();
ie = function(e) {
  this._mode = e.target.value;
};
J = function() {
  const e = this._suppressionDraft.trim();
  !e || this._suppressions.includes(e) || (this._suppressions = [...this._suppressions, e], this._suppressionDraft = "");
};
oe = function(e) {
  this._suppressions = this._suppressions.filter((t) => t !== e);
};
R = function() {
  const e = new Set(this.mappings.filter((a) => a.propertyAlias).map((a) => a.jsonLdTerm)), t = {}, s = We(
    this.schemaType,
    this.contentTypeProperties.map((a) => ({ alias: a.alias, name: a.name })),
    this._suppressions
  );
  for (const a of s)
    e.has(a.jsonLdTerm) || (t[a.jsonLdTerm] = { propertyAlias: a.propertyAlias, confidence: a.confidence });
  return t;
};
ne = function() {
  for (const [e, t] of Object.entries(ae(this, g, R)))
    this.dispatchEvent(
      new CustomEvent("term-alias-change", {
        detail: { term: e, alias: t.propertyAlias },
        bubbles: !0,
        composed: !0
      })
    );
};
re = function() {
  if (!this.schemaType)
    return n`<uui-box><p class="description">Choose a schema type on the Basic tab to see suggestions.</p></uui-box>`;
  const e = ae(this, g, R), t = Object.keys(e).length;
  return n`
      <uui-box headline="Suppressions">
        <p class="description">Property aliases that should never be suggested.</p>
        ${f(
    this._suppressions.length > 0,
    () => n`
            <ul class="suppressions">
              ${X(
      this._suppressions,
      (s) => s,
      (s) => n`
                  <li>
                    <code>${s}</code>
                    <uui-button compact look="secondary" color="danger" label="Remove ${s}" @click=${() => T(this, g, oe).call(this, s)}>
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
            @keydown=${(s) => s.key === "Enter" && T(this, g, J).call(this)}
          ></uui-input>
          <uui-button look="secondary" label="Add suppression" @click=${T(this, g, J)}>Add</uui-button>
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
            @click=${T(this, g, ne)}
          >
            Apply ${t} suggestion${t === 1 ? "" : "s"}
          </uui-button>
        </div>
      </uui-box>
    `;
};
B = function(e, t, s) {
  return n`
      <label class="mode">
        <input
          type="radio"
          name="auto-mapping-mode"
          .value=${e}
          .checked=${this._mode === e}
          @change=${T(this, g, ie)}
        />
        <span class="mode-text">
          <strong>${t}</strong>
          <span class="description-text">${s}</span>
        </span>
      </label>
    `;
};
b.styles = [
  Q,
  I`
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
$([
  w({ attribute: !1 })
], b.prototype, "contentTypeAlias", 2);
$([
  w({ attribute: !1 })
], b.prototype, "schemaType", 2);
$([
  w({ attribute: !1 })
], b.prototype, "contentTypeProperties", 2);
$([
  w({ attribute: !1 })
], b.prototype, "mappings", 2);
$([
  h()
], b.prototype, "_mode", 2);
$([
  h()
], b.prototype, "_suppressions", 2);
$([
  h()
], b.prototype, "_suppressionDraft", 2);
b = $([
  U("auto-mapping-tab")
], b);
var He = Object.defineProperty, qe = Object.getOwnPropertyDescriptor, pe = (e) => {
  throw TypeError(e);
}, y = (e, t, s, a) => {
  for (var i = a > 1 ? void 0 : a ? qe(t, s) : t, o = e.length - 1, u; o >= 0; o--)
    (u = e[o]) && (i = (a ? u(t, s, i) : u(i)) || i);
  return a && i && He(t, s, i), i;
}, Y = (e, t, s) => t.has(e) || pe("Cannot " + s), l = (e, t, s) => (Y(e, t, "read from private field"), s ? s.call(e) : t.get(e)), M = (e, t, s) => t.has(e) ? pe("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, s), D = (e, t, s, a) => (Y(e, t, "write to private field"), t.set(e, s), s), p = (e, t, s) => (Y(e, t, "access private method"), s), Ge = (e, t, s, a) => ({
  set _(i) {
    D(e, t, i);
  },
  get _() {
    return l(e, t, a);
  }
}), c, O, E, r, le, ce, ue, he, de, me, fe, ye, ge, ve, z, be, _e, Te, $e, xe, Se, we, Ae, Ee, De, Oe, Le, Me, F, ze;
let m = class extends W {
  constructor() {
    super(...arguments), M(this, r), M(this, c), this._contentTypeAlias = "", this._dirty = !1, this._typeError = !1, this._saving = !1, this._enabled = !1, this._schemaType = "", this._additionalSchemas = [], this._mappings = [], this._propertyTypes = [], this._sampleValues = {}, M(this, O), M(this, E, 0), this._activeTab = "basic";
  }
  set contentTypeAlias(e) {
    e !== this._contentTypeAlias && (this._contentTypeAlias = e, p(this, r, le).call(this));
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
    super.disconnectedCallback(), clearTimeout(l(this, O)), l(this, c)?.destroy(), D(this, c, void 0);
  }
  // ── Render ───────────────────────────────────────────────────────────────
  render() {
    return this._contentTypeAlias ? n`
      <umb-body-layout headline="JSON-LD Mapping Defaults">
        <div class="layout">
          <p class="intro">
            Default JSON-LD schema mappings for this content type. They apply to all content of
            this type unless overridden on the page itself. Changes take effect when you press Save.
          </p>
          <uui-box headline="${this.contentType?.name ?? this._contentTypeAlias}">
            ${p(this, r, be).call(this)}
            <div class="tab-content">
              ${f(this._activeTab === "basic", () => p(this, r, $e).call(this))}
              ${f(this._activeTab === "auto-mapping", () => p(this, r, we).call(this))}
              ${f(this._activeTab === "manual", () => p(this, r, Ae).call(this))}
            </div>
          </uui-box>
        </div>
        ${p(this, r, Te).call(this)}
      </umb-body-layout>
    ` : n`
        <div class="empty-panel">
          <uui-icon name="icon-brackets"></uui-icon>
          <p>Select a content type on the left to configure its default JSON-LD mappings.</p>
        </div>
      `;
  }
};
c = /* @__PURE__ */ new WeakMap();
O = /* @__PURE__ */ new WeakMap();
E = /* @__PURE__ */ new WeakMap();
r = /* @__PURE__ */ new WeakSet();
le = function() {
  l(this, c)?.destroy(), D(this, c, void 0), this._activeTab = "basic", this._typeError = !1, this._contentTypeAlias && (D(this, c, new Ie(this, this._contentTypeAlias)), this.observe(l(this, c).dirty, (e) => {
    this._dirty = e ?? !1;
  }, "jsonLdDefaultDirty"), this.observe(l(this, c).saving, (e) => {
    this._saving = e ?? !1;
  }, "jsonLdDefaultSaving"), this.observe(l(this, c).saveError, (e) => {
    this._saveError = e;
  }, "jsonLdDefaultSaveError"), this.observe(l(this, c).enabled, (e) => {
    this._enabled = e ?? !1;
  }, "jsonLdDefaultEnabled"), this.observe(l(this, c).schemaType, (e) => {
    this._schemaType = e ?? "";
  }, "jsonLdDefaultSchemaType"), this.observe(l(this, c).additionalSchemas, (e) => {
    this._additionalSchemas = e ?? [];
  }, "jsonLdDefaultAdditionalSchemas"), this.observe(l(this, c).mappings, (e) => {
    this._mappings = e ?? [], p(this, r, ce).call(this);
  }, "jsonLdDefaultMappings"));
};
ce = function() {
  clearTimeout(l(this, O)), D(this, O, setTimeout(() => p(this, r, ue).call(this), 300));
};
ue = async function() {
  const e = this._contentTypeAlias;
  if (!e) return;
  const t = ++Ge(this, E)._;
  try {
    const { data: s, response: a } = await V.post({
      url: `/umbraco/Schema.Map/api/v1/doctype-defaults/${e}/sample-values`,
      body: this._mappings.filter((o) => o.jsonLdTerm && o.propertyAlias),
      security: [{ type: "http", scheme: "bearer" }]
    });
    if (t !== l(this, E)) return;
    const i = a.ok ? s : void 0;
    this._sampleValues = i?.values ?? {}, this._sampleSource = i?.sourceName ?? void 0;
  } catch {
    if (t !== l(this, E)) return;
    this._sampleValues = {}, this._sampleSource = void 0;
  }
};
he = function() {
  return [...this._mappings].sort((e, t) => {
    const s = !e.jsonLdTerm, a = !t.jsonLdTerm;
    if (s !== a) return s ? 1 : -1;
    const i = e.jsonLdTerm.split(".")[0], o = t.jsonLdTerm.split(".")[0];
    return i !== o ? i.localeCompare(o) : e.jsonLdTerm.localeCompare(t.jsonLdTerm);
  });
};
de = function(e) {
  return e.split(".").length - 1;
};
me = function(e) {
  l(this, c)?.setEnabled(e.target.checked);
};
fe = function(e) {
  this._typeError = !1, l(this, c)?.setSchemaType(e.detail.value);
};
ye = function(e) {
  l(this, c)?.upsertMapping(e.detail.mapping);
};
ge = function(e) {
  l(this, c)?.removeMapping(e.detail.id);
};
ve = function() {
  confirm("Clear all JSON-LD mappings for this content type?") && l(this, c)?.clearMappings();
};
z = function(e) {
  this._activeTab = e;
};
be = function() {
  return n`
      <div class="tab-navigation">
        <button
          class="tab-button ${this._activeTab === "basic" ? "active" : ""}"
          @click=${() => p(this, r, z).call(this, "basic")}
        >
          Basic Settings
        </button>
        ${f(
    this._enabled,
    () => n`
            <button
              class="tab-button ${this._activeTab === "auto-mapping" ? "active" : ""}"
              @click=${() => p(this, r, z).call(this, "auto-mapping")}
            >
              Auto-Mapping
            </button>
            <button
              class="tab-button ${this._activeTab === "manual" ? "active" : ""}"
              @click=${() => p(this, r, z).call(this, "manual")}
            >
              Manual Mappings
            </button>
          `
  )}
      </div>
    `;
};
_e = async function() {
  if (this._enabled && !this._schemaType) {
    this._typeError = !0;
    return;
  }
  this._typeError = !1, await l(this, c)?.save();
};
Te = function() {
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
          @click=${p(this, r, _e)}
        >Save</uui-button>
      </umb-footer-layout>
    `;
};
$e = function() {
  return n`
      ${p(this, r, Ee).call(this)}
      ${f(this._enabled, () => n`
        ${p(this, r, De).call(this)}
        ${f(!!this._schemaType, () => n`
          ${p(this, r, xe).call(this)}
          ${p(this, r, Se).call(this)}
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
          ${Pe.map(
    (e) => n`
              <uui-checkbox
                label="${e.label}"
                .checked=${this._additionalSchemas.includes(e.type)}
                @change=${(t) => l(this, c)?.toggleAdditionalSchema(e.type, t.target.checked)}
              >
                <strong>${e.label}</strong> <span class="description">— ${e.description}</span>
              </uui-checkbox>
            `
  )}
        </div>
      </uui-box>
    `;
};
Se = function() {
  const e = Ve(this._schemaType, this._mappings, this._sampleValues, this._additionalSchemas, !!this._sampleSource);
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
          .result=${Je(this._schemaType, this._mappings, this._sampleValues, !!this._sampleSource)}
        ></json-ld-validation-status>
        <pre class="example-output"><code>${JSON.stringify(e, null, 2)}</code></pre>
      </uui-box>
    `;
};
we = function() {
  return n`
      <auto-mapping-tab
        .contentTypeAlias=${this._contentTypeAlias}
        .schemaType=${this._schemaType}
        .contentTypeProperties=${this._propertyTypes}
        .mappings=${this._mappings}
        @term-alias-change=${p(this, r, F)}
      ></auto-mapping-tab>
    `;
};
Ae = function() {
  return n`
      ${p(this, r, ze).call(this)}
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
            @change=${p(this, r, me)}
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
            @change=${p(this, r, fe)}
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
      e.add(o), i.subType && t(Z[i.subType] ?? [], o);
    }
  };
  return t(ee[this._schemaType] ?? [], ""), e;
};
Me = function(e, t) {
  const s = p(this, r, Oe).call(this, e);
  if (!t) {
    s && l(this, c)?.removeMapping(s.id);
    return;
  }
  s ? l(this, c)?.upsertMapping({ ...s, propertyAlias: t }) : l(this, c)?.addMapping({ jsonLdTerm: e, propertyAlias: t });
};
F = function(e) {
  p(this, r, Me).call(this, e.detail.term, e.detail.alias);
};
ze = function() {
  const e = l(this, r, Le), t = l(this, r, he).filter((s) => !e.has(s.jsonLdTerm));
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
              @term-alias-change=${p(this, r, F)}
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
              ${X(
      t,
      (s) => s.id,
      (s) => n`
                  <json-ld-mapping-row
                    .mapping=${s}
                    .availablePropertyTypes=${this._propertyTypes}
                    .schemaTerms=${[...e]}
                    .depth=${p(this, r, de).call(this, s.jsonLdTerm)}
                    @mapping-change=${p(this, r, ye)}
                    @mapping-remove=${p(this, r, ge)}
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
              <uui-button look="secondary" color="danger" label="Clear all mappings" @click=${p(this, r, ve)}>
                <uui-icon name="icon-trash"></uui-icon>
                Clear all
              </uui-button>
            </div>
          `
  )}
      </uui-box>
    `;
};
m.styles = [
  Q,
  I`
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

      /* ── Mapping table ── */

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

      /* ── Tab Navigation ── */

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
y([
  w({ attribute: !1 })
], m.prototype, "contentTypeAlias", 1);
y([
  w({ attribute: !1 })
], m.prototype, "contentType", 1);
y([
  h()
], m.prototype, "_saveError", 2);
y([
  h()
], m.prototype, "_dirty", 2);
y([
  h()
], m.prototype, "_typeError", 2);
y([
  h()
], m.prototype, "_saving", 2);
y([
  h()
], m.prototype, "_enabled", 2);
y([
  h()
], m.prototype, "_schemaType", 2);
y([
  h()
], m.prototype, "_additionalSchemas", 2);
y([
  h()
], m.prototype, "_mappings", 2);
y([
  h()
], m.prototype, "_propertyTypes", 2);
y([
  h()
], m.prototype, "_sampleValues", 2);
y([
  h()
], m.prototype, "_sampleSource", 2);
y([
  h()
], m.prototype, "_activeTab", 2);
m = y([
  U("doctype-defaults-panel")
], m);
var Ke = Object.defineProperty, Xe = Object.getOwnPropertyDescriptor, C = (e, t, s, a) => {
  for (var i = a > 1 ? void 0 : a ? Xe(t, s) : t, o = e.length - 1, u; o >= 0; o--)
    (u = e[o]) && (i = (a ? u(t, s, i) : u(i)) || i);
  return a && i && Ke(t, s, i), i;
};
let x = class extends W {
  constructor() {
    super(), this._contentTypes = [], this._loadingState = "loading", this.observe(P.contentTypes, (e) => {
      this._contentTypes = e ?? [];
    }), this.observe(P.selectedAlias, (e) => {
      this._selectedAlias = e;
    }), this.observe(P.loadingState, (e) => {
      this._loadingState = e ?? "loading";
    });
  }
  get _selected() {
    return this._contentTypes.find((e) => e.alias === this._selectedAlias);
  }
  // ── Render ───────────────────────────────────────────────────────────────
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
x.styles = I`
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
C([
  h()
], x.prototype, "_contentTypes", 2);
C([
  h()
], x.prototype, "_selectedAlias", 2);
C([
  h()
], x.prototype, "_loadingState", 2);
x = C([
  U("json-ld-mapping-dashboard")
], x);
const rt = x;
export {
  x as JsonLdMappingDashboardElement,
  rt as default
};
//# sourceMappingURL=json-ld-mapping-dashboard.element-BhFYdgpJ.js.map
