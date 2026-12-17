import { UmbControllerBase } from "@umbraco-cms/backoffice/class-api";
import type { UmbControllerHost } from "@umbraco-cms/backoffice/controller-api";
import {
  UmbBooleanState,
  UmbObjectState,
  UmbStringState,
} from "@umbraco-cms/backoffice/observable-api";
import { UMB_DOCUMENT_WORKSPACE_CONTEXT } from "@umbraco-cms/backoffice/document";
import type { UmbPropertyTypeModel } from "@umbraco-cms/backoffice/content-type";
import { UmbDataTypeDetailRepository } from "@umbraco-cms/backoffice/data-type";
import { UmbDocumentTypeDetailRepository } from "@umbraco-cms/backoffice/document-type";
import { umbHttpClient } from "@umbraco-cms/backoffice/http-client";
import {
  JSON_LD_MAPPING_CONTEXT,
  type JsonLdBlockPropertyOption,
  type JsonLdMappingData,
  hasBody,
  type JsonLdPropertyMapping,
  type JsonLdSchemaEntry,
} from "./types.js";
import { SchemaEntriesModel } from "./schema-entries.model.js";

/** Editor aliases whose configured blocks' element-type properties are also offered as mapping sources. */
const BLOCK_EDITOR_ALIASES = new Set(["Umbraco.BlockGrid", "Umbraco.BlockList"]);

/** Shape returned by the doctype-defaults API (extends the per-page data with extra schemas). */
export interface JsonLdDoctypeDefault {
  contentTypeAlias: string;
  enabled: boolean;
  schemas: JsonLdSchemaEntry[];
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

  /** The page's schemas; `schemaType` and `mappings` follow the one being edited. */
  #model = new SchemaEntriesModel();
  readonly entries = this.#model.entries;
  readonly activeEntryId = this.#model.activeId;
  readonly schemaType = this.#model.schemaType;
  readonly mappings = this.#model.mappings;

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

  /** Properties reachable inside the content type's Block Grid/List properties (first-matching-block only). */
  #blockPropertyOptions = new UmbObjectState<JsonLdBlockPropertyOption[]>([]);
  readonly blockPropertyOptions = this.#blockPropertyOptions.asObservable();
  #blockOptionsToken = 0;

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
        this.#loadBlockPropertyOptions(properties ?? []).catch(console.error);
      }, "_contentTypeProperties");
    });
  }

  /** For each Block Grid/List property, looks up its configured block element types and lists their properties. */
  async #loadBlockPropertyOptions(properties: readonly UmbPropertyTypeModel[]): Promise<void> {
    const token = ++this.#blockOptionsToken;
    const dataTypeRepo = new UmbDataTypeDetailRepository(this);
    const docTypeRepo = new UmbDocumentTypeDetailRepository(this);
    const elementTypeCache = new Map<string, ReturnType<typeof docTypeRepo.requestByUnique>>();
    const options: JsonLdBlockPropertyOption[] = [];

    for (const prop of properties) {
      const { data: dataType } = await dataTypeRepo.requestByUnique(prop.dataType.unique);
      if (token !== this.#blockOptionsToken) return;
      if (!dataType?.editorAlias || !BLOCK_EDITOR_ALIASES.has(dataType.editorAlias)) continue;

      const blocksConfig = dataType.values?.find((v) => v.alias === "blocks")?.value as
        | Array<{ contentElementTypeKey: string }>
        | undefined;
      if (!blocksConfig?.length) continue;

      const elementTypeKeys = [...new Set(blocksConfig.map((b) => b.contentElementTypeKey))];
      for (const key of elementTypeKeys) {
        let request = elementTypeCache.get(key);
        if (!request) {
          request = docTypeRepo.requestByUnique(key);
          elementTypeCache.set(key, request);
        }
        const { data: elementType } = await request;
        if (token !== this.#blockOptionsToken) return;
        if (!elementType) continue;

        for (const innerProp of elementType.properties ?? []) {
          options.push({
            alias: `${prop.alias}/${elementType.alias}/${innerProp.alias}`,
            gridLabel: prop.name,
            blockLabel: elementType.name,
            label: innerProp.name,
          });
        }
      }
    }

    if (token === this.#blockOptionsToken) this.#blockPropertyOptions.setValue(options);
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
    this.#model.load([]);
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
      this.#model.load([]);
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
    this.#model.load(data.schemas);
  }

  #save(): void {
    const unique = this.#documentUnique.value;
    if (!unique) return;

    const data: JsonLdMappingData = {
      documentUnique: unique,
      enabled:        this.#enabled.value ?? false,
      schemas:        this.#model.toData(),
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
    this.#model.setSchemaType(type);
    this.#save();
  }

  selectEntry(id: string): void {
    this.#model.select(id);
  }

  addEntry(): void {
    this.#model.add();
  }

  removeEntry(id: string): void {
    this.#model.remove(id);
    this.#save();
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
    this.#save();
  }

  upsertMapping(mapping: JsonLdPropertyMapping): void {
    this.#model.upsertMapping(mapping);
    this.#save();
  }

  removeMapping(id: string): void {
    this.#model.removeMapping(id);
    this.#save();
  }

  clearMappings(): void {
    this.#model.setMappings([]);
    this.#save();
  }

  getData(): JsonLdMappingData | undefined {
    const unique = this.#documentUnique.value;
    if (!unique) return undefined;
    return {
      documentUnique: unique,
      enabled:        this.#enabled.value ?? false,
      schemas:        this.#model.toData(),
    };
  }
}

export { JsonLdMappingWorkspaceViewContext as api };
