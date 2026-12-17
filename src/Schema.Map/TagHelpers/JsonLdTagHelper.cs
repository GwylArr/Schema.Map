using System.Text.Json;
using Microsoft.AspNetCore.Mvc.Rendering;
using Microsoft.AspNetCore.Razor.TagHelpers;
using Schema.Map.Services;
using Umbraco.Cms.Core.Models.PublishedContent;

namespace Schema.Map.TagHelpers;

/// <summary>Renders a <c>&lt;script type="application/ld+json"&gt;</c> for the content item; renders nothing without a mapping, so it is safe in a shared layout.</summary>
[HtmlTargetElement("schema-map")]
public sealed class JsonLdTagHelper : TagHelper
{
    private readonly ISchemaMapService _schemaMapService;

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
