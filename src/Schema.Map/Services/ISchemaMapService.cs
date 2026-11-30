using Schema.Map.Models;
using Umbraco.Cms.Core.Models.PublishedContent;

namespace Schema.Map.Services;

/// <summary>
/// Resolves the JSON-LD structured data for a published content item by reading
/// its stored property mappings and populating a schema model with live values.
/// </summary>
public interface ISchemaMapService
{
    /// <summary>
    /// Returns a populated <see cref="SchemaBase"/> for the given content item,
    /// or <c>null</c> if no mapping has been configured for it.
    /// </summary>
    Task<SchemaBase?> ResolveAsync(IPublishedContent content, CancellationToken ct = default);

    /// <summary>
    /// Returns the full JSON-LD document for a content item: its primary schema plus
    /// any sitewide schemas enabled for its content type, as a single <c>@graph</c>.
    /// Returns <c>null</c> if the item has no primary schema.
    /// </summary>
    Task<JsonLdGraphDocument?> ResolveDocumentAsync(IPublishedContent content, CancellationToken ct = default);

    /// <summary>
    /// Resolves the given mappings against the first published content item of
    /// the given content type. Returns jsonLdTerm → value, or an empty
    /// dictionary if no published item of that type exists.
    /// </summary>
    SampleValuesResult ResolveSampleValues(string contentTypeAlias, IEnumerable<JsonLdPropertyMapping> mappings);

    /// <summary>
    /// Resolves the given mappings against one specific published content item.
    /// Used by the per-page preview so unsaved edits are reflected.
    /// </summary>
    SampleValuesResult ResolveDocumentSampleValues(IPublishedContent content, IEnumerable<JsonLdPropertyMapping> mappings);
}

/// <summary>Real values read from a sample node, plus which node it was.</summary>
public sealed record SampleValuesResult(string? SourceName, string? SourceKey, Dictionary<string, string> Values);
