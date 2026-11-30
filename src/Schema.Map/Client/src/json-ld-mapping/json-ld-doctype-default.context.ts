import { UmbControllerBase } from "@umbraco-cms/backoffice/class-api";
import type { UmbControllerHost } from "@umbraco-cms/backoffice/controller-api";
import {
  UmbArrayState,
  UmbBooleanState,
  UmbObjectState,
  UmbStringState,
} from "@umbraco-cms/backoffice/observable-api";
import type { UmbPropertyTypeModel } from "@umbraco-cms/backoffice/content-type";
import { umbHttpClient } from "@umbraco-cms/backoffice/http-client";
import {
  JSON_LD_DOCTYPE_DEFAULT_CONTEXT,
  hasBody,
  type JsonLdPropertyMapping,
} from "./types.js";

const LS_PREFIX  = "schema-map:doctype-defaults:";
const API_BASE   = "/umbraco/Schema.Map/api/v1/doctype-defaults";

/**
 * Context for managing doctype-level default JSON-LD mappings.
 * Similar to JsonLdMappingWorkspaceViewContext but operates at the content-type
 * level rather than individual document level.
 *
 * Persistence strategy:
 *  - On load: fetch from the server API; fall back to localStorage if the server
 *    returns nothing (e.g. not yet saved or offline dev).
 *  - On save: persist to the server API AND write a localStorage write-through
 *    cache so the UI is responsive even before the round-trip completes.
 */
export class JsonLdDoctypeDefaultContext extends UmbControllerBase {
  // ── State ──────────────────────────────────────────────────────────────────

  #contentTypeAlias = new UmbStringState<string | undefined>(undefined);
  readonly contentTypeAlias = this.#contentTypeAlias.asObservable();

  #enabled = new UmbBooleanState(false);
  readonly enabled = this.#enabled.asObservable();

  #schemaType = new UmbStringState<string>("");
  readonly schemaType = this.#schemaType.asObservable();

  #additionalSchemas = new UmbArrayState<string>([], (t) => t);
  readonly additionalSchemas = this.#additionalSchemas.asObservable();

  #mappings = new UmbArrayState<JsonLdPropertyMapping>([], (m) => m.id);
  readonly mappings = this.#mappings.asObservable();

  /** Set when the last server save failed; cleared by the next successful save. */
  #saveError = new UmbStringState<string | undefined>(undefined);
  readonly saveError = this.#saveError.asObservable();

  /** True when there are edits that haven't been saved yet. */
  #dirty = new UmbBooleanState(false);
  readonly dirty = this.#dirty.asObservable();

  #saving = new UmbBooleanState(false);
  readonly saving = this.#saving.asObservable();

  #propertyTypes = new UmbObjectState<UmbPropertyTypeModel[]>([]);
  readonly propertyTypes = this.#propertyTypes.asObservable();

  // ── Construction ──────────────────────────────────────────────────────────

  constructor(host: UmbControllerHost, contentTypeAlias: string) {
    super(host);

    this.provideContext(JSON_LD_DOCTYPE_DEFAULT_CONTEXT, this);

    this.#contentTypeAlias.setValue(contentTypeAlias);

    // Load initial data
    this.#load(contentTypeAlias).catch(console.error);
  }

  // ── Persistence ───────────────────────────────────────────────────────────

  async #load(contentTypeAlias: string): Promise<void> {
    // 1. Try server first — umbHttpClient carries the backoffice bearer token.
    try {
      const { data, response } = await umbHttpClient.get({
        url: `${API_BASE}/${contentTypeAlias}` as any,
        security: [{ type: "http", scheme: "bearer" }],
      });
      // 204 No Content means no default saved yet — treat the same as a miss
      // and fall through to localStorage so local state isn't wiped.
      if (response.ok && hasBody(response, data)) {
        this.#applyData(data as any);
        // Keep localStorage in sync.
        localStorage.setItem(this.#lsKey(contentTypeAlias), JSON.stringify(data));
        return;
      }
    } catch {
      // Network error — fall through to localStorage.
    }

    // 2. Fall back to localStorage cache.
    try {
      const raw = localStorage.getItem(this.#lsKey(contentTypeAlias));
      if (raw) this.#applyData(JSON.parse(raw));
    } catch {
      // Ignore corrupt cache.
    }
  }

  #applyData(data: any): void {
    const schemaType: string = data.schemaType ?? "";
    // Sanitise against records saved before `enabled` required a schema type
    // (or any other way `enabled: true` + no type got persisted) so loading
    // stale data can't show the toggle on in a state it could never reach today.
    this.#enabled.setValue(!!data.enabled && !!schemaType);
    this.#schemaType.setValue(schemaType);
    this.#additionalSchemas.setValue(data.additionalSchemas ?? []);
    // Migrate rows that pre-date the `id` field.
    const mappings = (data.mappings ?? []).map((m: any) =>
      m.id ? m : { ...m, id: this.#newId() },
    );
    this.#mappings.setValue(mappings);
  }

  /** Edits are held in memory until the editor presses Save. */
  #markDirty(): void {
    this.#dirty.setValue(true);
    this.#saveError.setValue(undefined);
  }

  /** Persist the current edits. Resolves true on success; failures set `saveError`. */
  async save(): Promise<boolean> {
    const alias = this.#contentTypeAlias.value;
    if (!alias || this.#saving.value) return false;

    // The toggle can be flipped on before a schema type is chosen (so the
    // type picker appears), but it must never persist as enabled until a
    // type is actually set — otherwise it's saved in a broken half-on state.
    const data = this.getData();

    this.#saving.setValue(true);
    try {
      const { response } = await umbHttpClient.post({
        url: API_BASE as any,
        body: data,
        security: [{ type: "http", scheme: "bearer" }],
      });
      if (!response.ok) {
        this.#saveError.setValue(`The server rejected the save (${response.status} ${response.statusText}).`);
        return false;
      }
      localStorage.setItem(this.#lsKey(alias), JSON.stringify(data));
      this.#saveError.setValue(undefined);
      this.#dirty.setValue(false);
      return true;
    } catch (err) {
      console.error(err);
      this.#saveError.setValue("Could not reach the server.");
      return false;
    } finally {
      this.#saving.setValue(false);
    }
  }

  #lsKey(contentTypeAlias: string): string {
    return `${LS_PREFIX}${contentTypeAlias}`;
  }

  #newId(): string {
    return crypto.randomUUID();
  }

  // ── Public API ────────────────────────────────────────────────────────────

  setEnabled(enabled: boolean): void {
    this.#enabled.setValue(enabled);
    this.#markDirty();
  }

  setSchemaType(type: string): void {
    this.#schemaType.setValue(type);
    this.#markDirty();
  }

  /** Include or exclude a sitewide schema (e.g. "BreadcrumbList") on this content type. */
  toggleAdditionalSchema(type: string, include: boolean): void {
    const current = this.#additionalSchemas.value ?? [];
    const next = include ? [...current.filter((t) => t !== type), type] : current.filter((t) => t !== type);
    this.#additionalSchemas.setValue(next);
    this.#markDirty();
  }

  /**
   * Add a fresh blank row. Optionally pre-fill `jsonLdTerm` (e.g. from the
   * schema properties reference panel).
   */
  addMapping(
    partial: Partial<Pick<JsonLdPropertyMapping, "propertyAlias" | "jsonLdTerm">> = {},
  ): void {
    const row: JsonLdPropertyMapping = {
      id:            this.#newId(),
      propertyAlias: partial.propertyAlias ?? "",
      jsonLdTerm:    partial.jsonLdTerm    ?? "",
    };
    this.#mappings.appendOne(row);
    this.#markDirty();
  }

  /** Update an existing row in-place, matched by `id`. */
  upsertMapping(mapping: JsonLdPropertyMapping): void {
    const existing = this.#mappings.value ?? [];
    const idx = existing.findIndex((m) => m.id === mapping.id);

    if (idx >= 0) {
      const updated = [...existing];
      updated[idx] = mapping;
      this.#mappings.setValue(updated);
    } else {
      this.#mappings.appendOne(mapping);
    }

    this.#markDirty();
  }

  /** Remove a mapping row by its UUID. */
  removeMapping(id: string): void {
    const updated = (this.#mappings.value ?? []).filter((m) => m.id !== id);
    this.#mappings.setValue(updated);
    this.#markDirty();
  }

  /** Clear all mappings for the current content type. */
  clearMappings(): void {
    this.#mappings.setValue([]);
    this.#markDirty();
  }

  /** Return the full data object for the current content type. */
  getData(): any {
    const alias = this.#contentTypeAlias.value;
    if (!alias) return undefined;
    return {
      contentTypeAlias: alias,
      enabled:          (this.#enabled.value ?? false) && !!this.#schemaType.value,
      schemaType:       this.#schemaType.value ?? "",
      mappings:         this.#mappings.value ?? [],
      additionalSchemas: this.#additionalSchemas.value ?? [],
    };
  }
}

export { JsonLdDoctypeDefaultContext as api };
