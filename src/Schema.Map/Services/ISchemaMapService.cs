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
}
