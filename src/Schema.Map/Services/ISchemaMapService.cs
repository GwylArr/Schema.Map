using Schema.Map.Models;
using Umbraco.Cms.Core.Models.PublishedContent;

namespace Schema.Map.Services;

/// <summary>Resolves JSON-LD for a published content item from its stored mappings.</summary>
public interface ISchemaMapService
{
    /// <summary>Null if no mapping is configured.</summary>
    Task<SchemaBase?> ResolveAsync(IPublishedContent content, CancellationToken ct = default);

    /// <summary>Primary schema plus enabled sitewide schemas as one <c>@graph</c>; null if no primary schema.</summary>
    Task<JsonLdGraphDocument?> ResolveDocumentAsync(IPublishedContent content, CancellationToken ct = default);

    /// <summary>Published pages of the given schema types, as targets for schema references.</summary>
    Task<IReadOnlyList<ReferenceCandidate>> GetReferenceCandidatesAsync(IReadOnlyCollection<string> schemaTypes, CancellationToken ct = default);

    /// <summary>Resolves mappings against the first published item of the type (jsonLdTerm → value); empty if none.</summary>
    SampleValuesResult ResolveSampleValues(string contentTypeAlias, IEnumerable<JsonLdPropertyMapping> mappings);

    /// <summary>Resolves mappings against one published item, so the per-page preview reflects unsaved edits.</summary>
    SampleValuesResult ResolveDocumentSampleValues(IPublishedContent content, IEnumerable<JsonLdPropertyMapping> mappings);
}

/// <summary>Real values read from a sample node, plus which node it was.</summary>
public sealed record SampleValuesResult(string? SourceName, string? SourceKey, Dictionary<string, string> Values, string? PageUrl = null);


/// <summary>A published page whose schema can be referenced from another page's schema.</summary>
public sealed record ReferenceCandidate(string Key, string Name, string SchemaType, string? Url);
