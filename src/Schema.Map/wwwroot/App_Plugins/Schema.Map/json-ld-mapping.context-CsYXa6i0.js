import { UmbControllerBase as p } from "@umbraco-cms/backoffice/class-api";
import { UmbStringState as r, UmbBooleanState as d, UmbObjectState as l } from "@umbraco-cms/backoffice/observable-api";
import { UMB_DOCUMENT_WORKSPACE_CONTEXT as m } from "@umbraco-cms/backoffice/document";
import { umbHttpClient as o } from "@umbraco-cms/backoffice/http-client";
import { J as y, h as u } from "./bundle.manifests-I3JP_-j9.js";
import { S as f } from "./schema-entries.model-DAKgoDlB.js";
const v = "schema-map:mappings:", n = "/umbraco/Schema.Map/api/v1/mappings", b = "/umbraco/Schema.Map/api/v1/doctype-defaults";
class M extends p {
  constructor(e) {
    super(e), this.#t = new r(void 0), this.documentUnique = this.#t.asObservable(), this.#s = new d(!1), this.enabled = this.#s.asObservable(), this.#e = new f(), this.entries = this.#e.entries, this.activeEntryId = this.#e.activeId, this.schemaType = this.#e.schemaType, this.mappings = this.#e.mappings, this.#a = new r("none"), this.source = this.#a.asObservable(), this.#r = new l(void 0), this.defaultData = this.#r.asObservable(), this.#n = new r(""), this.contentTypeName = this.#n.asObservable(), this.#o = new r(void 0), this.resetError = this.#o.asObservable(), this.#l = new l([]), this.propertyTypes = this.#l.asObservable(), this.#u = 0, this.provideContext(y, this), this.consumeContext(m, async (t) => {
      t && (this.observe(t.unique, (s) => {
        s && (this.#t.setValue(s), this.#m());
      }, "_documentUnique"), this.observe(t.structure.ownerContentType, (s) => {
        s && (this.#p = s.alias, this.#n.setValue(s.name ?? s.alias), this.#m());
      }, "_ownerContentType"), this.observe(t.structure.contentTypeProperties, (s) => {
        this.#l.setValue([...s ?? []]);
      }, "_contentTypeProperties"));
    });
  }
  #t;
  #s;
  #e;
  #a;
  #r;
  #n;
  #o;
  #l;
  #p;
  #d;
  #u;
  destroy() {
    super.destroy();
  }
  /** Loads once both the document key and its content type alias are known. */
  #m() {
    const e = this.#t.value, t = this.#p, s = `${e}|${t}`;
    if (!e || !t || this.#d === s) return;
    this.#d = s;
    const i = ++this.#u;
    this.#s.setValue(!1), this.#e.load([]), this.#a.setValue("none"), this.#r.setValue(void 0), this.#f(e, t, i).catch(console.error);
  }
  /**
   * Saved per-document record wins; otherwise seed from the content type default without saving, so later default edits still reach untouched pages.
   * localStorage is only for an unreachable server: a 204 must not be masked by a stale copy.
   */
  async #f(e, t, s) {
    const i = () => s !== this.#u, c = await this.#v(t);
    if (!i()) {
      this.#r.setValue(c);
      try {
        const { data: a, response: h } = await o.get({
          url: `${n}/${e}`,
          security: [{ type: "http", scheme: "bearer" }]
        });
        if (i()) return;
        if (h.ok && u(h, a)) {
          this.#c(a), this.#a.setValue("override"), localStorage.setItem(this.#h(e), JSON.stringify(a));
          return;
        }
        if (h.ok) {
          localStorage.removeItem(this.#h(e)), this.#y();
          return;
        }
      } catch {
      }
      if (!i())
        try {
          const a = localStorage.getItem(this.#h(e));
          a && (this.#c(JSON.parse(a)), this.#a.setValue("override"));
        } catch {
        }
    }
  }
  async #v(e) {
    try {
      const { data: t, response: s } = await o.get({
        url: `${b}/${e}`,
        security: [{ type: "http", scheme: "bearer" }]
      });
      if (s.ok && u(s, t)) return t;
    } catch {
    }
  }
  /** Show the default (without saving) or, if there isn't one, an empty/off tab. */
  #y() {
    const e = this.#r.value;
    e ? (this.#c({ documentUnique: this.#t.value ?? "", ...e }), this.#a.setValue("default")) : (this.#s.setValue(!1), this.#e.load([]), this.#a.setValue("none"));
  }
  /** Delete this page's override so it follows the content type default again. */
  async resetToDefault() {
    const e = this.#t.value;
    if (!e) return !1;
    this.#o.setValue(void 0);
    try {
      const { response: t } = await o.delete({
        url: `${n}/${e}`,
        security: [{ type: "http", scheme: "bearer" }]
      });
      if (!t.ok)
        return this.#o.setValue(`The server rejected the reset (${t.status} ${t.statusText}).`), !1;
    } catch (t) {
      return console.error(t), this.#o.setValue("Could not reach the server."), !1;
    }
    return localStorage.removeItem(this.#h(e)), this.#y(), !0;
  }
  #c(e) {
    this.#s.setValue(e.enabled ?? !1), this.#e.load(e.schemas);
  }
  #i() {
    const e = this.#t.value;
    if (!e) return;
    const t = {
      documentUnique: e,
      enabled: this.#s.value ?? !1,
      schemas: this.#e.toData()
    };
    this.#a.setValue("override"), localStorage.setItem(this.#h(e), JSON.stringify(t)), o.post({
      url: n,
      body: t,
      security: [{ type: "http", scheme: "bearer" }]
    }).catch(() => {
    });
  }
  #h(e) {
    return `${v}${e}`;
  }
  #b() {
    return crypto.randomUUID();
  }
  setEnabled(e) {
    this.#s.setValue(e), this.#i();
  }
  setSchemaType(e) {
    this.#e.setSchemaType(e), this.#i();
  }
  selectEntry(e) {
    this.#e.select(e);
  }
  addEntry() {
    this.#e.add();
  }
  removeEntry(e) {
    this.#e.remove(e), this.#i();
  }
  /** Adds a blank row, optionally pre-filled with `jsonLdTerm`. */
  addMapping(e = {}) {
    this.#e.addMapping({
      id: this.#b(),
      propertyAlias: e.propertyAlias ?? "",
      jsonLdTerm: e.jsonLdTerm ?? ""
    }), this.#i();
  }
  upsertMapping(e) {
    this.#e.upsertMapping(e), this.#i();
  }
  removeMapping(e) {
    this.#e.removeMapping(e), this.#i();
  }
  clearMappings() {
    this.#e.setMappings([]), this.#i();
  }
  getData() {
    const e = this.#t.value;
    if (e)
      return {
        documentUnique: e,
        enabled: this.#s.value ?? !1,
        schemas: this.#e.toData()
      };
  }
}
export {
  M as JsonLdMappingWorkspaceViewContext,
  M as api
};
//# sourceMappingURL=json-ld-mapping.context-CsYXa6i0.js.map
