using System.Text.Json;
using Microsoft.AspNetCore.Mvc.Rendering;
using Microsoft.AspNetCore.Razor.TagHelpers;
using Schema.Map.Services;
using Umbraco.Cms.Core.Models.PublishedContent;

namespace Schema.Map.TagHelpers;

/// <summary>
/// Renders a <c>&lt;script type="application/ld+json"&gt;</c> tag containing
/// the resolved schema.org structured data for the given content item.
///
/// <para>Usage in Razor views (after adding the tag helper to _ViewImports.cshtml):</para>
/// <code>
///   &lt;schema-map asp-content="Model" /&gt;
/// </code>
///
/// <para>
/// The tag renders nothing if no mapping has been configured for the content
/// item, so it is safe to add to a shared layout.
/// </para>
/// </summary>
[HtmlTargetElement("schema-map")]
public sealed class JsonLdTagHelper : TagHelper
{
    private readonly ISchemaMapService _schemaMapService;

    /// <summary>The Umbraco published content item to generate JSON-LD for.</summary>
    [HtmlAttributeName("asp-content")]
    public IPublishedContent? Content { get; set; }

    public JsonLdTagHelper(ISchemaMapService schemaMapService)
    {
        _schemaMapService = schemaMapService;
    }

    private static readonly JsonSerializerOptions JsonOptions = new()
    {
        PropertyNamingPolicy        = JsonNamingPolicy.CamelCase,
        WriteIndented               = false,
        DefaultIgnoreCondition      = System.Text.Json.Serialization.JsonIgnoreCondition.WhenWritingNull,
    };

    public override async Task ProcessAsync(TagHelperContext context, TagHelperOutput output)
    {
        // Suppress the outer <schema-map> element entirely — we replace it.
        output.TagName = null;

        if (Content is null) return;

        var schema = await _schemaMapService.ResolveDocumentAsync(Content);
        if (schema is null) return;

        var json = JsonSerializer.Serialize<object>(schema, JsonOptions);

        var script = new TagBuilder("script");
        script.Attributes["type"] = "application/ld+json";
        script.InnerHtml.AppendHtml(json);

        output.Content.SetHtmlContent(script);
    }
}
