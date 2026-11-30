import { UmbControllerBase as u } from "@umbraco-cms/backoffice/class-api";
import { UmbStringState as i, UmbBooleanState as p, UmbArrayState as c, UmbObjectState as n } from "@umbraco-cms/backoffice/observable-api";
import { UMB_DOCUMENT_WORKSPACE_CONTEXT as d } from "@umbraco-cms/backoffice/document";
import { umbHttpClient as r } from "@umbraco-cms/backoffice/http-client";
import { J as m, h as l } from "./bundle.manifests-DgPB8moo.js";
const v = "schema-map:mappings:", o = "/umbraco/Schema.Map/api/v1/mappings", b = "/umbraco/Schema.Map/api/v1/doctype-defaults";
class T extends u {
  // ── Construction ──────────────────────────────────────────────────────────
  constructor(e) {
    super(e), this.#t = new i(void 0), this.documentUnique = this.#t.asObservable(), this.#s = new p(!1), this.enabled = this.#s.asObservable(), this.#a = new i(""), this.schemaType = this.#a.asObservable(), this.#e = new c([], (t) => t.id), this.mappings = this.#e.asObservable(), this.#i = new i("none"), this.source = this.#i.asObservable(), this.#n = new n(void 0), this.defaultData = this.#n.asObservable(), this.#l = new i(""), this.contentTypeName = this.#l.asObservable(), this.#h = new i(void 0), this.resetError = this.#h.asObservable(), this.#u = new n([]), this.propertyTypes = this.#u.asObservable(), this.provideContext(m, this), this.consumeContext(d, async (t) => {
      t && (this.observe(t.unique, (s) => {
        s && (this.#t.setValue(s), this.#m());
      }), this.observe(t.structure.ownerContentType, (s) => {
        s && (this.#c = s.alias, this.#l.setValue(s.name ?? s.alias), this.#m());
      }), this.observe(t.structure.contentTypeProperties, (s) => {
        this.#u.setValue([...s ?? []]);
      }));
    });
  }
  #t;
  #s;
  #a;
  #e;
  #i;
  #n;
  #l;
  #h;
  #u;
  // ── Persistence ───────────────────────────────────────────────────────────
  #c;
  #d;
  /** Loads once both the document key and its content type alias are known. */
  #m() {
    const e = this.#t.value, t = this.#c;
    !e || !t || this.#d === e || (this.#d = e, this.#y(e, t).catch(console.error));
  }
  /**
   * Resolution order:
   *  1. A saved per-document record is an explicit override and always wins.
   *  2. Otherwise seed the tab from the content type's default (enabled flag,
   *     schema type, mappings). Nothing is saved until the editor changes
   *     something, so later edits to the default still reach untouched pages.
   *  3. localStorage is only used when the server can't be reached; a 204
   *     ("no override") must not be masked by a stale local copy.
   */
  async #y(e, t) {
    const s = await this.#f(t);
    this.#n.setValue(s);
    try {
      const { data: a, response: h } = await r.get({
        url: `${o}/${e}`,
        security: [{ type: "http", scheme: "bearer" }]
      });
      if (h.ok && l(h, a)) {
        this.#p(a), this.#i.setValue("override"), localStorage.setItem(this.#o(e), JSON.stringify(a));
        return;
      }
      if (h.ok) {
        localStorage.removeItem(this.#o(e)), this.#v();
        return;
      }
    } catch {
    }
    try {
      const a = localStorage.getItem(this.#o(e));
      a && (this.#p(JSON.parse(a)), this.#i.setValue("override"));
    } catch {
    }
  }
  async #f(e) {
    try {
      const { data: t, response: s } = await r.get({
        url: `${b}/${e}`,
        security: [{ type: "http", scheme: "bearer" }]
      });
      if (s.ok && l(s, t)) return t;
    } catch {
    }
  }
  /** Show the default (without saving) or, if there isn't one, an empty/off tab. */
  #v() {
    const e = this.#n.value;
    e ? (this.#p({ documentUnique: this.#t.value ?? "", ...e }), this.#i.setValue("default")) : (this.#s.setValue(!1), this.#a.setValue(""), this.#e.setValue([]), this.#i.setValue("none"));
  }
  /** Delete this page's override so it follows the content type default again. */
  async resetToDefault() {
    const e = this.#t.value;
    if (!e) return !1;
    this.#h.setValue(void 0);
    try {
      const { response: t } = await r.delete({
        url: `${o}/${e}`,
        security: [{ type: "http", scheme: "bearer" }]
      });
      if (!t.ok)
        return this.#h.setValue(`The server rejected the reset (${t.status} ${t.statusText}).`), !1;
    } catch (t) {
      return console.error(t), this.#h.setValue("Could not reach the server."), !1;
    }
    return localStorage.removeItem(this.#o(e)), this.#v(), !0;
  }
  #p(e) {
    this.#s.setValue(e.enabled ?? !1), this.#a.setValue(e.schemaType ?? "");
    const t = (e.mappings ?? []).map(
      (s) => s.id ? s : { ...s, id: this.#b() }
    );
    this.#e.setValue(t);
  }
  #r() {
    const e = this.#t.value;
    if (!e) return;
    const t = {
      documentUnique: e,
      enabled: this.#s.value ?? !1,
      schemaType: this.#a.value ?? "",
      mappings: this.#e.value ?? []
    };
    this.#i.setValue("override"), localStorage.setItem(this.#o(e), JSON.stringify(t)), r.post({
      url: o,
      body: t,
      security: [{ type: "http", scheme: "bearer" }]
    }).catch(() => {
    });
  }
  #o(e) {
    return `${v}${e}`;
  }
  #b() {
    return crypto.randomUUID();
  }
  // ── Public API ────────────────────────────────────────────────────────────
  setEnabled(e) {
    this.#s.setValue(e), this.#r();
  }
  setSchemaType(e) {
    this.#a.setValue(e), this.#r();
  }
  /**
   * Add a fresh blank row. Optionally pre-fill `jsonLdTerm` (e.g. from the
   * schema properties reference panel).
   */
  addMapping(e = {}) {
    const t = {
      id: this.#b(),
      propertyAlias: e.propertyAlias ?? "",
      jsonLdTerm: e.jsonLdTerm ?? ""
    };
    this.#e.appendOne(t), this.#r();
  }
  /** Update an existing row in-place, matched by `id`. */
  upsertMapping(e) {
    const t = this.#e.value ?? [], s = t.findIndex((a) => a.id === e.id);
    if (s >= 0) {
      const a = [...t];
      a[s] = e, this.#e.setValue(a);
    } else
      this.#e.appendOne(e);
    this.#r();
  }
  /** Remove a mapping row by its UUID. */
  removeMapping(e) {
    const t = (this.#e.value ?? []).filter((s) => s.id !== e);
    this.#e.setValue(t), this.#r();
  }
  /** Clear all mappings for the current document. */
  clearMappings() {
    this.#e.setValue([]), this.#r();
  }
  /** Return the full data object for the current document. */
  getData() {
    const e = this.#t.value;
    if (e)
      return {
        documentUnique: e,
        enabled: this.#s.value ?? !1,
        schemaType: this.#a.value ?? "",
        mappings: this.#e.value ?? []
      };
  }
}
export {
  T as JsonLdMappingWorkspaceViewContext,
  T as api
};
//# sourceMappingURL=json-ld-mapping.context-CiiKhDW1.js.map
