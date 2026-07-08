using Schema.Map.Models;

namespace Schema.Map.Services;

/// <summary>
/// Persists and retrieves <see cref="JsonLdMappingData"/> on a per-content-item basis.
/// </summary>
public interface IMappingStore
{
    /// <summary>
    /// Returns the stored mapping for the given document unique (GUID string),
    /// or <c>null</c> if none exists.
    /// </summary>
    Task<JsonLdMappingData?> GetAsync(string documentUnique, CancellationToken ct = default);

    /// <summary>
    /// Saves (creates or replaces) the mapping for the given document.
    /// </summary>
    Task SaveAsync(JsonLdMappingData data, CancellationToken ct = default);

    /// <summary>
    /// Deletes the stored mapping for the given document, if any.
    /// </summary>
    Task DeleteAsync(string documentUnique, CancellationToken ct = default);
}
