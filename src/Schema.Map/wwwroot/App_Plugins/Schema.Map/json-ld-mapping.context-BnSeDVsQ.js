import { UmbControllerBase as c } from "@umbraco-cms/backoffice/class-api";
import { UmbStringState as r, UmbBooleanState as d, UmbArrayState as m, UmbObjectState as l } from "@umbraco-cms/backoffice/observable-api";
import { UMB_DOCUMENT_WORKSPACE_CONTEXT as y } from "@umbraco-cms/backoffice/document";
import { umbHttpClient as h } from "@umbraco-cms/backoffice/http-client";
import { J as f, h as u } from "./bundle.manifests-BktxVuE5.js";
const v = "schema-map:mappings:", o = "/umbraco/Schema.Map/api/v1/mappings", b = "/umbraco/Schema.Map/api/v1/doctype-defaults";
class U extends c {
  constructor(e) {
    super(e), this.#t = new r(void 0), this.documentUnique = this.#t.asObservable(), this.#s = new d(!1), this.enabled = this.#s.asObservable(), this.#a = new r(""), this.schemaType = this.#a.asObservable(), this.#e = new m([], (t) => t.id), this.mappings = this.#e.asObservable(), this.#i = new r("none"), this.source = this.#i.asObservable(), this.#h = new l(void 0), this.defaultData = this.#h.asObservable(), this.#l = new r(""), this.contentTypeName = this.#l.asObservable(), this.#n = new r(void 0), this.resetError = this.#n.asObservable(), this.#u = new l([]), this.propertyTypes = this.#u.asObservable(), this.#p = 0, this.provideContext(f, this), this.consumeContext(y, async (t) => {
      t && (this.observe(t.unique, (s) => {
        s && (this.#t.setValue(s), this.#y());
      }, "_documentUnique"), this.observe(t.structure.ownerContentType, (s) => {
        s && (this.#d = s.alias, this.#l.setValue(s.name ?? s.alias), this.#y());
      }, "_ownerContentType"), this.observe(t.structure.contentTypeProperties, (s) => {
        this.#u.setValue([...s ?? []]);
      }, "_contentTypeProperties"));
    });
  }
  #t;
  #s;
  #a;
  #e;
  #i;
  #h;
  #l;
  #n;
  #u;
  #d;
  #m;
  #p;
  destroy() {
    super.destroy();
  }
  /** Loads once both the document key and its content type alias are known. */
  #y() {
    const e = this.#t.value, t = this.#d, s = `${e}|${t}`;
    if (!e || !t || this.#m === s) return;
    this.#m = s;
    const a = ++this.#p;
    this.#s.setValue(!1), this.#a.setValue(""), this.#e.setValue([]), this.#i.setValue("none"), this.#h.setValue(void 0), this.#b(e, t, a).catch(console.error);
  }
  /**
   * Saved per-document record wins; otherwise seed from the content type default without saving, so later default edits still reach untouched pages.
   * localStorage is only for an unreachable server: a 204 must not be masked by a stale copy.
   */
  async #b(e, t, s) {
    const a = () => s !== this.#p, p = await this.#V(t);
    if (!a()) {
      this.#h.setValue(p);
      try {
        const { data: i, response: n } = await h.get({
          url: `${o}/${e}`,
          security: [{ type: "http", scheme: "bearer" }]
        });
        if (a()) return;
        if (n.ok && u(n, i)) {
          this.#c(i), this.#i.setValue("override"), localStorage.setItem(this.#o(e), JSON.stringify(i));
          return;
        }
        if (n.ok) {
          localStorage.removeItem(this.#o(e)), this.#f();
          return;
        }
      } catch {
      }
      if (!a())
        try {
          const i = localStorage.getItem(this.#o(e));
          i && (this.#c(JSON.parse(i)), this.#i.setValue("override"));
        } catch {
        }
    }
  }
  async #V(e) {
    try {
      const { data: t, response: s } = await h.get({
        url: `${b}/${e}`,
        security: [{ type: "http", scheme: "bearer" }]
      });
      if (s.ok && u(s, t)) return t;
    } catch {
    }
  }
  /** Show the default (without saving) or, if there isn't one, an empty/off tab. */
  #f() {
    const e = this.#h.value;
    e ? (this.#c({ documentUnique: this.#t.value ?? "", ...e }), this.#i.setValue("default")) : (this.#s.setValue(!1), this.#a.setValue(""), this.#e.setValue([]), this.#i.setValue("none"));
  }
  /** Delete this page's override so it follows the content type default again. */
  async resetToDefault() {
    const e = this.#t.value;
    if (!e) return !1;
    this.#n.setValue(void 0);
    try {
      const { response: t } = await h.delete({
        url: `${o}/${e}`,
        security: [{ type: "http", scheme: "bearer" }]
      });
      if (!t.ok)
        return this.#n.setValue(`The server rejected the reset (${t.status} ${t.statusText}).`), !1;
    } catch (t) {
      return console.error(t), this.#n.setValue("Could not reach the server."), !1;
    }
    return localStorage.removeItem(this.#o(e)), this.#f(), !0;
  }
  #c(e) {
    this.#s.setValue(e.enabled ?? !1), this.#a.setValue(e.schemaType ?? "");
    const t = (e.mappings ?? []).map(
      (s) => s.id ? s : { ...s, id: this.#v() }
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
    this.#i.setValue("override"), localStorage.setItem(this.#o(e), JSON.stringify(t)), h.post({
      url: o,
      body: t,
      security: [{ type: "http", scheme: "bearer" }]
    }).catch(() => {
    });
  }
  #o(e) {
    return `${v}${e}`;
  }
  #v() {
    return crypto.randomUUID();
  }
  setEnabled(e) {
    this.#s.setValue(e), this.#r();
  }
  setSchemaType(e) {
    this.#a.setValue(e), this.#r();
  }
  /** Adds a blank row, optionally pre-filled with `jsonLdTerm`. */
  addMapping(e = {}) {
    const t = {
      id: this.#v(),
      propertyAlias: e.propertyAlias ?? "",
      jsonLdTerm: e.jsonLdTerm ?? ""
    };
    this.#e.appendOne(t), this.#r();
  }
  upsertMapping(e) {
    const t = this.#e.value ?? [], s = t.findIndex((a) => a.id === e.id);
    if (s >= 0) {
      const a = [...t];
      a[s] = e, this.#e.setValue(a);
    } else
      this.#e.appendOne(e);
    this.#r();
  }
  removeMapping(e) {
    const t = (this.#e.value ?? []).filter((s) => s.id !== e);
    this.#e.setValue(t), this.#r();
  }
  clearMappings() {
    this.#e.setValue([]), this.#r();
  }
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
  U as JsonLdMappingWorkspaceViewContext,
  U as api
};
//# sourceMappingURL=json-ld-mapping.context-BnSeDVsQ.js.map
