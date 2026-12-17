using System.Text.Json;
using Microsoft.Extensions.Hosting;
using Schema.Map.Models;

namespace Schema.Map.Services;

/// <summary>File-based store at <c>{contentRoot}/App_Data/SchemaMap/{documentUnique}.json</c>.</summary>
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

    private string FilePath(string documentUnique)
    {
        // Keys are GUIDs, but sanitise in case of custom strings.
        var safe = string.Concat(documentUnique.Select(c =>
            Path.GetInvalidFileNameChars().Contains(c) ? '_' : c));
        return Path.Combine(_storageRoot, $"{safe}.json");
    }
}
