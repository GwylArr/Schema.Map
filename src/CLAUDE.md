# Schema.Map

Umbraco package that maps content properties to schema.org structured data via a backoffice UI and renders the result as a `<script type="application/ld+json">` tag.

## Project layout

```
src/
  Schema.Map/               # NuGet package — C# + Lit/TypeScript client
    Client/                 # Vite + TypeScript backoffice extension
    Controllers/            # Umbraco backoffice API
    Services/               # MappingStore (file-based), SchemaMapService
    Models/                 # JsonLdMappingData, SchemaModels
    TagHelpers/             # <schema-map asp-content="Model" />
  Schema.Map.TestSite/      # Local Umbraco v17 test site
docs/
  README_nuget.md           # Readme shipped inside the NuGet package
.github/
  README.md                 # GitHub / Umbraco Marketplace readme
```

## Common commands

**Build the backoffice client** (run from repo root or `src/Schema.Map/Client/`):
```bash
cd src/Schema.Map/Client && npm run build
```

**Run the test site** (run from repo root or `src/Schema.Map.TestSite/`):
```bash
cd src/Schema.Map.TestSite && dotnet run
```

After changing C# rebuild is handled automatically by `dotnet run`. After changing TypeScript, run the client build first — the compiled output lands in `src/Schema.Map/wwwroot/` which the test site serves directly.

## Key files

| File | Purpose |
|------|---------|
| `Schema.Map/Client/src/json-ld-mapping/json-ld-mapping.context.ts` | State + persistence (load/save via `umbHttpClient`) |
| `Schema.Map/Client/src/json-ld-mapping/json-ld-mapping-workspace-view.element.ts` | Backoffice workspace UI |
| `Schema.Map/Client/src/json-ld-mapping/types.ts` | Schema type/property definitions (`SCHEMA_TYPE_PROPERTIES`, `SCHEMA_SUB_TYPES`) |
| `Schema.Map/Models/SchemaModels.cs` | Strongly-typed schema.org output models |
| `Schema.Map/Services/SchemaMapService.cs` | Resolves saved mappings → typed schema object |
| `Schema.Map/TagHelpers/JsonLdTagHelper.cs` | `<schema-map>` Razor tag helper |
| `Schema.Map.TestSite/Views/_Master.cshtml` | Layout containing `<schema-map asp-content="Model" />` |
