import { UmbControllerBase } from "@umbraco-cms/backoffice/class-api";
import type { UmbControllerHost } from "@umbraco-cms/backoffice/controller-api";
import {
  UmbArrayState,
  UmbBooleanState,
  UmbObjectState,
  UmbStringState,
} from "@umbraco-cms/backoffice/observable-api";
import { UMB_DOCUMENT_WORKSPACE_CONTEXT } from "@umbraco-cms/backoffice/document";
import type { UmbPropertyTypeModel } from "@umbraco-cms/backoffice/content-type";
import { umbHttpClient } from "@umbraco-cms/backoffice/http-client";
import {
  JSON_LD_MAPPING_CONTEXT,
  type JsonLdMappingData,
  hasBody,
  type JsonLdPropertyMapping,
} from "./types.js";

/** Shape returned by the doctype-defaults API (extends the per-page data with extra schemas). */
export interface JsonLdDoctypeDefault {
  contentTypeAlias: string;
  enabled: boolean;
  schemaType: string;
  mappings: JsonLdPropertyMapping[];
  additionalSchemas?: string[];
}

const LS_PREFIX  = "schema-map:mappings:";
const API_BASE   = "/umbraco/Schema.Map/api/v1/mappings";
const API_DEFAULTS_BASE = "/umbraco/Schema.Map/api/v1/doctype-defaults";

/** Per-page mapping state: loads from the server (localStorage fallback), saves to both; pre-`id` data is migrated on load. */
export class JsonLdMappingWorkspaceViewContext extends UmbControllerBase {
  #documentUnique = new UmbStringState<string | undefined>(undefined);
  readonly documentUnique = this.#documentUnique.asObservable();

  #enabled = new UmbBooleanState(false);
  readonly enabled = this.#enabled.asObservable();

  #schemaType = new UmbStringState<string>("");
  readonly schemaType = this.#schemaType.asObservable();

  #mappings = new UmbArrayState<JsonLdPropertyMapping>([], (m) => m.id);
  readonly mappings = this.#mappings.asObservable();

  /** Where settings come from: "default" (inherited), "override" (saved on this page) or "none". */
  #source = new UmbStringState<"default" | "override" | "none">("none");
  readonly source = this.#source.asObservable();

  /** The content type's default from the Schema.Map section, if one exists. */
  #defaultData = new UmbObjectState<JsonLdDoctypeDefault | undefined>(undefined);
  readonly defaultData = this.#defaultData.asObservable();

  #contentTypeName = new UmbStringState<string>("");
  readonly contentTypeName = this.#contentTypeName.asObservable();

  #resetError = new UmbStringState<string | undefined>(undefined);
  readonly resetError = this.#resetError.asObservable();

  #propertyTypes = new UmbObjectState<UmbPropertyTypeModel[]>([]);
  readonly propertyTypes = this.#propertyTypes.asObservable();

  constructor(host: UmbControllerHost) {
    super(host);

    this.provideContext(JSON_LD_MAPPING_CONTEXT, this);

    this.consumeContext(UMB_DOCUMENT_WORKSPACE_CONTEXT, async (ctx) => {
      if (!ctx) return;

      this.observe(ctx.unique, (unique) => {
        if (!unique) return;
        this.#documentUnique.setValue(unique);
        this.#maybeLoad();
      }, "_documentUnique");

      this.observe(ctx.structure.ownerContentType, (contentType) => {
        if (!contentType) return;
        this.#contentTypeAlias = contentType.alias;
        this.#contentTypeName.setValue(contentType.name ?? contentType.alias);
        this.#maybeLoad();
      }, "_ownerContentType");

      // Includes composition/parent properties (ownerContentType has only its own).
      this.observe(ctx.structure.contentTypeProperties, (properties) => {
        this.#propertyTypes.setValue([...(properties ?? [])]);
      }, "_contentTypeProperties");
    });
  }

  #contentTypeAlias?: string;
  #loadedFor?: string;
  #loadToken = 0;

  override destroy(): void {
    super.destroy();
  }

  /** Loads once both the document key and its content type alias are known. */
  #maybeLoad(): void {
    const unique = this.#documentUnique.value;
    const alias = this.#contentTypeAlias;
    const key = `${unique}|${alias}`;
    if (!unique || !alias || this.#loadedFor === key) return;
    this.#loadedFor = key;
    // Any load still in flight for a previous page/content type is now stale.
    const token = ++this.#loadToken;
    this.#enabled.setValue(false);
    this.#schemaType.setValue("");
    this.#mappings.setValue([]);
    this.#source.setValue("none");
    this.#defaultData.setValue(undefined);
    this.#load(unique, alias, token).catch(console.error);
  }

  /**
   * Saved per-document record wins; otherwise seed from the content type default without saving, so later default edits still reach untouched pages.
   * localStorage is only for an unreachable server: a 204 must not be masked by a stale copy.
   */
  async #load(unique: string, contentTypeAlias: string, token: number): Promise<void> {
    const stale = () => token !== this.#loadToken;
    // The default is always fetched: it's shown to the editor even when overridden.
    const defaults = await this.#fetchDefault(contentTypeAlias);
    if (stale()) return;
    this.#defaultData.setValue(defaults);

    try {
      const { data, response } = await umbHttpClient.get({
        url: `${API_BASE}/${unique}` as any,
        security: [{ type: "http", scheme: "bearer" }],
      });
      if (stale()) return;

      // A 204 comes back as an empty object, which is truthy, so check for a real body.
      if (response.ok && hasBody(response, data)) {
        this.#applyData(data as JsonLdMappingData);
        this.#source.setValue("override");
        localStorage.setItem(this.#lsKey(unique), JSON.stringify(data));
        return;
      }

      if (response.ok) {
        // 204: no override saved — drop any stale cache and seed from the default.
        localStorage.removeItem(this.#lsKey(unique));
        this.#applyDefaultOrEmpty();
        return;
      }
    } catch {
    }

    if (stale()) return;
    try {
      const raw = localStorage.getItem(this.#lsKey(unique));
      if (raw) {
        this.#applyData(JSON.parse(raw));
        this.#source.setValue("override");
      }
    } catch {
      // Ignore corrupt cache.
    }
  }

  async #fetchDefault(contentTypeAlias: string): Promise<JsonLdDoctypeDefault | undefined> {
    try {
      const { data, response } = await umbHttpClient.get({
        url: `${API_DEFAULTS_BASE}/${contentTypeAlias}` as any,
        security: [{ type: "http", scheme: "bearer" }],
      });
      if (response.ok && hasBody(response, data)) return data as JsonLdDoctypeDefault;
    } catch {
    }
    return undefined;
  }

  /** Show the default (without saving) or, if there isn't one, an empty/off tab. */
  #applyDefaultOrEmpty(): void {
    const defaults = this.#defaultData.value;
    if (defaults) {
      this.#applyData({ documentUnique: this.#documentUnique.value ?? "", ...defaults });
      this.#source.setValue("default");
    } else {
      this.#enabled.setValue(false);
      this.#schemaType.setValue("");
      this.#mappings.setValue([]);
      this.#source.setValue("none");
    }
  }

  /** Delete this page's override so it follows the content type default again. */
  async resetToDefault(): Promise<boolean> {
    const unique = this.#documentUnique.value;
    if (!unique) return false;
    this.#resetError.setValue(undefined);
    try {
      const { response } = await umbHttpClient.delete({
        url: `${API_BASE}/${unique}` as any,
        security: [{ type: "http", scheme: "bearer" }],
      });
      if (!response.ok) {
        this.#resetError.setValue(`The server rejected the reset (${response.status} ${response.statusText}).`);
        return false;
      }
    } catch (err) {
      console.error(err);
      this.#resetError.setValue("Could not reach the server.");
      return false;
    }
    localStorage.removeItem(this.#lsKey(unique));
    this.#applyDefaultOrEmpty();
    return true;
  }

  #applyData(data: JsonLdMappingData): void {
    this.#enabled.setValue(data.enabled ?? false);
    this.#schemaType.setValue(data.schemaType ?? "");
    // Migrate rows that pre-date the `id` field.
    const mappings = (data.mappings ?? []).map((m) =>
      m.id ? m : { ...m, id: this.#newId() },
    );
    this.#mappings.setValue(mappings);
  }

  #save(): void {
    const unique = this.#documentUnique.value;
    if (!unique) return;

    const data: JsonLdMappingData = {
      documentUnique: unique,
      enabled:        this.#enabled.value ?? false,
      schemaType:     this.#schemaType.value ?? "",
      mappings:       this.#mappings.value ?? [],
    };

    // Any edit turns the page's settings into its own override.
    this.#source.setValue("override");

    localStorage.setItem(this.#lsKey(unique), JSON.stringify(data));

    // Persist server-side in the background — umbHttpClient carries the backoffice bearer token.
    umbHttpClient.post({
      url: API_BASE as any,
      body: data,
      security: [{ type: "http", scheme: "bearer" }],
    }).catch(() => {
      // Silent — data is safe in localStorage until next successful save.
    });
  }

  #lsKey(unique: string): string {
    return `${LS_PREFIX}${unique}`;
  }

  #newId(): string {
    return crypto.randomUUID();
  }

  setEnabled(enabled: boolean): void {
    this.#enabled.setValue(enabled);
    this.#save();
  }

  setSchemaType(type: string): void {
    this.#schemaType.setValue(type);
    this.#save();
  }

  /** Adds a blank row, optionally pre-filled with `jsonLdTerm`. */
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

  removeMapping(id: string): void {
    const updated = (this.#mappings.value ?? []).filter((m) => m.id !== id);
    this.#mappings.setValue(updated);
    this.#save();
  }

  clearMappings(): void {
    this.#mappings.setValue([]);
    this.#save();
  }

  getData(): JsonLdMappingData | undefined {
    const unique = this.#documentUnique.value;
    if (!unique) return undefined;
    return {
      documentUnique: unique,
      enabled:        this.#enabled.value ?? false,
      schemaType:     this.#schemaType.value ?? "",
      mappings:       this.#mappings.value ?? [],
    };
  }
}

export { JsonLdMappingWorkspaceViewContext as api };
