using Asp.Versioning;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Schema.Map.Authorization;
using Schema.Map.Models;
using Schema.Map.Services;
using Umbraco.Cms.Core.PublishedCache;
using Umbraco.Cms.Core.Security;

namespace Schema.Map.Controllers;

[ApiVersion("1.0")]
[ApiExplorerSettings(GroupName = "Schema.Map")]
public class SchemaMapApiController : SchemaMapApiControllerBase
{
    private readonly IBackOfficeSecurityAccessor _backOfficeSecurityAccessor;
    private readonly IMappingStore               _mappingStore;
    private readonly IDoctypeDefaultStore        _doctypeDefaultStore;
    private readonly ISchemaMapService           _schemaMapService;
    private readonly IPublishedContentCache      _contentCache;

    public SchemaMapApiController(
        IBackOfficeSecurityAccessor backOfficeSecurityAccessor,
        IMappingStore               mappingStore,
        IDoctypeDefaultStore        doctypeDefaultStore,
        ISchemaMapService           schemaMapService,
        IPublishedContentCache      contentCache)
    {
        _backOfficeSecurityAccessor = backOfficeSecurityAccessor;
        _mappingStore               = mappingStore;
        _doctypeDefaultStore        = doctypeDefaultStore;
        _schemaMapService           = schemaMapService;
        _contentCache               = contentCache;
    }

    /// <summary>Returns the stored mapping, or 204 if none has been saved.</summary>
    [HttpGet(Constants.Routes.MappingsGet)]
    [ProducesResponseType<JsonLdMappingData>(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    public async Task<IActionResult> GetMapping(string documentUnique, CancellationToken ct)
    {
        var data = await _mappingStore.GetAsync(documentUnique, ct);
        return data is null ? NoContent() : Ok(data);
    }

    [HttpPost(Constants.Routes.MappingsSave)]
    [ProducesResponseType(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> SaveMapping([FromBody] JsonLdMappingData data, CancellationToken ct)
    {
        if (string.IsNullOrWhiteSpace(data.DocumentUnique))
            return BadRequest("DocumentUnique is required.");

        await _mappingStore.SaveAsync(data, ct);
        return Ok();
    }

    /// <summary>Deletes the item's own mapping so it falls back to the content type default.</summary>
    [HttpDelete(Constants.Routes.MappingsDelete)]
    [ProducesResponseType(StatusCodes.Status200OK)]
    public async Task<IActionResult> DeleteMapping(string documentUnique, CancellationToken ct)
    {
        await _mappingStore.DeleteAsync(documentUnique, ct);
        return Ok();
    }

    /// <summary>Resolves posted (not stored) mappings against this page so unsaved edits show; empty values if unpublished.</summary>
    [HttpPost(Constants.Routes.MappingsSampleValues)]
    [ProducesResponseType<SampleValuesResult>(StatusCodes.Status200OK)]
    public IActionResult GetDocumentSampleValues(string documentUnique, [FromBody] List<JsonLdPropertyMapping> mappings)
    {
        if (!Guid.TryParse(documentUnique, out var guid)) return NotFound();

        var content = _contentCache.GetById(guid);
        return Ok(content is null
            ? new SampleValuesResult(null, null, new())
            : _schemaMapService.ResolveDocumentSampleValues(content, mappings ?? []));
    }

    /// <summary>Returns the resolved JSON-LD object; 404 if the item doesn't exist, 204 if no mapping is configured.</summary>
    [HttpGet(Constants.Routes.Render)]
    [ProducesResponseType<object>(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Render(string documentUnique, CancellationToken ct)
    {
        if (!Guid.TryParse(documentUnique, out var guid))
            return NotFound();

        var content = _contentCache.GetById(guid);
        if (content is null) return NotFound();

        var schema = await _schemaMapService.ResolveDocumentAsync(content, ct);
        return schema is null ? NoContent() : Ok(schema);
    }

    [HttpGet(Constants.Routes.DoctypeDefaultsList)]
    [ProducesResponseType<IEnumerable<JsonLdDoctypeDefaultData>>(StatusCodes.Status200OK)]
    public async Task<IActionResult> GetDoctypeDefaults(CancellationToken ct)
    {
        var defaults = await _doctypeDefaultStore.GetAllAsync(ct);
        return Ok(defaults);
    }

    /// <summary>Published pages of the comma-separated schema <paramref name="types"/>, for linking one schema to another.</summary>
    [HttpGet(Constants.Routes.References)]
    [ProducesResponseType<IReadOnlyList<ReferenceCandidate>>(StatusCodes.Status200OK)]
    public async Task<IActionResult> GetReferenceCandidates([FromQuery] string types, CancellationToken ct)
    {
        var wanted = (types ?? string.Empty).Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);
        return Ok(await _schemaMapService.GetReferenceCandidatesAsync(wanted, ct));
    }

    /// <summary>Returns the stored default for a content type, or 204 if none.</summary>
    [HttpGet(Constants.Routes.DoctypeDefaultsGet)]
    [ProducesResponseType<JsonLdDoctypeDefaultData>(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    public async Task<IActionResult> GetDoctypeDefault(string contentTypeAlias, CancellationToken ct)
    {
        var data = await _doctypeDefaultStore.GetAsync(contentTypeAlias, ct);
        return data is null ? NoContent() : Ok(data);
    }

    /// <summary>Resolves posted (not stored) mappings against the first published item of the type so unsaved edits show.</summary>
    [HttpPost(Constants.Routes.DoctypeSampleValues)]
    [ProducesResponseType<SampleValuesResult>(StatusCodes.Status200OK)]
    public IActionResult GetSampleValues(string contentTypeAlias, [FromBody] List<JsonLdPropertyMapping> mappings)
        => Ok(_schemaMapService.ResolveSampleValues(contentTypeAlias, mappings ?? []));

    [HttpPost(Constants.Routes.DoctypeDefaultsSave)]
    [Authorize(Policy = SchemaMapPermissions.Policies.EditDefaults)]
    [ProducesResponseType(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> SaveDoctypeDefault([FromBody] JsonLdDoctypeDefaultData data, CancellationToken ct)
    {
        if (string.IsNullOrWhiteSpace(data.ContentTypeAlias))
            return BadRequest("ContentTypeAlias is required.");

        await _doctypeDefaultStore.SaveAsync(data, ct);
        return Ok();
    }

    [HttpDelete(Constants.Routes.DoctypeDefaultsDelete)]
    [Authorize(Policy = SchemaMapPermissions.Policies.EditDefaults)]
    [ProducesResponseType(StatusCodes.Status200OK)]
    public async Task<IActionResult> DeleteDoctypeDefault(string contentTypeAlias, CancellationToken ct)
    {
        await _doctypeDefaultStore.DeleteAsync(contentTypeAlias, ct);
        return Ok();
    }
}
