import { css as W, property as $, state as h, customElement as R, when as f, html as o, repeat as te } from "@umbraco-cms/backoffice/external/lit";
import { UmbLitElement as Y } from "@umbraco-cms/backoffice/lit-element";
import { j } from "./json-ld-dashboard-selection.store-DY3sNKc4.js";
import { UUITextStyles as se } from "@umbraco-cms/backoffice/external/uui";
import { combineLatest as Ie } from "@umbraco-cms/backoffice/external/rxjs";
import { UMB_CURRENT_USER_CONTEXT as Ve } from "@umbraco-cms/backoffice/current-user";
import { b as Je, c as Ue, h as Be, a as ie, S as ae, d as We } from "./bundle.manifests-DycaboGj.js";
import { umbHttpClient as I } from "@umbraco-cms/backoffice/http-client";
import { UmbControllerBase as Re } from "@umbraco-cms/backoffice/class-api";
import { UmbStringState as P, UmbBooleanState as N, UmbArrayState as Q, UmbObjectState as Ye } from "@umbraco-cms/backoffice/observable-api";
import { S as Fe } from "./schema-entries.model-DAKgoDlB.js";
import { a as He, b as Ge, v as qe } from "./schema-entries-bar.element-H4jObYrk.js";
function Ke(e, t) {
  e.consumeContext(Ve, (s) => {
    s && e.observe(
      Ie([s.isAdmin, s.fallbackPermissions]),
      ([i, a]) => t(!!i || (a ?? []).includes(Je)),
      "schemaMapCanEditDefaults"
    );
  });
}
const Xe = "schema-map:doctype-defaults:", Z = "/umbraco/Schema.Map/api/v1/doctype-defaults";
class Qe extends Re {
  constructor(t, s) {
    super(t), this.#a = new P(void 0), this.contentTypeAlias = this.#a.asObservable(), this.#o = new N(!1), this.enabled = this.#o.asObservable(), this.#e = new Fe(), this.entries = this.#e.entries, this.activeEntryId = this.#e.activeId, this.schemaType = this.#e.schemaType, this.mappings = this.#e.mappings, this.#s = new Q([], (i) => i), this.additionalSchemas = this.#s.asObservable(), this.#n = new P("disabled"), this.autoMappingMode = this.#n.asObservable(), this.#r = new Q([], (i) => i), this.autoMappingSuppressions = this.#r.asObservable(), this.#i = new P(void 0), this.saveError = this.#i.asObservable(), this.#l = new N(!1), this.dirty = this.#l.asObservable(), this.#p = new N(!1), this.saving = this.#p.asObservable(), this.#u = new Ye([]), this.propertyTypes = this.#u.asObservable(), this.provideContext(Ue, this), this.#a.setValue(s), this.#d(s).catch(console.error);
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
  #u;
  async #d(t) {
    try {
      const { data: s, response: i } = await I.get({
        url: `${Z}/${t}`,
        security: [{ type: "http", scheme: "bearer" }]
      });
      if (i.ok && Be(i, s)) {
        this.#h(s), localStorage.setItem(this.#c(t), JSON.stringify(s));
        return;
      }
    } catch {
    }
    try {
      const s = localStorage.getItem(this.#c(t));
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
        url: Z,
        body: s,
        security: [{ type: "http", scheme: "bearer" }]
      });
      return i.ok ? (localStorage.setItem(this.#c(t), JSON.stringify(s)), this.#i.setValue(void 0), this.#l.setValue(!1), !0) : (this.#i.setValue(`The server rejected the save (${i.status} ${i.statusText}).`), !1);
    } catch (i) {
      return console.error(i), this.#i.setValue("Could not reach the server."), !1;
    } finally {
      this.#p.setValue(!1);
    }
  }
  #c(t) {
    return `${Xe}${t}`;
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
    const i = this.#s.value ?? [], a = s ? [...i.filter((r) => r !== t), t] : i.filter((r) => r !== t);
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
const ee = {
  headline: ["title", "pagetitle", "heading", "name"],
  name: ["title", "pagetitle", "name"],
  description: ["summary", "excerpt", "intro", "teaser", "metadescription"],
  datepublished: ["publishdate", "publisheddate", "publishedat", "date", "created"],
  datemodified: ["updatedate", "modifieddate", "updatedat", "lastupdated"],
  image: ["image", "featureimage", "heroimage", "thumbnail", "mainimage"],
  "image.url": ["image", "featureimage", "heroimage", "thumbnail", "mainimage"],
  "author.name": ["author", "authorname", "byline"],
  articlebody: ["bodytext", "body", "content", "maincontent"]
}, E = (e) => e.toLowerCase().replace(/[^a-z0-9]/g, "");
function Ze(e) {
  const t = [], s = (i, a) => {
    for (const r of i) {
      const m = a ? `${a}.${r.term}` : r.term;
      r.subType ? s(ie[r.subType] ?? [], m) : t.push(m);
    }
  };
  return s(ae[e] ?? [], ""), t;
}
function et(e, t, s) {
  const i = Ze(e), a = new Set(s.map(E)), r = /* @__PURE__ */ new Map();
  for (const g of t) {
    if (a.has(E(g.alias))) continue;
    const _ = E(g.alias);
    for (const T of i) {
      const O = E(T), C = E(T.split(".").pop() ?? T);
      let w = 0;
      if (_ === O || _ === C ? w = 0.95 : (ee[T.toLowerCase()] ?? ee[C] ?? []).includes(_) ? w = 0.85 : _.length > 3 && (_.includes(C) || C.includes(_)) && (w = 0.7), !w) continue;
      const X = r.get(T);
      (!X || w > X.confidence) && r.set(T, { propertyAlias: g.alias, propertyName: g.name, jsonLdTerm: T, confidence: w });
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
    r.has(g) || (g.endsWith(".width") ? m.push([g, "@mediaWidth", "Image width", 0.9]) : g.endsWith(".height") && m.push([g, "@mediaHeight", "Image height", 0.9]));
  for (const [g, _, T, O] of m)
    i.includes(g) && !r.has(g) && r.set(g, { propertyAlias: _, propertyName: T, jsonLdTerm: g, confidence: O });
  return [...r.values()].sort((g, _) => _.confidence - g.confidence);
}
var tt = Object.defineProperty, st = Object.getOwnPropertyDescriptor, oe = (e) => {
  throw TypeError(e);
}, S = (e, t, s, i) => {
  for (var a = i > 1 ? void 0 : i ? st(t, s) : t, r = e.length - 1, m; r >= 0; r--)
    (m = e[r]) && (a = (i ? m(t, s, a) : m(a)) || a);
  return i && a && tt(t, s, a), a;
}, ne = (e, t, s) => t.has(e) || oe("Cannot " + s), re = (e, t, s) => (ne(e, t, "read from private field"), s ? s.call(e) : t.get(e)), it = (e, t, s) => t.has(e) ? oe("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, s), v = (e, t, s) => (ne(e, t, "access private method"), s), y, F, pe, le, H, V, ce, G, ue, he, J;
let b = class extends Y {
  constructor() {
    super(...arguments), it(this, y), this.contentTypeAlias = "", this.schemaType = "", this.contentTypeProperties = [], this.mappings = [], this.mode = "disabled", this.suppressions = [], this.dismissed = [], this._suppressionDraft = "";
  }
  render() {
    return o`
      <uui-box headline="Auto-Mapping Mode">
        <p class="description">
          Choose how auto-mapping suggestions should be applied to documents of this content type.
        </p>
        <div class="modes">
          ${v(this, y, J).call(this, "disabled", "Disabled", "No auto-mapping; only use explicit mappings")}
          ${v(this, y, J).call(this, "suggested", "Suggested", "Pre-fill the mapping fields with the properties we think match each schema property, for you to review and apply")}
        </div>
      </uui-box>

      ${f(this.mode === "suggested", () => v(this, y, he).call(this))}
    `;
  }
};
y = /* @__PURE__ */ new WeakSet();
F = function(e) {
  return `${this.schemaType}|${e}`;
};
pe = function(e) {
  const { term: t, alias: s } = e.detail;
  s || this.dispatchEvent(new CustomEvent("suggestion-dismiss", { detail: { key: v(this, y, F).call(this, t) } }));
};
le = function(e) {
  this.dispatchEvent(new CustomEvent("mode-change", { detail: e.target.value }));
};
H = function(e) {
  this.dispatchEvent(new CustomEvent("suppressions-change", { detail: e }));
};
V = function() {
  const e = this._suppressionDraft.trim();
  !e || this.suppressions.includes(e) || (v(this, y, H).call(this, [...this.suppressions, e]), this._suppressionDraft = "");
};
ce = function(e) {
  v(this, y, H).call(this, this.suppressions.filter((t) => t !== e));
};
G = function() {
  const e = new Set(this.mappings.filter((i) => i.propertyAlias).map((i) => i.jsonLdTerm)), t = {}, s = et(
    this.schemaType,
    this.contentTypeProperties.map((i) => ({ alias: i.alias, name: i.name })),
    this.suppressions
  );
  for (const i of s)
    !e.has(i.jsonLdTerm) && !this.dismissed.includes(v(this, y, F).call(this, i.jsonLdTerm)) && (t[i.jsonLdTerm] = { propertyAlias: i.propertyAlias, confidence: i.confidence });
  return t;
};
ue = function() {
  for (const [e, t] of Object.entries(re(this, y, G)))
    this.dispatchEvent(
      new CustomEvent("term-alias-change", {
        detail: { term: e, alias: t.propertyAlias },
        bubbles: !0,
        composed: !0
      })
    );
};
he = function() {
  if (!this.schemaType)
    return o`<uui-box><p class="description">Choose a schema type on the Basic tab to see suggestions.</p></uui-box>`;
  const e = re(this, y, G), t = Object.keys(e).length;
  return o`
      <uui-box headline="Suppressions">
        <p class="description">Property aliases that should never be suggested.</p>
        ${f(
    this.suppressions.length > 0,
    () => o`
            <ul class="suppressions">
              ${te(
      this.suppressions,
      (s) => s,
      (s) => o`
                  <li>
                    <code>${s}</code>
                    <uui-button compact look="secondary" color="danger" label="Remove ${s}" @click=${() => v(this, y, ce).call(this, s)}>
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
            @keydown=${(s) => s.key === "Enter" && v(this, y, V).call(this)}
          ></uui-input>
          <uui-button look="secondary" label="Add suppression" @click=${v(this, y, V)}>Add</uui-button>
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
          @term-alias-change=${v(this, y, pe)}
        ></schema-mapping-grid>
        <div class="apply-row">
          <uui-button
            look="primary"
            color="positive"
            label="Apply suggestions"
            ?disabled=${t === 0}
            @click=${v(this, y, ue)}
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
          @change=${v(this, y, le)}
        />
        <span class="mode-text">
          <strong>${t}</strong>
          <span class="description-text">${s}</span>
        </span>
      </label>
    `;
};
b.styles = [
  se,
  W`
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
  R("auto-mapping-tab")
], b);
var at = Object.defineProperty, ot = Object.getOwnPropertyDescriptor, de = (e) => {
  throw TypeError(e);
}, d = (e, t, s, i) => {
  for (var a = i > 1 ? void 0 : i ? ot(t, s) : t, r = e.length - 1, m; r >= 0; r--)
    (m = e[r]) && (a = (i ? m(t, s, a) : m(a)) || a);
  return i && a && at(t, s, a), a;
}, q = (e, t, s) => t.has(e) || de("Cannot " + s), n = (e, t, s) => (q(e, t, "read from private field"), s ? s.call(e) : t.get(e)), k = (e, t, s) => t.has(e) ? de("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, s), A = (e, t, s, i) => (q(e, t, "write to private field"), t.set(e, s), s), c = (e, t, s) => (q(e, t, "access private method"), s), nt = (e, t, s, i) => ({
  set _(a) {
    A(e, t, a);
  },
  get _() {
    return n(e, t, i);
  }
}), l, D, M, p, me, U, ge, ye, fe, ve, be, _e, Te, $e, z, B, Se, xe, we, Ee, Me, Ae, De, Ce, ke, ze, Le, Oe, je, Pe, K, Ne;
let u = class extends Y {
  constructor() {
    super(), k(this, p), k(this, l), this._contentTypeAlias = "", this._dirty = !1, this._canEdit = !1, this._typeError = !1, this._saving = !1, this._enabled = !1, this._entries = [], this._activeEntryId = "", this._schemaType = "", this._additionalSchemas = [], this._dismissedSuggestions = [], this._autoMappingMode = "disabled", this._autoMappingSuppressions = [], this._mappings = [], this._propertyTypes = [], this._entrySamples = {}, this._showAll = !0, k(this, D), k(this, M, 0), this._activeTab = "basic", Ke(this, (e) => {
      this._canEdit = e;
    });
  }
  set contentTypeAlias(e) {
    e !== this._contentTypeAlias && (this._contentTypeAlias = e, c(this, p, me).call(this));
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
  get _sampleValues() {
    return this._entrySamples[this._activeEntryId] ?? {};
  }
  disconnectedCallback() {
    super.disconnectedCallback(), clearTimeout(n(this, D)), n(this, l)?.destroy(), A(this, l, void 0);
  }
  render() {
    return this._contentTypeAlias ? o`
      <umb-body-layout headline="JSON-LD Mapping Defaults">
        <div class="layout">
          <p class="intro">
            Default JSON-LD schema mappings for this content type. They apply to all content of
            this type unless overridden on the page itself. Changes take effect when you press Save.
          </p>
          ${f(!this._canEdit, () => o`
            <p class="read-only" role="status">
              <uui-icon name="icon-lock"></uui-icon>
              You can view these defaults but don't have permission to edit them.
            </p>
          `)}
          <div ?inert=${!this._canEdit}>${c(this, p, ze).call(this)}</div>
          ${f(this._enabled, () => o`
            <uui-box>
              <schema-entries-bar
                .entries=${this._entries}
                .activeId=${this._activeEntryId}
                .allActive=${n(this, p, B)}
                @entry-select=${(e) => {
      this._showAll = !1, n(this, l)?.selectEntry(e.detail.id);
    }}
                @all-select=${() => {
      this._showAll = !0;
    }}
                @entry-add=${() => {
      this._showAll = !1, n(this, l)?.addEntry();
    }}
                @entry-remove=${(e) => n(this, l)?.removeEntry(e.detail.id)}
              ></schema-entries-bar>
              ${n(this, p, B) ? c(this, p, Se).call(this) : o`
                    ${c(this, p, xe).call(this)}
                    <div class="tab-content" ?inert=${!this._canEdit}>
                      ${f(this._activeTab === "basic", () => c(this, p, Me).call(this))}
                      ${f(this._activeTab === "auto-mapping", () => c(this, p, Ce).call(this))}
                      ${f(this._activeTab === "manual", () => c(this, p, ke).call(this))}
                    </div>
                  `}
            </uui-box>
          `)}
        </div>
        ${c(this, p, Ee).call(this)}
      </umb-body-layout>
    ` : o`
        <div class="empty-panel">
          <uui-icon name="icon-brackets"></uui-icon>
          <p>Select a content type on the left to configure its default JSON-LD mappings.</p>
        </div>
      `;
  }
};
l = /* @__PURE__ */ new WeakMap();
D = /* @__PURE__ */ new WeakMap();
M = /* @__PURE__ */ new WeakMap();
p = /* @__PURE__ */ new WeakSet();
me = function() {
  n(this, l)?.destroy(), A(this, l, void 0), this._activeTab = "basic", this._showAll = !0, this._typeError = !1, this._dismissedSuggestions = [], this._contentTypeAlias && (A(this, l, new Qe(this, this._contentTypeAlias)), this.observe(n(this, l).dirty, (e) => {
    this._dirty = e ?? !1;
  }, "jsonLdDefaultDirty"), this.observe(n(this, l).saving, (e) => {
    this._saving = e ?? !1;
  }, "jsonLdDefaultSaving"), this.observe(n(this, l).saveError, (e) => {
    this._saveError = e;
  }, "jsonLdDefaultSaveError"), this.observe(n(this, l).enabled, (e) => {
    this._enabled = e ?? !1;
  }, "jsonLdDefaultEnabled"), this.observe(n(this, l).entries, (e) => {
    this._entries = e ?? [], c(this, p, U).call(this);
  }, "jsonLdDefaultEntries"), this.observe(n(this, l).activeEntryId, (e) => {
    this._activeEntryId = e ?? "";
  }, "jsonLdDefaultActiveEntry"), this.observe(n(this, l).schemaType, (e) => {
    this._schemaType = e ?? "";
  }, "jsonLdDefaultSchemaType"), this.observe(n(this, l).additionalSchemas, (e) => {
    this._additionalSchemas = e ?? [];
  }, "jsonLdDefaultAdditionalSchemas"), this.observe(n(this, l).autoMappingMode, (e) => {
    this._autoMappingMode = e ?? "disabled";
  }, "jsonLdDefaultAutoMode"), this.observe(n(this, l).autoMappingSuppressions, (e) => {
    this._autoMappingSuppressions = e ?? [];
  }, "jsonLdDefaultAutoSuppressions"), this.observe(n(this, l).mappings, (e) => {
    this._mappings = e ?? [], c(this, p, U).call(this);
  }, "jsonLdDefaultMappings"));
};
U = function() {
  clearTimeout(n(this, D)), A(this, D, setTimeout(() => c(this, p, ge).call(this), 300));
};
ge = async function() {
  const e = this._contentTypeAlias;
  if (!e) return;
  const t = ++nt(this, M)._;
  try {
    const s = await Promise.all(this._entries.filter((i) => i.schemaType).map(async (i) => {
      const { data: a, response: r } = await I.post({
        url: `/umbraco/Schema.Map/api/v1/doctype-defaults/${e}/sample-values`,
        body: i.mappings.filter((m) => m.jsonLdTerm && m.propertyAlias),
        security: [{ type: "http", scheme: "bearer" }]
      });
      return { id: i.id, result: r.ok ? a : void 0 };
    }));
    if (t !== n(this, M)) return;
    this._entrySamples = Object.fromEntries(s.map((i) => [i.id, i.result?.values ?? {}])), this._sampleSource = s.find((i) => i.result)?.result?.sourceName ?? void 0;
  } catch {
    if (t !== n(this, M)) return;
    this._entrySamples = {}, this._sampleSource = void 0;
  }
};
ye = function() {
  return [...this._mappings].sort((e, t) => {
    const s = !e.jsonLdTerm, i = !t.jsonLdTerm;
    if (s !== i) return s ? 1 : -1;
    const a = e.jsonLdTerm.split(".")[0], r = t.jsonLdTerm.split(".")[0];
    return a !== r ? a.localeCompare(r) : e.jsonLdTerm.localeCompare(t.jsonLdTerm);
  });
};
fe = function(e) {
  return e.split(".").length - 1;
};
ve = function(e) {
  n(this, l)?.setEnabled(e.target.checked);
};
be = function(e) {
  this._typeError = !1, n(this, l)?.setSchemaType(e.detail.value);
};
_e = function(e) {
  n(this, l)?.upsertMapping(e.detail.mapping);
};
Te = function(e) {
  n(this, l)?.removeMapping(e.detail.id);
};
$e = function() {
  confirm("Clear all JSON-LD mappings for this content type?") && n(this, l)?.clearMappings();
};
z = function(e) {
  this._activeTab = e;
};
B = function() {
  return this._showAll && this._entries.filter((e) => e.schemaType).length > 1;
};
Se = function() {
  const e = this._entries.filter((s) => s.schemaType), t = He(
    e.map((s) => ({ schemaType: s.schemaType, mappings: s.mappings, sampleValues: this._entrySamples[s.id] ?? {} })),
    this._additionalSchemas,
    !!this._sampleSource
  );
  return o`
      <section class="all-schemas">
        <h3>All schemas</h3>
        <ul class="schema-list">
          ${e.map((s) => o`
            <li>
              <uui-icon name="icon-check"></uui-icon>
              <button type="button" class="link" @click=${() => {
    this._showAll = !1, n(this, l)?.selectEntry(s.id);
  }}>
                ${s.schemaType}
              </button>
            </li>
          `)}
          ${this._additionalSchemas.map((s) => o`
            <li><uui-icon name="icon-check"></uui-icon><span>${s}</span></li>
          `)}
        </ul>
        <p class="description">
          All ${e.length} schemas together, as they'll render in the page's single
          <code>&lt;script type="application/ld+json"&gt;</code> block.
          ${this._sampleSource ? o`Mapped properties show real content from the first published page (<strong>${this._sampleSource}</strong>).` : o`No published page of this type was found, so mapped properties show as <code>{{propertyAlias}}</code>.`}
        </p>
        <pre class="example-output"><code>${JSON.stringify(t, null, 2)}</code></pre>
      </section>
    `;
};
xe = function() {
  return o`
      <div class="tab-navigation">
        <button
          class="tab-button ${this._activeTab === "basic" ? "active" : ""}"
          @click=${() => c(this, p, z).call(this, "basic")}
        >
          Basic Settings
        </button>
        ${f(
    this._enabled,
    () => o`
            <button
              class="tab-button ${this._activeTab === "auto-mapping" ? "active" : ""}"
              @click=${() => c(this, p, z).call(this, "auto-mapping")}
            >
              Auto-Mapping
            </button>
            <button
              class="tab-button ${this._activeTab === "manual" ? "active" : ""}"
              @click=${() => c(this, p, z).call(this, "manual")}
            >
              Manual Mappings
            </button>
          `
  )}
      </div>
    `;
};
we = async function() {
  if (this._enabled && !this._schemaType) {
    this._typeError = !0;
    return;
  }
  this._typeError = !1, await n(this, l)?.save();
};
Ee = function() {
  return o`
      <umb-footer-layout slot="footer">
        ${f(this._saveError, () => o`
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
          @click=${c(this, p, we)}
        >Save</uui-button>
      </umb-footer-layout>
    `;
};
Me = function() {
  return o`
      ${c(this, p, Le).call(this)}
      ${f(!!this._schemaType, () => o`
        ${c(this, p, Ae).call(this)}
        ${c(this, p, De).call(this)}
      `)}
    `;
};
Ae = function() {
  return o`
      <uui-box headline="Additional Schemas">
        <p class="description">
          Sitewide schemas to output alongside the ${this._schemaType} on pages of this type.
          Organization and WebSite aren't sitewide — set those as the primary schema on your homepage type.
        </p>
        <div class="additional-schemas">
          ${We.map(
    (e) => o`
              <uui-checkbox
                label="${e.label}"
                .checked=${this._additionalSchemas.includes(e.type)}
                @change=${(t) => n(this, l)?.toggleAdditionalSchema(e.type, t.target.checked)}
              >
                <strong>${e.label}</strong> <span class="description">— ${e.description}</span>
              </uui-checkbox>
            `
  )}
        </div>
      </uui-box>
    `;
};
De = function() {
  const e = Ge(this._schemaType, this._mappings, this._sampleValues, this._additionalSchemas, !!this._sampleSource);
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
          .result=${qe(this._schemaType, this._mappings, this._sampleValues, !!this._sampleSource)}
        ></json-ld-validation-status>
        <pre class="example-output"><code>${JSON.stringify(e, null, 2)}</code></pre>
      </uui-box>
    `;
};
Ce = function() {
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
        @mode-change=${(e) => n(this, l)?.setAutoMappingMode(e.detail)}
        @suppressions-change=${(e) => n(this, l)?.setAutoMappingSuppressions(e.detail)}
        @term-alias-change=${c(this, p, K)}
      ></auto-mapping-tab>
    `;
};
ke = function() {
  return o`
      ${c(this, p, Ne).call(this)}
    `;
};
ze = function() {
  return o`
      <uui-box headline="${this.contentType?.name ?? this._contentTypeAlias}">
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
            @change=${c(this, p, ve)}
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
            @change=${c(this, p, be)}
          ></json-ld-type-picker>
        </umb-property-layout>
        ${f(
    e,
    () => o`<p class="validation-message">Choose a schema type before saving, or turn JSON-LD output off.</p>`
  )}
      </uui-box>
    `;
};
Oe = function(e) {
  return this._mappings.find((t) => t.jsonLdTerm === e);
};
je = function() {
  const e = /* @__PURE__ */ new Set(), t = (s, i) => {
    for (const a of s) {
      const r = i ? `${i}.${a.term}` : a.term;
      e.add(r), a.subType && t(ie[a.subType] ?? [], r);
    }
  };
  return t(ae[this._schemaType] ?? [], ""), e;
};
Pe = function(e, t) {
  const s = c(this, p, Oe).call(this, e);
  if (!t) {
    s && n(this, l)?.removeMapping(s.id);
    return;
  }
  s ? n(this, l)?.upsertMapping({ ...s, propertyAlias: t }) : n(this, l)?.addMapping({ jsonLdTerm: e, propertyAlias: t });
};
K = function(e) {
  c(this, p, Pe).call(this, e.detail.term, e.detail.alias);
};
Ne = function() {
  const e = n(this, p, je), t = n(this, p, ye).filter((s) => !e.has(s.jsonLdTerm));
  return o`
      <uui-box headline="${this._schemaType ? `${this._schemaType} Properties` : "Property Mappings"}">
        ${f(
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
              @term-alias-change=${c(this, p, K)}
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
              ${te(
      t,
      (s) => s.id,
      (s) => o`
                  <json-ld-mapping-row
                    .mapping=${s}
                    .availablePropertyTypes=${this._propertyTypes}
                    .schemaTerms=${[...e]}
                    .depth=${c(this, p, fe).call(this, s.jsonLdTerm)}
                    @mapping-change=${c(this, p, _e)}
                    @mapping-remove=${c(this, p, Te)}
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
              <uui-button look="secondary" color="danger" label="Clear all mappings" @click=${c(this, p, $e)}>
                <uui-icon name="icon-trash"></uui-icon>
                Clear all
              </uui-button>
            </div>
          `
  )}
      </uui-box>
    `;
};
u.styles = [
  se,
  W`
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
        margin: var(--uui-size-layout-1) 0;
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

      .all-schemas { margin-top: var(--uui-size-layout-1); }
      .all-schemas h3 { margin: 0 0 var(--uui-size-space-3); }
      .schema-list { list-style: none; margin: 0 0 var(--uui-size-space-4); padding: 0; display: flex; flex-direction: column; gap: var(--uui-size-space-2); }
      .schema-list li { display: flex; align-items: center; gap: var(--uui-size-space-2); }
      .schema-list uui-icon { color: var(--uui-color-positive); }
      .schema-list .link { background: none; border: 0; padding: 0; font: inherit; font-weight: 600; color: var(--uui-color-interactive); cursor: pointer; }
      .schema-list .link:hover { text-decoration: underline; }

      .tab-content {
        display: flex;
        flex-direction: column;
        gap: var(--uui-size-layout-1);
      }
    `
];
d([
  $({ attribute: !1 })
], u.prototype, "contentTypeAlias", 1);
d([
  $({ attribute: !1 })
], u.prototype, "contentType", 1);
d([
  h()
], u.prototype, "_saveError", 2);
d([
  h()
], u.prototype, "_dirty", 2);
d([
  h()
], u.prototype, "_canEdit", 2);
d([
  h()
], u.prototype, "_typeError", 2);
d([
  h()
], u.prototype, "_saving", 2);
d([
  h()
], u.prototype, "_enabled", 2);
d([
  h()
], u.prototype, "_entries", 2);
d([
  h()
], u.prototype, "_activeEntryId", 2);
d([
  h()
], u.prototype, "_schemaType", 2);
d([
  h()
], u.prototype, "_additionalSchemas", 2);
d([
  h()
], u.prototype, "_dismissedSuggestions", 2);
d([
  h()
], u.prototype, "_autoMappingMode", 2);
d([
  h()
], u.prototype, "_autoMappingSuppressions", 2);
d([
  h()
], u.prototype, "_mappings", 2);
d([
  h()
], u.prototype, "_propertyTypes", 2);
d([
  h()
], u.prototype, "_entrySamples", 2);
d([
  h()
], u.prototype, "_showAll", 2);
d([
  h()
], u.prototype, "_sampleSource", 2);
d([
  h()
], u.prototype, "_activeTab", 2);
u = d([
  R("doctype-defaults-panel")
], u);
var rt = Object.defineProperty, pt = Object.getOwnPropertyDescriptor, L = (e, t, s, i) => {
  for (var a = i > 1 ? void 0 : i ? pt(t, s) : t, r = e.length - 1, m; r >= 0; r--)
    (m = e[r]) && (a = (i ? m(t, s, a) : m(a)) || a);
  return i && a && rt(t, s, a), a;
};
let x = class extends Y {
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

        ${f(
      this._loadingState === "loading",
      () => o`
            <div class="loading">
              <uui-loader></uui-loader>
              <p>Loading content types...</p>
            </div>
          `
    )}

        ${f(
      this._loadingState === "idle",
      () => o`<p class="empty-state">No content types found.</p>`
    )}
      </umb-body-layout>
    `;
  }
};
x.styles = W`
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
L([
  h()
], x.prototype, "_contentTypes", 2);
L([
  h()
], x.prototype, "_selectedAlias", 2);
L([
  h()
], x.prototype, "_loadingState", 2);
x = L([
  R("json-ld-mapping-dashboard")
], x);
const Tt = x;
export {
  x as JsonLdMappingDashboardElement,
  Tt as default
};
//# sourceMappingURL=json-ld-mapping-dashboard.element-CZMUF_t1.js.map
