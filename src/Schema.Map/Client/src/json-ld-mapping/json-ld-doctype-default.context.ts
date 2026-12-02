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
import { SchemaEntriesModel } from "./schema-entries.model.js";

const LS_PREFIX  = "schema-map:doctype-defaults:";
const API_BASE   = "/umbraco/Schema.Map/api/v1/doctype-defaults";

/** Per-content-type counterpart of JsonLdMappingWorkspaceViewContext; loads from the server (localStorage fallback) and writes both on save. */
export class JsonLdDoctypeDefaultContext extends UmbControllerBase {
  #contentTypeAlias = new UmbStringState<string | undefined>(undefined);
  readonly contentTypeAlias = this.#contentTypeAlias.asObservable();

  #enabled = new UmbBooleanState(false);
  readonly enabled = this.#enabled.asObservable();

  /** The content type's schemas; `schemaType` and `mappings` follow the one being edited. */
  #model = new SchemaEntriesModel();
  readonly entries = this.#model.entries;
  readonly activeEntryId = this.#model.activeId;
  readonly schemaType = this.#model.schemaType;
  readonly mappings = this.#model.mappings;

  #additionalSchemas = new UmbArrayState<string>([], (t) => t);
  readonly additionalSchemas = this.#additionalSchemas.asObservable();

  #autoMappingMode = new UmbStringState<string>("disabled");
  readonly autoMappingMode = this.#autoMappingMode.asObservable();

  #autoMappingSuppressions = new UmbArrayState<string>([], (a) => a);
  readonly autoMappingSuppressions = this.#autoMappingSuppressions.asObservable();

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

  constructor(host: UmbControllerHost, contentTypeAlias: string) {
    super(host);

    this.provideContext(JSON_LD_DOCTYPE_DEFAULT_CONTEXT, this);

    this.#contentTypeAlias.setValue(contentTypeAlias);

    this.#load(contentTypeAlias).catch(console.error);
  }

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
        localStorage.setItem(this.#lsKey(contentTypeAlias), JSON.stringify(data));
        return;
      }
    } catch {
    }

    try {
      const raw = localStorage.getItem(this.#lsKey(contentTypeAlias));
      if (raw) this.#applyData(JSON.parse(raw));
    } catch {
      // Ignore corrupt cache.
    }
  }

  #applyData(data: any): void {
    this.#model.load(data.schemas);
    // Records saved with enabled: true but no schema type can't occur today; don't show the toggle on.
    this.#enabled.setValue(!!data.enabled && this.#model.toData().length > 0);
    this.#additionalSchemas.setValue(data.additionalSchemas ?? []);
    this.#autoMappingMode.setValue(data.autoMappingMode ?? "disabled");
    this.#autoMappingSuppressions.setValue(data.autoMappingSuppressions ?? []);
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

    // The toggle may be on before a type is chosen (so the picker shows) but must not persist as enabled without one.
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

  setEnabled(enabled: boolean): void {
    this.#enabled.setValue(enabled);
    this.#markDirty();
  }

  setSchemaType(type: string): void {
    this.#model.setSchemaType(type);
    this.#markDirty();
  }

  selectEntry(id: string): void {
    this.#model.select(id);
  }

  addEntry(): void {
    this.#model.add();
  }

  removeEntry(id: string): void {
    this.#model.remove(id);
    this.#markDirty();
  }

  /** Include or exclude a sitewide schema (e.g. "BreadcrumbList") on this content type. */
  toggleAdditionalSchema(type: string, include: boolean): void {
    const current = this.#additionalSchemas.value ?? [];
    const next = include ? [...current.filter((t) => t !== type), type] : current.filter((t) => t !== type);
    this.#additionalSchemas.setValue(next);
    this.#markDirty();
  }

  setAutoMappingMode(mode: string): void {
    this.#autoMappingMode.setValue(mode);
    this.#markDirty();
  }

  setAutoMappingSuppressions(aliases: string[]): void {
    this.#autoMappingSuppressions.setValue(aliases);
    this.#markDirty();
  }

  /** Adds a blank row, optionally pre-filled with `jsonLdTerm`. */
  addMapping(
    partial: Partial<Pick<JsonLdPropertyMapping, "propertyAlias" | "jsonLdTerm">> = {},
  ): void {
    this.#model.addMapping({
      id:            this.#newId(),
      propertyAlias: partial.propertyAlias ?? "",
      jsonLdTerm:    partial.jsonLdTerm    ?? "",
    });
    this.#markDirty();
  }

  upsertMapping(mapping: JsonLdPropertyMapping): void {
    this.#model.upsertMapping(mapping);
    this.#markDirty();
  }

  removeMapping(id: string): void {
    this.#model.removeMapping(id);
    this.#markDirty();
  }

  clearMappings(): void {
    this.#model.setMappings([]);
    this.#markDirty();
  }

  getData(): any {
    const alias = this.#contentTypeAlias.value;
    if (!alias) return undefined;
    return {
      contentTypeAlias: alias,
      enabled:          (this.#enabled.value ?? false) && this.#model.toData().length > 0,
      schemas:          this.#model.toData(),
      additionalSchemas: this.#additionalSchemas.value ?? [],
      autoMappingMode:   this.#autoMappingMode.value ?? "disabled",
      autoMappingSuppressions: this.#autoMappingSuppressions.value ?? [],
    };
  }
}

export { JsonLdDoctypeDefaultContext as api };
