# Schema.Map

[![Downloads](https://img.shields.io/nuget/dt/Umbraco.Community.Schema.Map?color=cc9900)](https://www.nuget.org/packages/Umbraco.Community.Schema.Map/)
[![NuGet](https://img.shields.io/nuget/vpre/Umbraco.Community.Schema.Map?color=0273B3)](https://www.nuget.org/packages/Umbraco.Community.Schema.Map)
[![GitHub license](https://img.shields.io/github/license/GwylRichards-CTI/Schema.Map?color=8AB803)](https://github.com/GwylRichards-CTI/Schema.Map/blob/main/LICENSE)

Schema.Map is an Umbraco package (v17+) that lets editors map content properties to [schema.org](https://schema.org) structured data through the backoffice, then automatically renders the result as a `<script type="application/ld+json">` tag on the front end — no code changes required per content type.

## Installation

```
dotnet add package Umbraco.Community.Schema.Map
```

## Usage

Add the tag helper registration to `_ViewImports.cshtml`:

```cshtml
@addTagHelper *, Schema.Map
```

Then drop the tag helper into your shared layout — typically `_Master.cshtml` or `_Layout.cshtml`:

```cshtml
<schema-map asp-content="Model" />
```

That's it. The tag renders a `<script type="application/ld+json">` block populated with the live property values for each content node that has a mapping configured. It renders nothing when no mapping exists, so it is safe to place in a shared layout.

Mappings are configured per content node in the Umbraco backoffice: choose a schema type, then map each JSON-LD term to an existing property alias.

## Supported schema types

Article · BlogPosting · WebPage · WebSite · NewsArticle · Product · LocalBusiness · Event · FAQPage · Recipe · Review · VideoObject · Person · Organization

## Source & contributing

[github.com/GwylRichards-CTI/Schema.Map](https://github.com/GwylRichards-CTI/Schema.Map)

## Authors

Gwyl Richards & Kat Dixon