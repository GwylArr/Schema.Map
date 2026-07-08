# JSON-LD Mapping Workspace View

Adds a **JSON-LD** tab to every Umbraco content item, allowing editors to:

1. Pick a `schema.org` `@type` for the content node (e.g. `WebPage`, `Article`, `Product`).
2. Map individual Umbraco properties to JSON-LD terms (e.g. `pageTitle → schema:name`).

## Files

| File | Purpose |
|---|---|
| `types.ts` | Shared types (`JsonLdPropertyMapping`, `JsonLdMappingData`), schema type list, common term list |
| `json-ld-mapping.context.ts` | `JsonLdMappingWorkspaceViewContext` — consumes the document workspace, reads property types, persists to localStorage |
| `json-ld-mapping-workspace-view.element.ts` | Top-level `<json-ld-mapping-workspace-view>` workspace view element |
| `components/json-ld-type-picker.element.ts` | `<json-ld-type-picker>` — schema.org type selector |
| `components/json-ld-mapping-row.element.ts` | `<json-ld-mapping-row>` — a single editable mapping row |
| `manifest.ts` | Registers the `workspaceContext` and `workspaceView` extensions |

## How mappings are stored

Mappings are saved to `localStorage` under the key  
`schema-map:mappings:<documentUnique>`.

This keeps the feature self-contained (no extra API endpoints needed).  
When you are ready to render JSON-LD on the front end, call  
`context.getData()` to retrieve the full `JsonLdMappingData` object and
serialize it into a `<script type="application/ld+json">` tag.

## Extending

- Add more schema.org types to `SCHEMA_TYPES` in `types.ts`.
- Add more suggested terms to `SCHEMA_TERMS` in `types.ts`.
- To persist server-side, replace the `localStorage` calls in  
  `json-ld-mapping.context.ts` with repository calls to a new API controller.
