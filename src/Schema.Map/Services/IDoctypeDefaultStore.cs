using Schema.Map.Models;

namespace Schema.Map.Services;

/// <summary>
/// Persists and retrieves <see cref="JsonLdDoctypeDefaultData"/> on a per-content-type basis.
/// </summary>
public interface IDoctypeDefaultStore
{
    /// <summary>
    /// Returns the stored default mapping for the given content type alias,
    /// or <c>null</c> if none exists.
    /// </summary>
    Task<JsonLdDoctypeDefaultData?> GetAsync(string contentTypeAlias, CancellationToken ct = default);

    /// <summary>
    /// Saves (creates or replaces) the default mapping for the given content type.
    /// </summary>
    Task SaveAsync(JsonLdDoctypeDefaultData data, CancellationToken ct = default);

    /// <summary>
    /// Deletes the stored default mapping for the given content type, if any.
    /// </summary>
    Task DeleteAsync(string contentTypeAlias, CancellationToken ct = default);

    /// <summary>
    /// Returns all stored doctype defaults.
    /// </summary>
    Task<IEnumerable<JsonLdDoctypeDefaultData>> GetAllAsync(CancellationToken ct = default);
}
