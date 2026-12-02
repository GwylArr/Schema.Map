import { UmbArrayState, UmbStringState } from "@umbraco-cms/backoffice/observable-api";
import type { JsonLdPropertyMapping, JsonLdSchemaEntry } from "./types.js";

/**
 * The schemas on a page or content type. One entry is "active" at a time; `schemaType` and `mappings`
 * mirror it so the editing UI can work on a single schema. Edits go through the methods here and the
 * owner persists afterwards.
 */
export class SchemaEntriesModel {
  #entries = new UmbArrayState<JsonLdSchemaEntry>([], (e) => e.id);
  readonly entries = this.#entries.asObservable();

  #activeId = new UmbStringState<string>("");
  readonly activeId = this.#activeId.asObservable();

  #schemaType = new UmbStringState<string>("");
  readonly schemaType = this.#schemaType.asObservable();

  #mappings = new UmbArrayState<JsonLdPropertyMapping>([], (m) => m.id);
  readonly mappings = this.#mappings.asObservable();

  get #list(): JsonLdSchemaEntry[] {
    return this.#entries.value ?? [];
  }

  /** Replaces everything; always leaves at least one (possibly blank) entry so there is something to edit. */
  load(entries: JsonLdSchemaEntry[] | undefined): void {
    const list = (entries ?? []).map((e) => ({
      id: e.id || crypto.randomUUID(),
      schemaType: e.schemaType ?? "",
      mappings: (e.mappings ?? []).map((m) => (m.id ? m : { ...m, id: crypto.randomUUID() })),
    }));
    if (list.length === 0) list.push(this.#blank());
    this.#entries.setValue(list);
    this.#activeId.setValue(list[0].id);
    this.#publish();
  }

  /** Entries to persist: those without a type are still being set up and are left out. */
  toData(): JsonLdSchemaEntry[] {
    return this.#list.filter((e) => e.schemaType);
  }

  select(id: string): void {
    if (!this.#list.some((e) => e.id === id)) return;
    this.#activeId.setValue(id);
    this.#publish();
  }

  /** Adds a blank entry and makes it active. */
  add(): void {
    const entry = this.#blank();
    this.#entries.setValue([...this.#list, entry]);
    this.#activeId.setValue(entry.id);
    this.#publish();
  }

  /** Removes an entry; the last one is blanked instead so the editor never has nothing. */
  remove(id: string): void {
    const rest = this.#list.filter((e) => e.id !== id);
    if (rest.length === 0) rest.push(this.#blank());
    this.#entries.setValue(rest);
    if (this.#activeId.value === id || !rest.some((e) => e.id === this.#activeId.value)) {
      this.#activeId.setValue(rest[0].id);
    }
    this.#publish();
  }

  setSchemaType(type: string): void {
    this.#updateActive((e) => ({ ...e, schemaType: type }));
  }

  setMappings(mappings: JsonLdPropertyMapping[]): void {
    this.#updateActive((e) => ({ ...e, mappings }));
  }

  addMapping(row: JsonLdPropertyMapping): void {
    this.setMappings([...this.#mappings.value ?? [], row]);
  }

  upsertMapping(mapping: JsonLdPropertyMapping): void {
    const existing = this.#mappings.value ?? [];
    const idx = existing.findIndex((m) => m.id === mapping.id);
    if (idx < 0) return this.setMappings([...existing, mapping]);
    const updated = [...existing];
    updated[idx] = mapping;
    this.setMappings(updated);
  }

  removeMapping(id: string): void {
    this.setMappings((this.#mappings.value ?? []).filter((m) => m.id !== id));
  }

  #updateActive(change: (e: JsonLdSchemaEntry) => JsonLdSchemaEntry): void {
    const id = this.#activeId.value;
    this.#entries.setValue(this.#list.map((e) => (e.id === id ? change(e) : e)));
    this.#publish();
  }

  #publish(): void {
    const active = this.#list.find((e) => e.id === this.#activeId.value);
    this.#schemaType.setValue(active?.schemaType ?? "");
    this.#mappings.setValue(active?.mappings ?? []);
  }

  #blank(): JsonLdSchemaEntry {
    return { id: crypto.randomUUID(), schemaType: "", mappings: [] };
  }
}
