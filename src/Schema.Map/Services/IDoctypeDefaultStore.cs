using Schema.Map.Models;

namespace Schema.Map.Services;

public interface IDoctypeDefaultStore
{
    /// <summary>Null if no default exists.</summary>
    Task<JsonLdDoctypeDefaultData?> GetAsync(string contentTypeAlias, CancellationToken ct = default);

    Task SaveAsync(JsonLdDoctypeDefaultData data, CancellationToken ct = default);

    Task DeleteAsync(string contentTypeAlias, CancellationToken ct = default);

    Task<IEnumerable<JsonLdDoctypeDefaultData>> GetAllAsync(CancellationToken ct = default);
}
