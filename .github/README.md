# Schema.Map

[![Downloads](https://img.shields.io/nuget/dt/Umbraco.Community.Schema.Map?color=cc9900)](https://www.nuget.org/packages/Umbraco.Community.Schema.Map/)
[![NuGet](https://img.shields.io/nuget/vpre/Umbraco.Community.Schema.Map?color=0273B3)](https://www.nuget.org/packages/Umbraco.Community.Schema.Map)
[![GitHub license](https://img.shields.io/github/license/GwylRichards-CTI/Schema.Map?color=8AB803)](../LICENSE)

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

**Supported schema types**

Article · BlogPosting · WebPage · WebSite · NewsArticle · Product · LocalBusiness · Event · FAQPage · Recipe · Review · VideoObject · Person · Organization

<!--
Including screenshots is a really good idea! 

If you put images into /docs/screenshots, then you would reference them in this readme as, for example:

<img alt="..." src="https://github.com/GwylRichards-CTI/Schema.Map/blob/develop/docs/screenshots/screenshot.png">

And don't forget to add the screenshot files to umbraco-marketplace.json too!
-->

## Installation

Add the package to an existing Umbraco website (v17+) from nuget:

`dotnet add package Umbraco.Community.Schema.Map`

TODO *provide any other instructions for someone using your package*

## Contributing

Contributions to this package are most welcome! Please read the [Contributing Guidelines](CONTRIBUTING.md).

## Acknowledgments

I'll finish this properly at some point but undoubtedly the below as I wouldn't be able to make a package without them:
Lottie Pitcher
Kevin Jump