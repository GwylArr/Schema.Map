using System.Text.Json;
using Microsoft.Extensions.Hosting;
using Schema.Map.Models;

namespace Schema.Map.Services;

/// <summary>File-based store at <c>{contentRoot}/App_Data/SchemaMap/defaults/{contentTypeAlias}.json</c>.</summary>
public sealed class DoctypeDefaultStore : IDoctypeDefaultStore
{
    private readonly string _storageRoot;

    private static readonly JsonSerializerOptions JsonOptions = new()
    {
        PropertyNamingPolicy        = JsonNamingPolicy.CamelCase,
        PropertyNameCaseInsensitive = true,
        WriteIndented               = true,
    };

    public DoctypeDefaultStore(IHostEnvironment env)
    {
        _storageRoot = Path.Combine(env.ContentRootPath, "App_Data", "SchemaMap", "defaults");
        Directory.CreateDirectory(_storageRoot);
    }

    public async Task<JsonLdDoctypeDefaultData?> GetAsync(string contentTypeAlias, CancellationToken ct = default)
    {
        var path = FilePath(contentTypeAlias);
        if (!File.Exists(path)) return null;

        await using var stream = File.OpenRead(path);
        return await JsonSerializer.DeserializeAsync<JsonLdDoctypeDefaultData>(stream, JsonOptions, ct);
    }

    public async Task SaveAsync(JsonLdDoctypeDefaultData data, CancellationToken ct = default)
    {
        var path = FilePath(data.ContentTypeAlias);
        await using var stream = File.Create(path);
        await JsonSerializer.SerializeAsync(stream, data, JsonOptions, ct);
    }

    public Task DeleteAsync(string contentTypeAlias, CancellationToken ct = default)
    {
        var path = FilePath(contentTypeAlias);
        if (File.Exists(path)) File.Delete(path);
        return Task.CompletedTask;
    }

    public async Task<IEnumerable<JsonLdDoctypeDefaultData>> GetAllAsync(CancellationToken ct = default)
    {
        if (!Directory.Exists(_storageRoot)) return [];

        var results = new List<JsonLdDoctypeDefaultData>();
        foreach (var filePath in Directory.EnumerateFiles(_storageRoot, "*.json"))
        {
            try
            {
                await using var stream = File.OpenRead(filePath);
                var data = await JsonSerializer.DeserializeAsync<JsonLdDoctypeDefaultData>(stream, JsonOptions, ct);
                if (data is not null)
                    results.Add(data);
            }
            catch
            {
                // Ignore corrupt or malformed files.
            }
        }

        return results;
    }

    private string FilePath(string contentTypeAlias)
    {
        var safe = string.Concat(contentTypeAlias.Select(c =>
            Path.GetInvalidFileNameChars().Contains(c) ? '_' : c));
        return Path.Combine(_storageRoot, $"{safe}.json");
    }
}
