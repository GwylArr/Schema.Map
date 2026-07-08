using System.Text.Json;
using Microsoft.Extensions.Hosting;
using Schema.Map.Models;

namespace Schema.Map.Services;

/// <summary>
/// File-based implementation of <see cref="IMappingStore"/>.
///
/// Mappings are stored as JSON files under
/// <c>{contentRoot}/App_Data/SchemaMap/{documentUnique}.json</c>.
///
/// This keeps the data alongside the Umbraco site, survives deployments, and
/// requires no database migrations.  Each file is a single
/// <see cref="JsonLdMappingData"/> object.
/// </summary>
public sealed class MappingStore : IMappingStore
{
    private readonly string _storageRoot;

    private static readonly JsonSerializerOptions JsonOptions = new()
    {
        PropertyNamingPolicy        = JsonNamingPolicy.CamelCase,
        PropertyNameCaseInsensitive = true,
        WriteIndented               = true,
    };

    public MappingStore(IHostEnvironment env)
    {
        _storageRoot = Path.Combine(env.ContentRootPath, "App_Data", "SchemaMap");
        Directory.CreateDirectory(_storageRoot);
    }

    public async Task<JsonLdMappingData?> GetAsync(string documentUnique, CancellationToken ct = default)
    {
        var path = FilePath(documentUnique);
        if (!File.Exists(path)) return null;

        await using var stream = File.OpenRead(path);
        return await JsonSerializer.DeserializeAsync<JsonLdMappingData>(stream, JsonOptions, ct);
    }

    public async Task SaveAsync(JsonLdMappingData data, CancellationToken ct = default)
    {
        var path = FilePath(data.DocumentUnique);
        await using var stream = File.Create(path);
        await JsonSerializer.SerializeAsync(stream, data, JsonOptions, ct);
    }

    public Task DeleteAsync(string documentUnique, CancellationToken ct = default)
    {
        var path = FilePath(documentUnique);
        if (File.Exists(path)) File.Delete(path);
        return Task.CompletedTask;
    }

    // ── Helpers ──────────────────────────────────────────────────────────────

    private string FilePath(string documentUnique)
    {
        // Sanitise the unique so it is safe as a filename (it is a GUID so this
        // is largely belt-and-braces, but guard against custom strings too).
        var safe = string.Concat(documentUnique.Select(c =>
            Path.GetInvalidFileNameChars().Contains(c) ? '_' : c));
        return Path.Combine(_storageRoot, $"{safe}.json");
    }
}
