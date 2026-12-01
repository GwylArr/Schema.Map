import { UmbArrayState, UmbStringState } from "@umbraco-cms/backoffice/observable-api";
import type { UmbPropertyTypeModel } from "@umbraco-cms/backoffice/content-type";

export interface ContentTypeItem {
  id: string;
  name: string;
  alias: string;
  description?: string;
  hasDefault?: boolean;
  properties?: UmbPropertyTypeModel[];
  /** The icon configured on this content type in Settings, e.g. "icon-calendar color-blue". */
  icon?: string;
}

export type JsonLdDashboardLoadingState = "idle" | "loading" | "error";

/** Shared state between the section sidebar and the dashboard view; siblings under `umb-section-default`, so a module-level singleton beats threading an Umbraco context. */
class JsonLdDashboardSelectionStore {
  #contentTypes = new UmbArrayState<ContentTypeItem>([], (ct) => ct.id);
  readonly contentTypes = this.#contentTypes.asObservable();

  #loading = new UmbStringState<JsonLdDashboardLoadingState>("loading");
  readonly loadingState = this.#loading.asObservable() as import("rxjs").Observable<JsonLdDashboardLoadingState>;

  #error = new UmbStringState<string | undefined>(undefined);
  readonly error = this.#error.asObservable();

  #selectedAlias = new UmbStringState<string | undefined>(undefined);
  readonly selectedAlias = this.#selectedAlias.asObservable();

  setContentTypes(items: ContentTypeItem[]): void {
    this.#contentTypes.setValue(items);
    this.#loading.setValue("idle");
    this.#error.setValue(undefined);

    // Keep the selection valid; default to the first item once data arrives.
    const current = this.#selectedAlias.value;
    const stillExists = current && items.some((ct) => ct.alias === current);
    if (!stillExists) {
      this.#selectedAlias.setValue(items[0]?.alias);
    }
  }

  setLoading(): void {
    this.#loading.setValue("loading");
    this.#error.setValue(undefined);
  }

  setError(message: string): void {
    this.#loading.setValue("error");
    this.#error.setValue(message);
  }

  select(alias: string): void {
    this.#selectedAlias.setValue(alias);
  }

  getContentType(alias: string | undefined): ContentTypeItem | undefined {
    if (!alias) return undefined;
    return this.#contentTypes.value.find((ct) => ct.alias === alias);
  }
}

export const jsonLdDashboardSelection = new JsonLdDashboardSelectionStore();
