import { UmbArrayState as a, UmbStringState as h } from "@umbraco-cms/backoffice/observable-api";
class d {
  constructor() {
    this.#t = new a([], (s) => s.id), this.entries = this.#t.asObservable(), this.#s = new h(""), this.activeId = this.#s.asObservable(), this.#h = new h(""), this.schemaType = this.#h.asObservable(), this.#i = new a([], (s) => s.id), this.mappings = this.#i.asObservable();
  }
  #t;
  #s;
  #h;
  #i;
  get #e() {
    return this.#t.value ?? [];
  }
  /** Replaces everything; always leaves at least one (possibly blank) entry so there is something to edit. */
  load(s) {
    const t = (s ?? []).map((i) => ({
      id: i.id || crypto.randomUUID(),
      schemaType: i.schemaType ?? "",
      mappings: (i.mappings ?? []).map((e) => e.id ? e : { ...e, id: crypto.randomUUID() })
    }));
    t.length === 0 && t.push(this.#p()), this.#t.setValue(t), this.#s.setValue(t[0].id), this.#a();
  }
  /** Entries to persist: those without a type are still being set up and are left out. */
  toData() {
    return this.#e.filter((s) => s.schemaType);
  }
  select(s) {
    this.#e.some((t) => t.id === s) && (this.#s.setValue(s), this.#a());
  }
  /** Adds a blank entry and makes it active. */
  add() {
    const s = this.#p();
    this.#t.setValue([...this.#e, s]), this.#s.setValue(s.id), this.#a();
  }
  /** Removes an entry; the last one is blanked instead so the editor never has nothing. */
  remove(s) {
    const t = this.#e.filter((i) => i.id !== s);
    t.length === 0 && t.push(this.#p()), this.#t.setValue(t), (this.#s.value === s || !t.some((i) => i.id === this.#s.value)) && this.#s.setValue(t[0].id), this.#a();
  }
  setSchemaType(s) {
    this.#n((t) => ({ ...t, schemaType: s }));
  }
  setMappings(s) {
    this.#n((t) => ({ ...t, mappings: s }));
  }
  addMapping(s) {
    this.setMappings([...this.#i.value ?? [], s]);
  }
  upsertMapping(s) {
    const t = this.#i.value ?? [], i = t.findIndex((p) => p.id === s.id);
    if (i < 0) return this.setMappings([...t, s]);
    const e = [...t];
    e[i] = s, this.setMappings(e);
  }
  removeMapping(s) {
    this.setMappings((this.#i.value ?? []).filter((t) => t.id !== s));
  }
  #n(s) {
    const t = this.#s.value;
    this.#t.setValue(this.#e.map((i) => i.id === t ? s(i) : i)), this.#a();
  }
  #a() {
    const s = this.#e.find((t) => t.id === this.#s.value);
    this.#h.setValue(s?.schemaType ?? ""), this.#i.setValue(s?.mappings ?? []);
  }
  #p() {
    return { id: crypto.randomUUID(), schemaType: "", mappings: [] };
  }
}
export {
  d as S
};
//# sourceMappingURL=schema-entries.model-DAKgoDlB.js.map
