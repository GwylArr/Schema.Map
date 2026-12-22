# Schema.Map

[![Downloads](https://img.shields.io/nuget/dt/Umbraco.Community.Schema.Map?color=cc9900)](https://www.nuget.org/packages/Umbraco.Community.Schema.Map/)
[![NuGet](https://img.shields.io/nuget/vpre/Umbraco.Community.Schema.Map?color=0273B3)](https://www.nuget.org/packages/Umbraco.Community.Schema.Map)
[![GitHub license](https://img.shields.io/github/license/GwylArr/Schema.Map?color=8AB803)](../LICENSE)

# RUNNING FE BUILD: cd src/Schema.Map/Client && npm run build
# RUNNING THE SITE: cd src/Schema.Map.TestSite && dotnet run

Schema.Map is an Umbraco package that lets editors map content properties to [schema.org](https://schema.org) structured data through the backoffice, then automatically renders the result as a `<script type="application/ld+json">` tag on the front end — no code changes required per content type.

**How it works**

1. Open any content node in the Umbraco backoffice. The Schema.Map panel lets you choose a schema type (e.g. `Article`, `Product`, `LocalBusiness`) and then map each JSON-LD term to an existing Umbraco property alias.
2. Add the tag helper to your shared Razor layout once:
   ```html
   <schema-map asp-content="Model" />
   ```
3. The tag helper resolves the live property values and outputs the correct structured-data block. It renders nothing when no mapping has been configured, so it is safe to place in a shared layout.

**Backoffice access**

Schema.Map adds a dedicated **Schema.Map** section to the backoffice. A user group must be granted access to it under **Users → User Groups → Sections** before its members can see or open the section — without that permission, the section won't appear in the navigation.

**Supported schema types**

Article · BlogPosting · WebPage · WebSite · NewsArticle · Product · LocalBusiness · Event · FAQPage · Recipe · Review · VideoObject · Person · Organization

**Screenshots**

<img alt="JSON-LD mapping on a content node" src="https://raw.githubusercontent.com/GwylArr/Schema.Map/main/docs/screenshots/content-node-mapping.png" width="600">
<img alt="JSON-LD preview with validation" src="https://raw.githubusercontent.com/GwylArr/Schema.Map/main/docs/screenshots/json-ld-preview.png" width="600">
<img alt="Schema.Map section defaults" src="https://raw.githubusercontent.com/GwylArr/Schema.Map/main/docs/screenshots/section-defaults.png" width="600">

## Installation

Add the package to an existing Umbraco website (v17+) from nuget:

`dotnet add package Umbraco.Community.Schema.Map`

TODO *provide any other instructions for someone using your package*

## Contributing

Contributions to this package are most welcome! Please read the [Contributing Guidelines](CONTRIBUTING.md).

## Acknowledgments

Lottie Pitcher for the starter kit 
Kevin Jump for the repos and posts on belissima