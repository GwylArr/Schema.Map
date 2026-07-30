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

  #mappings = new UmbArrayState<JsonLdPropertyMapping>([], (m) => m.id);
  readonly mappings = this.#mappings.asObservable();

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
      if (response.ok && data) {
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
    this.#enabled.setValue(data.enabled ?? false);
    this.#schemaType.setValue(data.schemaType ?? "");
    // Migrate rows that pre-date the `id` field.
    const mappings = (data.mappings ?? []).map((m: any) =>
      m.id ? m : { ...m, id: this.#newId() },
    );
    this.#mappings.setValue(mappings);
  }

  #save(): void {
    const alias = this.#contentTypeAlias.value;
    if (!alias) return;

    const data = {
      contentTypeAlias: alias,
      enabled:          this.#enabled.value ?? false,
      schemaType:       this.#schemaType.value ?? "",
      mappings:         this.#mappings.value ?? [],
    };

    // Write-through cache — instant, no await needed.
    localStorage.setItem(this.#lsKey(alias), JSON.stringify(data));

    // Persist server-side in the background — umbHttpClient carries the backoffice bearer token.
    umbHttpClient.post({
      url: API_BASE as any,
      body: data,
      security: [{ type: "http", scheme: "bearer" }],
    }).catch(() => {
      // Silent — data is safe in localStorage until next successful save.
    });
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
    this.#save();
  }

  setSchemaType(type: string): void {
    this.#schemaType.setValue(type);
    this.#save();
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
    this.#save();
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

    this.#save();
  }

  /** Remove a mapping row by its UUID. */
  removeMapping(id: string): void {
    const updated = (this.#mappings.value ?? []).filter((m) => m.id !== id);
    this.#mappings.setValue(updated);
    this.#save();
  }

  /** Clear all mappings for the current content type. */
  clearMappings(): void {
    this.#mappings.setValue([]);
    this.#save();
  }

  /** Return the full data object for the current content type. */
  getData(): any {
    const alias = this.#contentTypeAlias.value;
    if (!alias) return undefined;
    return {
      contentTypeAlias: alias,
      enabled:          this.#enabled.value ?? false,
      schemaType:       this.#schemaType.value ?? "",
      mappings:         this.#mappings.value ?? [],
    };
  }
}

export { JsonLdDoctypeDefaultContext as api };
