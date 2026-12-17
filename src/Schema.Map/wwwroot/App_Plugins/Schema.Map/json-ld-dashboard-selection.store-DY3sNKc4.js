import { UmbArrayState as a, UmbStringState as e } from "@umbraco-cms/backoffice/observable-api";
class l {
  constructor() {
    this.#i = new a([], (s) => s.id), this.contentTypes = this.#i.asObservable(), this.#s = new e("loading"), this.loadingState = this.#s.asObservable(), this.#t = new e(void 0), this.error = this.#t.asObservable(), this.#e = new e(void 0), this.selectedAlias = this.#e.asObservable();
  }
  #i;
  #s;
  #t;
  #e;
  setContentTypes(s) {
    this.#i.setValue(s), this.#s.setValue("idle"), this.#t.setValue(void 0);
    const t = this.#e.value;
    t && s.some((i) => i.alias === t) || this.#e.setValue(s[0]?.alias);
  }
  setLoading() {
    this.#s.setValue("loading"), this.#t.setValue(void 0);
  }
  setError(s) {
    this.#s.setValue("error"), this.#t.setValue(s);
  }
  select(s) {
    this.#e.setValue(s);
  }
  getContentType(s) {
    if (s)
      return this.#i.value.find((t) => t.alias === s);
  }
}
const h = new l();
export {
  h as j
};
//# sourceMappingURL=json-ld-dashboard-selection.store-DY3sNKc4.js.map
