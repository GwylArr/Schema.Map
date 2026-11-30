using Asp.Versioning;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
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

    // ── Mapping persistence ───────────────────────────────────────────────────

    /// <summary>
    /// Returns the stored JSON-LD mapping for a content item.
    /// Returns 204 if no mapping has been saved yet.
    /// </summary>
    [HttpGet(Constants.Routes.MappingsGet)]
    [ProducesResponseType<JsonLdMappingData>(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    public async Task<IActionResult> GetMapping(string documentUnique, CancellationToken ct)
    {
        var data = await _mappingStore.GetAsync(documentUnique, ct);
        return data is null ? NoContent() : Ok(data);
    }

    /// <summary>
    /// Creates or replaces the JSON-LD mapping for a content item.
    /// </summary>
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

    /// <summary>
    /// Deletes a content item's own mapping so it falls back to its content type default.
    /// </summary>
    [HttpDelete(Constants.Routes.MappingsDelete)]
    [ProducesResponseType(StatusCodes.Status200OK)]
    public async Task<IActionResult> DeleteMapping(string documentUnique, CancellationToken ct)
    {
        await _mappingStore.DeleteAsync(documentUnique, ct);
        return Ok();
    }

    /// <summary>
    /// Resolves the posted mappings against this specific page so the preview can show
    /// real content. Mappings are posted (not read from the store) so unsaved edits are
    /// reflected. Returns empty values if the page isn't published.
    /// </summary>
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

    /// <summary>
    /// Returns the resolved JSON-LD structured data object for a published content item.
    /// Useful for previewing the output without rendering a full page.
    /// Returns 404 if the content item does not exist, 204 if no mapping is configured.
    /// </summary>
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

    // ── Doctype default persistence ───────────────────────────────────────────

    /// <summary>
    /// Returns all stored content-type default mappings.
    /// </summary>
    [HttpGet(Constants.Routes.DoctypeDefaultsList)]
    [ProducesResponseType<IEnumerable<JsonLdDoctypeDefaultData>>(StatusCodes.Status200OK)]
    public async Task<IActionResult> GetDoctypeDefaults(CancellationToken ct)
    {
        var defaults = await _doctypeDefaultStore.GetAllAsync(ct);
        return Ok(defaults);
    }

    /// <summary>
    /// Returns the stored default mapping for a content type.
    /// Returns 204 if no default has been saved yet.
    /// </summary>
    [HttpGet(Constants.Routes.DoctypeDefaultsGet)]
    [ProducesResponseType<JsonLdDoctypeDefaultData>(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    public async Task<IActionResult> GetDoctypeDefault(string contentTypeAlias, CancellationToken ct)
    {
        var data = await _doctypeDefaultStore.GetAsync(contentTypeAlias, ct);
        return data is null ? NoContent() : Ok(data);
    }

    /// <summary>
    /// Resolves the posted mappings against the first published item of the content
    /// type, so the example output can show real content. Mappings are posted (not
    /// read from the store) so unsaved edits are reflected.
    /// </summary>
    [HttpPost(Constants.Routes.DoctypeSampleValues)]
    [ProducesResponseType<SampleValuesResult>(StatusCodes.Status200OK)]
    public IActionResult GetSampleValues(string contentTypeAlias, [FromBody] List<JsonLdPropertyMapping> mappings)
        => Ok(_schemaMapService.ResolveSampleValues(contentTypeAlias, mappings ?? []));

    /// <summary>
    /// Creates or replaces the default mapping for a content type.
    /// </summary>
    [HttpPost(Constants.Routes.DoctypeDefaultsSave)]
    [ProducesResponseType(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> SaveDoctypeDefault([FromBody] JsonLdDoctypeDefaultData data, CancellationToken ct)
    {
        if (string.IsNullOrWhiteSpace(data.ContentTypeAlias))
            return BadRequest("ContentTypeAlias is required.");

        await _doctypeDefaultStore.SaveAsync(data, ct);
        return Ok();
    }

    /// <summary>
    /// Deletes the stored default mapping for a content type.
    /// </summary>
    [HttpDelete(Constants.Routes.DoctypeDefaultsDelete)]
    [ProducesResponseType(StatusCodes.Status200OK)]
    public async Task<IActionResult> DeleteDoctypeDefault(string contentTypeAlias, CancellationToken ct)
    {
        await _doctypeDefaultStore.DeleteAsync(contentTypeAlias, ct);
        return Ok();
    }
}
