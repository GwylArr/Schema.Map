import { UmbControllerBase as T } from "@umbraco-cms/backoffice/class-api";
import { UmbStringState as c, UmbBooleanState as g, UmbObjectState as m } from "@umbraco-cms/backoffice/observable-api";
import { UMB_DOCUMENT_WORKSPACE_CONTEXT as S } from "@umbraco-cms/backoffice/document";
import { UmbDataTypeDetailRepository as w } from "@umbraco-cms/backoffice/data-type";
import { UmbDocumentTypeDetailRepository as O } from "@umbraco-cms/backoffice/document-type";
import { umbHttpClient as p } from "@umbraco-cms/backoffice/http-client";
import { J as U, h as b } from "./bundle.manifests-DycaboGj.js";
import { S as k } from "./schema-entries.model-DAKgoDlB.js";
const E = /* @__PURE__ */ new Set(["Umbraco.BlockGrid", "Umbraco.BlockList"]), V = "schema-map:mappings:", d = "/umbraco/Schema.Map/api/v1/mappings", D = "/umbraco/Schema.Map/api/v1/doctype-defaults";
class P extends T {
  constructor(e) {
    super(e), this.#t = new c(void 0), this.documentUnique = this.#t.asObservable(), this.#s = new g(!1), this.enabled = this.#s.asObservable(), this.#e = new k(), this.entries = this.#e.entries, this.activeEntryId = this.#e.activeId, this.schemaType = this.#e.schemaType, this.mappings = this.#e.mappings, this.#a = new c("none"), this.source = this.#a.asObservable(), this.#r = new m(void 0), this.defaultData = this.#r.asObservable(), this.#l = new c(""), this.contentTypeName = this.#l.asObservable(), this.#o = new c(void 0), this.resetError = this.#o.asObservable(), this.#c = new m([]), this.propertyTypes = this.#c.asObservable(), this.#p = new m([]), this.blockPropertyOptions = this.#p.asObservable(), this.#n = 0, this.#u = 0, this.provideContext(U, this), this.consumeContext(S, async (t) => {
      t && (this.observe(t.unique, (s) => {
        s && (this.#t.setValue(s), this.#f());
      }, "_documentUnique"), this.observe(t.structure.ownerContentType, (s) => {
        s && (this.#d = s.alias, this.#l.setValue(s.name ?? s.alias), this.#f());
      }, "_ownerContentType"), this.observe(t.structure.contentTypeProperties, (s) => {
        this.#c.setValue([...s ?? []]), this.#v(s ?? []).catch(console.error);
      }, "_contentTypeProperties"));
    });
  }
  #t;
  #s;
  #e;
  #a;
  #r;
  #l;
  #o;
  #c;
  #p;
  #n;
  /** For each Block Grid/List property, looks up its configured block element types and lists their properties. */
  async #v(e) {
    const t = ++this.#n, s = new w(this), i = new O(this), n = /* @__PURE__ */ new Map(), a = [];
    for (const r of e) {
      const { data: u } = await s.requestByUnique(r.dataType.unique);
      if (t !== this.#n) return;
      if (!u?.editorAlias || !E.has(u.editorAlias)) continue;
      const y = u.values?.find((o) => o.alias === "blocks")?.value;
      if (!y?.length) continue;
      const v = [...new Set(y.map((o) => o.contentElementTypeKey))];
      for (const o of v) {
        let h = n.get(o);
        h || (h = i.requestByUnique(o), n.set(o, h));
        const { data: l } = await h;
        if (t !== this.#n) return;
        if (l)
          for (const f of l.properties ?? [])
            a.push({
              alias: `${r.alias}/${l.alias}/${f.alias}`,
              gridLabel: r.name,
              blockLabel: l.name,
              label: f.name
            });
      }
    }
    t === this.#n && this.#p.setValue(a);
  }
  #d;
  #y;
  #u;
  destroy() {
    super.destroy();
  }
  /** Loads once both the document key and its content type alias are known. */
  #f() {
    const e = this.#t.value, t = this.#d, s = `${e}|${t}`;
    if (!e || !t || this.#y === s) return;
    this.#y = s;
    const i = ++this.#u;
    this.#s.setValue(!1), this.#e.load([]), this.#a.setValue("none"), this.#r.setValue(void 0), this.#T(e, t, i).catch(console.error);
  }
  /**
   * Saved per-document record wins; otherwise seed from the content type default without saving, so later default edits still reach untouched pages.
   * localStorage is only for an unreachable server: a 204 must not be masked by a stale copy.
   */
  async #T(e, t, s) {
    const i = () => s !== this.#u, n = await this.#g(t);
    if (!i()) {
      this.#r.setValue(n);
      try {
        const { data: a, response: r } = await p.get({
          url: `${d}/${e}`,
          security: [{ type: "http", scheme: "bearer" }]
        });
        if (i()) return;
        if (r.ok && b(r, a)) {
          this.#m(a), this.#a.setValue("override"), localStorage.setItem(this.#h(e), JSON.stringify(a));
          return;
        }
        if (r.ok) {
          localStorage.removeItem(this.#h(e)), this.#b();
          return;
        }
      } catch {
      }
      if (!i())
        try {
          const a = localStorage.getItem(this.#h(e));
          a && (this.#m(JSON.parse(a)), this.#a.setValue("override"));
        } catch {
        }
    }
  }
  async #g(e) {
    try {
      const { data: t, response: s } = await p.get({
        url: `${D}/${e}`,
        security: [{ type: "http", scheme: "bearer" }]
      });
      if (s.ok && b(s, t)) return t;
    } catch {
    }
  }
  /** Show the default (without saving) or, if there isn't one, an empty/off tab. */
  #b() {
    const e = this.#r.value;
    e ? (this.#m({ documentUnique: this.#t.value ?? "", ...e }), this.#a.setValue("default")) : (this.#s.setValue(!1), this.#e.load([]), this.#a.setValue("none"));
  }
  /** Delete this page's override so it follows the content type default again. */
  async resetToDefault() {
    const e = this.#t.value;
    if (!e) return !1;
    this.#o.setValue(void 0);
    try {
      const { response: t } = await p.delete({
        url: `${d}/${e}`,
        security: [{ type: "http", scheme: "bearer" }]
      });
      if (!t.ok)
        return this.#o.setValue(`The server rejected the reset (${t.status} ${t.statusText}).`), !1;
    } catch (t) {
      return console.error(t), this.#o.setValue("Could not reach the server."), !1;
    }
    return localStorage.removeItem(this.#h(e)), this.#b(), !0;
  }
  #m(e) {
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
    this.#a.setValue("override"), localStorage.setItem(this.#h(e), JSON.stringify(t)), p.post({
      url: d,
      body: t,
      security: [{ type: "http", scheme: "bearer" }]
    }).catch(() => {
    });
  }
  #h(e) {
    return `${V}${e}`;
  }
  #S() {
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
      id: this.#S(),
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
  P as JsonLdMappingWorkspaceViewContext,
  P as api
};
//# sourceMappingURL=json-ld-mapping.context-CoQ27Vvk.js.map
