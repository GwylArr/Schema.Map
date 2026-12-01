using Schema.Map.Models;

namespace Schema.Map.Services;

public interface IMappingStore
{
    /// <summary>Null if no mapping exists.</summary>
    Task<JsonLdMappingData?> GetAsync(string documentUnique, CancellationToken ct = default);

    Task SaveAsync(JsonLdMappingData data, CancellationToken ct = default);

    Task DeleteAsync(string documentUnique, CancellationToken ct = default);
}
