import { css as U, property as $, state as h, customElement as B, when as y, html as o, repeat as Z } from "@umbraco-cms/backoffice/external/lit";
import { UmbLitElement as W } from "@umbraco-cms/backoffice/lit-element";
import { j as P } from "./json-ld-dashboard-selection.store-DY3sNKc4.js";
import { UUITextStyles as ee } from "@umbraco-cms/backoffice/external/uui";
import { combineLatest as je } from "@umbraco-cms/backoffice/external/rxjs";
import { UMB_CURRENT_USER_CONTEXT as Ne } from "@umbraco-cms/backoffice/current-user";
import { b as Ie, c as Ve, h as Je, a as te, S as se, d as Ue } from "./bundle.manifests-DBB4jSVF.js";
import { umbHttpClient as I } from "@umbraco-cms/backoffice/http-client";
import { UmbControllerBase as Be } from "@umbraco-cms/backoffice/class-api";
import { UmbStringState as j, UmbBooleanState as N, UmbArrayState as K, UmbObjectState as We } from "@umbraco-cms/backoffice/observable-api";
import { S as Re } from "./schema-entries.model-DAKgoDlB.js";
import { b as Ye, v as Fe } from "./schema-entries-bar.element-C-nn2xT0.js";
function He(e, t) {
  e.consumeContext(Ne, (s) => {
    s && e.observe(
      je([s.isAdmin, s.fallbackPermissions]),
      ([i, a]) => t(!!i || (a ?? []).includes(Ie)),
      "schemaMapCanEditDefaults"
    );
  });
}
const qe = "schema-map:doctype-defaults:", X = "/umbraco/Schema.Map/api/v1/doctype-defaults";
class Ge extends Be {
  constructor(t, s) {
    super(t), this.#a = new j(void 0), this.contentTypeAlias = this.#a.asObservable(), this.#o = new N(!1), this.enabled = this.#o.asObservable(), this.#e = new Re(), this.entries = this.#e.entries, this.activeEntryId = this.#e.activeId, this.schemaType = this.#e.schemaType, this.mappings = this.#e.mappings, this.#s = new K([], (i) => i), this.additionalSchemas = this.#s.asObservable(), this.#n = new j("disabled"), this.autoMappingMode = this.#n.asObservable(), this.#r = new K([], (i) => i), this.autoMappingSuppressions = this.#r.asObservable(), this.#i = new j(void 0), this.saveError = this.#i.asObservable(), this.#l = new N(!1), this.dirty = this.#l.asObservable(), this.#p = new N(!1), this.saving = this.#p.asObservable(), this.#c = new We([]), this.propertyTypes = this.#c.asObservable(), this.provideContext(Ve, this), this.#a.setValue(s), this.#d(s).catch(console.error);
  }
  #a;
  #o;
  #e;
  #s;
  #n;
  #r;
  #i;
  #l;
  #p;
  #c;
  async #d(t) {
    try {
      const { data: s, response: i } = await I.get({
        url: `${X}/${t}`,
        security: [{ type: "http", scheme: "bearer" }]
      });
      if (i.ok && Je(i, s)) {
        this.#h(s), localStorage.setItem(this.#u(t), JSON.stringify(s));
        return;
      }
    } catch {
    }
    try {
      const s = localStorage.getItem(this.#u(t));
      s && this.#h(JSON.parse(s));
    } catch {
    }
  }
  #h(t) {
    this.#e.load(t.schemas), this.#o.setValue(!!t.enabled && this.#e.toData().length > 0), this.#s.setValue(t.additionalSchemas ?? []), this.#n.setValue(t.autoMappingMode ?? "disabled"), this.#r.setValue(t.autoMappingSuppressions ?? []);
  }
  /** Edits are held in memory until the editor presses Save. */
  #t() {
    this.#l.setValue(!0), this.#i.setValue(void 0);
  }
  /** Persist the current edits. Resolves true on success; failures set `saveError`. */
  async save() {
    const t = this.#a.value;
    if (!t || this.#p.value) return !1;
    const s = this.getData();
    this.#p.setValue(!0);
    try {
      const { response: i } = await I.post({
        url: X,
        body: s,
        security: [{ type: "http", scheme: "bearer" }]
      });
      return i.ok ? (localStorage.setItem(this.#u(t), JSON.stringify(s)), this.#i.setValue(void 0), this.#l.setValue(!1), !0) : (this.#i.setValue(`The server rejected the save (${i.status} ${i.statusText}).`), !1);
    } catch (i) {
      return console.error(i), this.#i.setValue("Could not reach the server."), !1;
    } finally {
      this.#p.setValue(!1);
    }
  }
  #u(t) {
    return `${qe}${t}`;
  }
  #m() {
    return crypto.randomUUID();
  }
  setEnabled(t) {
    this.#o.setValue(t), this.#t();
  }
  setSchemaType(t) {
    this.#e.setSchemaType(t), this.#t();
  }
  selectEntry(t) {
    this.#e.select(t);
  }
  addEntry() {
    this.#e.add();
  }
  removeEntry(t) {
    this.#e.remove(t), this.#t();
  }
  /** Include or exclude a sitewide schema (e.g. "BreadcrumbList") on this content type. */
  toggleAdditionalSchema(t, s) {
    const i = this.#s.value ?? [], a = s ? [...i.filter((n) => n !== t), t] : i.filter((n) => n !== t);
    this.#s.setValue(a), this.#t();
  }
  setAutoMappingMode(t) {
    this.#n.setValue(t), this.#t();
  }
  setAutoMappingSuppressions(t) {
    this.#r.setValue(t), this.#t();
  }
  /** Adds a blank row, optionally pre-filled with `jsonLdTerm`. */
  addMapping(t = {}) {
    this.#e.addMapping({
      id: this.#m(),
      propertyAlias: t.propertyAlias ?? "",
      jsonLdTerm: t.jsonLdTerm ?? ""
    }), this.#t();
  }
  upsertMapping(t) {
    this.#e.upsertMapping(t), this.#t();
  }
  removeMapping(t) {
    this.#e.removeMapping(t), this.#t();
  }
  clearMappings() {
    this.#e.setMappings([]), this.#t();
  }
  getData() {
    const t = this.#a.value;
    if (t)
      return {
        contentTypeAlias: t,
        enabled: (this.#o.value ?? !1) && this.#e.toData().length > 0,
        schemas: this.#e.toData(),
        additionalSchemas: this.#s.value ?? [],
        autoMappingMode: this.#n.value ?? "disabled",
        autoMappingSuppressions: this.#r.value ?? []
      };
  }
}
const Q = {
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
function Ke(e) {
  const t = [], s = (i, a) => {
    for (const n of i) {
      const m = a ? `${a}.${n.term}` : n.term;
      n.subType ? s(te[n.subType] ?? [], m) : t.push(m);
    }
  };
  return s(se[e] ?? [], ""), t;
}
function Xe(e, t, s) {
  const i = Ke(e), a = new Set(s.map(M)), n = /* @__PURE__ */ new Map();
  for (const g of t) {
    if (a.has(M(g.alias))) continue;
    const _ = M(g.alias);
    for (const T of i) {
      const k = M(T), C = M(T.split(".").pop() ?? T);
      let E = 0;
      if (_ === k || _ === C ? E = 0.95 : (Q[T.toLowerCase()] ?? Q[C] ?? []).includes(_) ? E = 0.85 : _.length > 3 && (_.includes(C) || C.includes(_)) && (E = 0.7), !E) continue;
      const G = n.get(T);
      (!G || E > G.confidence) && n.set(T, { propertyAlias: g.alias, propertyName: g.name, jsonLdTerm: T, confidence: E });
    }
  }
  const m = [
    ["url", "@url", "Page URL", 0.9],
    ["name", "@name", "Node name", 0.5],
    ["headline", "@name", "Node name", 0.5],
    ["datePublished", "@createDate", "Created date", 0.6],
    ["dateModified", "@updateDate", "Updated date", 0.6]
  ];
  for (const g of i)
    n.has(g) || (g.endsWith(".width") ? m.push([g, "@mediaWidth", "Image width", 0.9]) : g.endsWith(".height") && m.push([g, "@mediaHeight", "Image height", 0.9]));
  for (const [g, _, T, k] of m)
    i.includes(g) && !n.has(g) && n.set(g, { propertyAlias: _, propertyName: T, jsonLdTerm: g, confidence: k });
  return [...n.values()].sort((g, _) => _.confidence - g.confidence);
}
var Qe = Object.defineProperty, Ze = Object.getOwnPropertyDescriptor, ie = (e) => {
  throw TypeError(e);
}, S = (e, t, s, i) => {
  for (var a = i > 1 ? void 0 : i ? Ze(t, s) : t, n = e.length - 1, m; n >= 0; n--)
    (m = e[n]) && (a = (i ? m(t, s, a) : m(a)) || a);
  return i && a && Qe(t, s, a), a;
}, ae = (e, t, s) => t.has(e) || ie("Cannot " + s), oe = (e, t, s) => (ae(e, t, "read from private field"), s ? s.call(e) : t.get(e)), et = (e, t, s) => t.has(e) ? ie("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, s), v = (e, t, s) => (ae(e, t, "access private method"), s), f, R, ne, re, Y, V, pe, F, le, ue, J;
let b = class extends W {
  constructor() {
    super(...arguments), et(this, f), this.contentTypeAlias = "", this.schemaType = "", this.contentTypeProperties = [], this.mappings = [], this.mode = "disabled", this.suppressions = [], this.dismissed = [], this._suppressionDraft = "";
  }
  render() {
    return o`
      <uui-box headline="Auto-Mapping Mode">
        <p class="description">
          Choose how auto-mapping suggestions should be applied to documents of this content type.
        </p>
        <div class="modes">
          ${v(this, f, J).call(this, "disabled", "Disabled", "No auto-mapping; only use explicit mappings")}
          ${v(this, f, J).call(this, "suggested", "Suggested", "Pre-fill the mapping fields with the properties we think match each schema property, for you to review and apply")}
        </div>
      </uui-box>

      ${y(this.mode === "suggested", () => v(this, f, ue).call(this))}
    `;
  }
};
f = /* @__PURE__ */ new WeakSet();
R = function(e) {
  return `${this.schemaType}|${e}`;
};
ne = function(e) {
  const { term: t, alias: s } = e.detail;
  s || this.dispatchEvent(new CustomEvent("suggestion-dismiss", { detail: { key: v(this, f, R).call(this, t) } }));
};
re = function(e) {
  this.dispatchEvent(new CustomEvent("mode-change", { detail: e.target.value }));
};
Y = function(e) {
  this.dispatchEvent(new CustomEvent("suppressions-change", { detail: e }));
};
V = function() {
  const e = this._suppressionDraft.trim();
  !e || this.suppressions.includes(e) || (v(this, f, Y).call(this, [...this.suppressions, e]), this._suppressionDraft = "");
};
pe = function(e) {
  v(this, f, Y).call(this, this.suppressions.filter((t) => t !== e));
};
F = function() {
  const e = new Set(this.mappings.filter((i) => i.propertyAlias).map((i) => i.jsonLdTerm)), t = {}, s = Xe(
    this.schemaType,
    this.contentTypeProperties.map((i) => ({ alias: i.alias, name: i.name })),
    this.suppressions
  );
  for (const i of s)
    !e.has(i.jsonLdTerm) && !this.dismissed.includes(v(this, f, R).call(this, i.jsonLdTerm)) && (t[i.jsonLdTerm] = { propertyAlias: i.propertyAlias, confidence: i.confidence });
  return t;
};
le = function() {
  for (const [e, t] of Object.entries(oe(this, f, F)))
    this.dispatchEvent(
      new CustomEvent("term-alias-change", {
        detail: { term: e, alias: t.propertyAlias },
        bubbles: !0,
        composed: !0
      })
    );
};
ue = function() {
  if (!this.schemaType)
    return o`<uui-box><p class="description">Choose a schema type on the Basic tab to see suggestions.</p></uui-box>`;
  const e = oe(this, f, F), t = Object.keys(e).length;
  return o`
      <uui-box headline="Suppressions">
        <p class="description">Property aliases that should never be suggested.</p>
        ${y(
    this.suppressions.length > 0,
    () => o`
            <ul class="suppressions">
              ${Z(
      this.suppressions,
      (s) => s,
      (s) => o`
                  <li>
                    <code>${s}</code>
                    <uui-button compact look="secondary" color="danger" label="Remove ${s}" @click=${() => v(this, f, pe).call(this, s)}>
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
            @keydown=${(s) => s.key === "Enter" && v(this, f, V).call(this)}
          ></uui-input>
          <uui-button look="secondary" label="Add suppression" @click=${v(this, f, V)}>Add</uui-button>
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
          @term-alias-change=${v(this, f, ne)}
        ></schema-mapping-grid>
        <div class="apply-row">
          <uui-button
            look="primary"
            color="positive"
            label="Apply suggestions"
            ?disabled=${t === 0}
            @click=${v(this, f, le)}
          >
            Apply ${t} suggestion${t === 1 ? "" : "s"}
          </uui-button>
        </div>
      </uui-box>
    `;
};
J = function(e, t, s) {
  return o`
      <label class="mode">
        <input
          type="radio"
          name="auto-mapping-mode"
          .value=${e}
          .checked=${this.mode === e}
          @change=${v(this, f, re)}
        />
        <span class="mode-text">
          <strong>${t}</strong>
          <span class="description-text">${s}</span>
        </span>
      </label>
    `;
};
b.styles = [
  ee,
  U`
      :host { display: flex; flex-direction: column; gap: var(--uui-size-layout-1); }
      .description, .description-text { color: var(--uui-color-text-alt); }
      .description { margin: 0 0 var(--uui-size-space-3); }
      .modes { display: flex; flex-direction: column; gap: var(--uui-size-space-3); }
      .mode { display: flex; align-items: flex-start; gap: var(--uui-size-space-3); cursor: pointer; }
      .mode-text { display: flex; flex-direction: column; }
      .description-text { font-size: 0.875em; }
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
], b.prototype, "contentTypeAlias", 2);
S([
  $({ attribute: !1 })
], b.prototype, "schemaType", 2);
S([
  $({ attribute: !1 })
], b.prototype, "contentTypeProperties", 2);
S([
  $({ attribute: !1 })
], b.prototype, "mappings", 2);
S([
  $({ attribute: !1 })
], b.prototype, "mode", 2);
S([
  $({ attribute: !1 })
], b.prototype, "suppressions", 2);
S([
  $({ attribute: !1 })
], b.prototype, "dismissed", 2);
S([
  h()
], b.prototype, "_suppressionDraft", 2);
b = S([
  B("auto-mapping-tab")
], b);
var tt = Object.defineProperty, st = Object.getOwnPropertyDescriptor, ce = (e) => {
  throw TypeError(e);
}, d = (e, t, s, i) => {
  for (var a = i > 1 ? void 0 : i ? st(t, s) : t, n = e.length - 1, m; n >= 0; n--)
    (m = e[n]) && (a = (i ? m(t, s, a) : m(a)) || a);
  return i && a && tt(t, s, a), a;
}, H = (e, t, s) => t.has(e) || ce("Cannot " + s), r = (e, t, s) => (H(e, t, "read from private field"), s ? s.call(e) : t.get(e)), L = (e, t, s) => t.has(e) ? ce("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, s), A = (e, t, s, i) => (H(e, t, "write to private field"), t.set(e, s), s), u = (e, t, s) => (H(e, t, "access private method"), s), it = (e, t, s, i) => ({
  set _(a) {
    A(e, t, a);
  },
  get _() {
    return r(e, t, i);
  }
}), p, D, w, l, he, de, me, ge, fe, ye, ve, be, _e, Te, O, $e, Se, xe, Ee, Me, we, Ae, De, Ce, Le, Oe, ze, ke, q, Pe;
let c = class extends W {
  constructor() {
    super(), L(this, l), L(this, p), this._contentTypeAlias = "", this._dirty = !1, this._canEdit = !1, this._typeError = !1, this._saving = !1, this._enabled = !1, this._entries = [], this._activeEntryId = "", this._schemaType = "", this._additionalSchemas = [], this._dismissedSuggestions = [], this._autoMappingMode = "disabled", this._autoMappingSuppressions = [], this._mappings = [], this._propertyTypes = [], this._sampleValues = {}, L(this, D), L(this, w, 0), this._activeTab = "basic", He(this, (e) => {
      this._canEdit = e;
    });
  }
  set contentTypeAlias(e) {
    e !== this._contentTypeAlias && (this._contentTypeAlias = e, u(this, l, he).call(this));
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
    super.disconnectedCallback(), clearTimeout(r(this, D)), r(this, p)?.destroy(), A(this, p, void 0);
  }
  render() {
    return this._contentTypeAlias ? o`
      <umb-body-layout headline="JSON-LD Mapping Defaults">
        <div class="layout">
          <p class="intro">
            Default JSON-LD schema mappings for this content type. They apply to all content of
            this type unless overridden on the page itself. Changes take effect when you press Save.
          </p>
          ${y(!this._canEdit, () => o`
            <p class="read-only" role="status">
              <uui-icon name="icon-lock"></uui-icon>
              You can view these defaults but don't have permission to edit them.
            </p>
          `)}
          <uui-box headline="${this.contentType?.name ?? this._contentTypeAlias}">
            ${y(this._enabled, () => o`
              <schema-entries-bar
                .entries=${this._entries}
                .activeId=${this._activeEntryId}
                @entry-select=${(e) => r(this, p)?.selectEntry(e.detail.id)}
                @entry-add=${() => r(this, p)?.addEntry()}
                @entry-remove=${(e) => r(this, p)?.removeEntry(e.detail.id)}
              ></schema-entries-bar>
            `)}
            ${u(this, l, $e).call(this)}
            <div class="tab-content" ?inert=${!this._canEdit}>
              ${y(this._activeTab === "basic", () => u(this, l, Ee).call(this))}
              ${y(this._activeTab === "auto-mapping", () => u(this, l, Ae).call(this))}
              ${y(this._activeTab === "manual", () => u(this, l, De).call(this))}
            </div>
          </uui-box>
        </div>
        ${u(this, l, xe).call(this)}
      </umb-body-layout>
    ` : o`
        <div class="empty-panel">
          <uui-icon name="icon-brackets"></uui-icon>
          <p>Select a content type on the left to configure its default JSON-LD mappings.</p>
        </div>
      `;
  }
};
p = /* @__PURE__ */ new WeakMap();
D = /* @__PURE__ */ new WeakMap();
w = /* @__PURE__ */ new WeakMap();
l = /* @__PURE__ */ new WeakSet();
he = function() {
  r(this, p)?.destroy(), A(this, p, void 0), this._activeTab = "basic", this._typeError = !1, this._dismissedSuggestions = [], this._contentTypeAlias && (A(this, p, new Ge(this, this._contentTypeAlias)), this.observe(r(this, p).dirty, (e) => {
    this._dirty = e ?? !1;
  }, "jsonLdDefaultDirty"), this.observe(r(this, p).saving, (e) => {
    this._saving = e ?? !1;
  }, "jsonLdDefaultSaving"), this.observe(r(this, p).saveError, (e) => {
    this._saveError = e;
  }, "jsonLdDefaultSaveError"), this.observe(r(this, p).enabled, (e) => {
    this._enabled = e ?? !1;
  }, "jsonLdDefaultEnabled"), this.observe(r(this, p).entries, (e) => {
    this._entries = e ?? [];
  }, "jsonLdDefaultEntries"), this.observe(r(this, p).activeEntryId, (e) => {
    this._activeEntryId = e ?? "";
  }, "jsonLdDefaultActiveEntry"), this.observe(r(this, p).schemaType, (e) => {
    this._schemaType = e ?? "";
  }, "jsonLdDefaultSchemaType"), this.observe(r(this, p).additionalSchemas, (e) => {
    this._additionalSchemas = e ?? [];
  }, "jsonLdDefaultAdditionalSchemas"), this.observe(r(this, p).autoMappingMode, (e) => {
    this._autoMappingMode = e ?? "disabled";
  }, "jsonLdDefaultAutoMode"), this.observe(r(this, p).autoMappingSuppressions, (e) => {
    this._autoMappingSuppressions = e ?? [];
  }, "jsonLdDefaultAutoSuppressions"), this.observe(r(this, p).mappings, (e) => {
    this._mappings = e ?? [], u(this, l, de).call(this);
  }, "jsonLdDefaultMappings"));
};
de = function() {
  clearTimeout(r(this, D)), A(this, D, setTimeout(() => u(this, l, me).call(this), 300));
};
me = async function() {
  const e = this._contentTypeAlias;
  if (!e) return;
  const t = ++it(this, w)._;
  try {
    const { data: s, response: i } = await I.post({
      url: `/umbraco/Schema.Map/api/v1/doctype-defaults/${e}/sample-values`,
      body: this._mappings.filter((n) => n.jsonLdTerm && n.propertyAlias),
      security: [{ type: "http", scheme: "bearer" }]
    });
    if (t !== r(this, w)) return;
    const a = i.ok ? s : void 0;
    this._sampleValues = a?.values ?? {}, this._sampleSource = a?.sourceName ?? void 0;
  } catch {
    if (t !== r(this, w)) return;
    this._sampleValues = {}, this._sampleSource = void 0;
  }
};
ge = function() {
  return [...this._mappings].sort((e, t) => {
    const s = !e.jsonLdTerm, i = !t.jsonLdTerm;
    if (s !== i) return s ? 1 : -1;
    const a = e.jsonLdTerm.split(".")[0], n = t.jsonLdTerm.split(".")[0];
    return a !== n ? a.localeCompare(n) : e.jsonLdTerm.localeCompare(t.jsonLdTerm);
  });
};
fe = function(e) {
  return e.split(".").length - 1;
};
ye = function(e) {
  r(this, p)?.setEnabled(e.target.checked);
};
ve = function(e) {
  this._typeError = !1, r(this, p)?.setSchemaType(e.detail.value);
};
be = function(e) {
  r(this, p)?.upsertMapping(e.detail.mapping);
};
_e = function(e) {
  r(this, p)?.removeMapping(e.detail.id);
};
Te = function() {
  confirm("Clear all JSON-LD mappings for this content type?") && r(this, p)?.clearMappings();
};
O = function(e) {
  this._activeTab = e;
};
$e = function() {
  return o`
      <div class="tab-navigation">
        <button
          class="tab-button ${this._activeTab === "basic" ? "active" : ""}"
          @click=${() => u(this, l, O).call(this, "basic")}
        >
          Basic Settings
        </button>
        ${y(
    this._enabled,
    () => o`
            <button
              class="tab-button ${this._activeTab === "auto-mapping" ? "active" : ""}"
              @click=${() => u(this, l, O).call(this, "auto-mapping")}
            >
              Auto-Mapping
            </button>
            <button
              class="tab-button ${this._activeTab === "manual" ? "active" : ""}"
              @click=${() => u(this, l, O).call(this, "manual")}
            >
              Manual Mappings
            </button>
          `
  )}
      </div>
    `;
};
Se = async function() {
  if (this._enabled && !this._schemaType) {
    this._typeError = !0;
    return;
  }
  this._typeError = !1, await r(this, p)?.save();
};
xe = function() {
  return o`
      <umb-footer-layout slot="footer">
        ${y(this._saveError, () => o`
          <div class="save-error" role="alert">
            <uui-icon name="icon-alert"></uui-icon>
            <span><strong>Not saved.</strong> ${this._saveError}</span>
          </div>
        `, () => o`
          <span class="save-status">${this._dirty ? "You have unsaved changes." : "All changes saved."}</span>
        `)}
        <uui-button
          slot="actions"
          look="primary"
          color="positive"
          label="Save"
          .state=${this._saving ? "waiting" : void 0}
          ?disabled=${!this._canEdit || !this._dirty && !this._saveError}
          @click=${u(this, l, Se)}
        >Save</uui-button>
      </umb-footer-layout>
    `;
};
Ee = function() {
  return o`
      ${u(this, l, Ce).call(this)}
      ${y(this._enabled, () => o`
        ${u(this, l, Le).call(this)}
        ${y(!!this._schemaType, () => o`
          ${u(this, l, Me).call(this)}
          ${u(this, l, we).call(this)}
        `)}
      `)}
    `;
};
Me = function() {
  return o`
      <uui-box headline="Additional Schemas">
        <p class="description">
          Sitewide schemas to output alongside the ${this._schemaType} on pages of this type.
          Organization and WebSite aren't sitewide — set those as the primary schema on your homepage type.
        </p>
        <div class="additional-schemas">
          ${Ue.map(
    (e) => o`
              <uui-checkbox
                label="${e.label}"
                .checked=${this._additionalSchemas.includes(e.type)}
                @change=${(t) => r(this, p)?.toggleAdditionalSchema(e.type, t.target.checked)}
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
  const e = Ye(this._schemaType, this._mappings, this._sampleValues, this._additionalSchemas, !!this._sampleSource);
  return o`
      <uui-box headline="Example JSON-LD Output">
        <p class="description">
          An example of the <strong>${this._schemaType}</strong> output for this content type.
          ${this._sampleSource ? o`Mapped properties show real content from the first published page
                (<strong>${this._sampleSource}</strong>).` : o`No published page of this type was found, so mapped properties show as
                <code>{{propertyAlias}}</code>.`}
          Optional properties with no value are left out; a mandatory property with no value is flagged.
        </p>
        <json-ld-validation-status
          .result=${Fe(this._schemaType, this._mappings, this._sampleValues, !!this._sampleSource)}
        ></json-ld-validation-status>
        <pre class="example-output"><code>${JSON.stringify(e, null, 2)}</code></pre>
      </uui-box>
    `;
};
Ae = function() {
  return o`
      <auto-mapping-tab
        .contentTypeAlias=${this._contentTypeAlias}
        .schemaType=${this._schemaType}
        .contentTypeProperties=${this._propertyTypes}
        .mappings=${this._mappings}
        .dismissed=${this._dismissedSuggestions}
        @suggestion-dismiss=${(e) => this._dismissedSuggestions = [...this._dismissedSuggestions, e.detail.key]}
        .mode=${this._autoMappingMode}
        .suppressions=${this._autoMappingSuppressions}
        @mode-change=${(e) => r(this, p)?.setAutoMappingMode(e.detail)}
        @suppressions-change=${(e) => r(this, p)?.setAutoMappingSuppressions(e.detail)}
        @term-alias-change=${u(this, l, q)}
      ></auto-mapping-tab>
    `;
};
De = function() {
  return o`
      ${u(this, l, Pe).call(this)}
    `;
};
Ce = function() {
  return o`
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
            @change=${u(this, l, ye)}
            label="Enable JSON-LD output"
          ></uui-toggle>
        </div>
      </uui-box>
    `;
};
Le = function() {
  const e = this._typeError && !this._schemaType;
  return o`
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
            @change=${u(this, l, ve)}
          ></json-ld-type-picker>
        </umb-property-layout>
        ${y(
    e,
    () => o`<p class="validation-message">Choose a schema type before saving, or turn JSON-LD output off.</p>`
  )}
      </uui-box>
    `;
};
Oe = function(e) {
  return this._mappings.find((t) => t.jsonLdTerm === e);
};
ze = function() {
  const e = /* @__PURE__ */ new Set(), t = (s, i) => {
    for (const a of s) {
      const n = i ? `${i}.${a.term}` : a.term;
      e.add(n), a.subType && t(te[a.subType] ?? [], n);
    }
  };
  return t(se[this._schemaType] ?? [], ""), e;
};
ke = function(e, t) {
  const s = u(this, l, Oe).call(this, e);
  if (!t) {
    s && r(this, p)?.removeMapping(s.id);
    return;
  }
  s ? r(this, p)?.upsertMapping({ ...s, propertyAlias: t }) : r(this, p)?.addMapping({ jsonLdTerm: e, propertyAlias: t });
};
q = function(e) {
  u(this, l, ke).call(this, e.detail.term, e.detail.alias);
};
Pe = function() {
  const e = r(this, l, ze), t = r(this, l, ge).filter((s) => !e.has(s.jsonLdTerm));
  return o`
      <uui-box headline="${this._schemaType ? `${this._schemaType} Properties` : "Property Mappings"}">
        ${y(
    !this._schemaType,
    () => o`<p class="empty-state">Choose a schema type on the Basic tab to map its properties.</p>`,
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
              @term-alias-change=${u(this, l, q)}
            ></schema-mapping-grid>
          `
  )}

        ${y(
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
              ${Z(
      t,
      (s) => s.id,
      (s) => o`
                  <json-ld-mapping-row
                    .mapping=${s}
                    .availablePropertyTypes=${this._propertyTypes}
                    .schemaTerms=${[...e]}
                    .depth=${u(this, l, fe).call(this, s.jsonLdTerm)}
                    @mapping-change=${u(this, l, be)}
                    @mapping-remove=${u(this, l, _e)}
                  ></json-ld-mapping-row>
                `
    )}
            </uui-table>
          `
  )}

        ${y(
    this._mappings.length > 0,
    () => o`
            <div class="row-actions">
              <uui-button look="secondary" color="danger" label="Clear all mappings" @click=${u(this, l, Te)}>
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
  ee,
  U`
      :host { display: block; height: 100%; }

      .read-only {
        display: flex;
        align-items: center;
        gap: var(--uui-size-space-2);
        margin: 0 0 var(--uui-size-space-4);
        padding: var(--uui-size-space-3) var(--uui-size-space-4);
        background: var(--uui-color-surface-alt);
        border-radius: var(--uui-border-radius);
        color: var(--uui-color-text-alt);
      }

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

      .validation-message {
        color: var(--uui-color-danger);
        font-size: 0.875em;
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
d([
  $({ attribute: !1 })
], c.prototype, "contentTypeAlias", 1);
d([
  $({ attribute: !1 })
], c.prototype, "contentType", 1);
d([
  h()
], c.prototype, "_saveError", 2);
d([
  h()
], c.prototype, "_dirty", 2);
d([
  h()
], c.prototype, "_canEdit", 2);
d([
  h()
], c.prototype, "_typeError", 2);
d([
  h()
], c.prototype, "_saving", 2);
d([
  h()
], c.prototype, "_enabled", 2);
d([
  h()
], c.prototype, "_entries", 2);
d([
  h()
], c.prototype, "_activeEntryId", 2);
d([
  h()
], c.prototype, "_schemaType", 2);
d([
  h()
], c.prototype, "_additionalSchemas", 2);
d([
  h()
], c.prototype, "_dismissedSuggestions", 2);
d([
  h()
], c.prototype, "_autoMappingMode", 2);
d([
  h()
], c.prototype, "_autoMappingSuppressions", 2);
d([
  h()
], c.prototype, "_mappings", 2);
d([
  h()
], c.prototype, "_propertyTypes", 2);
d([
  h()
], c.prototype, "_sampleValues", 2);
d([
  h()
], c.prototype, "_sampleSource", 2);
d([
  h()
], c.prototype, "_activeTab", 2);
c = d([
  B("doctype-defaults-panel")
], c);
var at = Object.defineProperty, ot = Object.getOwnPropertyDescriptor, z = (e, t, s, i) => {
  for (var a = i > 1 ? void 0 : i ? ot(t, s) : t, n = e.length - 1, m; n >= 0; n--)
    (m = e[n]) && (a = (i ? m(t, s, a) : m(a)) || a);
  return i && a && at(t, s, a), a;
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
  render() {
    return this._loadingState === "idle" && this._selected ? o`
        <doctype-defaults-panel
          .contentTypeAlias=${this._selected.alias}
          .contentType=${this._selected}
        ></doctype-defaults-panel>
      ` : o`
      <umb-body-layout .headline="JSON-LD Mapping Defaults">
        <p class="intro">
          Configure default JSON-LD schema mappings for each content type. Pick a content type
          from the menu on the left to get started.
        </p>

        ${y(
      this._loadingState === "loading",
      () => o`
            <div class="loading">
              <uui-loader></uui-loader>
              <p>Loading content types...</p>
            </div>
          `
    )}

        ${y(
      this._loadingState === "idle",
      () => o`<p class="empty-state">No content types found.</p>`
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
z([
  h()
], x.prototype, "_contentTypes", 2);
z([
  h()
], x.prototype, "_selectedAlias", 2);
z([
  h()
], x.prototype, "_loadingState", 2);
x = z([
  B("json-ld-mapping-dashboard")
], x);
const vt = x;
export {
  x as JsonLdMappingDashboardElement,
  vt as default
};
//# sourceMappingURL=json-ld-mapping-dashboard.element-VJBl7EYS.js.map
