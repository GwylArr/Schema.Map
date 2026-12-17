using System.Globalization;
using System.Net;
using System.Text.Json;
using System.Text.Json.Nodes;
using System.Text.RegularExpressions;
using Schema.Map.Models;
using Umbraco.Cms.Core.Models.Blocks;
using Umbraco.Cms.Core.Models.PublishedContent;
using Umbraco.Cms.Core.PropertyEditors;
using Umbraco.Cms.Core.PropertyEditors.ValueConverters;
using Umbraco.Cms.Core.Routing;
using Umbraco.Cms.Core.Services;
using Umbraco.Cms.Core.PublishedCache;
using Umbraco.Cms.Core.Services.Navigation;
using Umbraco.Extensions;

namespace Schema.Map.Services;

/// <summary>Populates typed schema models from stored mappings; dot-path terms (e.g. <c>author.name</c>) are grouped by root key into nested sub-types.</summary>
public sealed class SchemaMapService : ISchemaMapService
{
    private readonly IMappingStore _store;
    private readonly IDoctypeDefaultStore _doctypeDefaultStore;
    private readonly IPublishedContentCache _contentCache;
    private readonly IDocumentNavigationQueryService _navigation;
    private readonly IPublishedContentStatusFilteringService _statusFilter;
    private readonly ILanguageService _languageService;

    public SchemaMapService(
        IMappingStore store,
        IDoctypeDefaultStore doctypeDefaultStore,
        IPublishedContentCache contentCache,
        IDocumentNavigationQueryService navigation,
        IPublishedContentStatusFilteringService statusFilter,
        ILanguageService languageService)
    {
        _languageService = languageService;
        _contentCache = contentCache;
        _navigation = navigation;
        _statusFilter = statusFilter;
        _store = store;
        _doctypeDefaultStore = doctypeDefaultStore;
    }

    private static readonly JsonSerializerOptions NodeOptions = new()
    {
        PropertyNamingPolicy   = JsonNamingPolicy.CamelCase,
        DefaultIgnoreCondition = System.Text.Json.Serialization.JsonIgnoreCondition.WhenWritingNull,
    };

    /// <summary>Mapping source for "link to another schema": <c>@ref:{contentKey}:{schemaType}</c>; without a type, the first schema on that page.</summary>
    private const string RefPrefix = "@ref:";

    private sealed record ResolvedEntry(JsonLdSchemaEntry Entry, SchemaBase Schema);

    public async Task<SchemaBase?> ResolveAsync(IPublishedContent content, CancellationToken ct = default)
        => (await ResolveEntriesAsync(content, ct)).FirstOrDefault()?.Schema;

    /// <summary>The page's own schemas, or the doctype defaults when it has none saved; empty when switched off.</summary>
    private async Task<List<ResolvedEntry>> ResolveEntriesAsync(IPublishedContent content, CancellationToken ct)
    {
        var data = await _store.GetAsync(content.Key.ToString(), ct);
        var defaults = await _doctypeDefaultStore.GetAsync(content.ContentType.Alias, ct);
        var usableDefaults = defaults is { Enabled: true } ? defaults : null;

        List<JsonLdSchemaEntry> entries;
        if (data is null)
        {
            if (usableDefaults is null) return [];
            entries = usableDefaults.Schemas;
        }
        else if (!data.Enabled)
        {
            return [];
        }
        else
        {
            entries = usableDefaults is null ? data.Schemas : InheritDefaults(data.Schemas, usableDefaults.Schemas);
        }

        var pageUrl = PageUrl(content);
        var usedIds = new HashSet<string>();
        var result = new List<ResolvedEntry>();
        foreach (var entry in entries)
        {
            if (string.IsNullOrWhiteSpace(entry.SchemaType)) continue;

            // jsonLdTerm → value lookup; references to other schemas are linked afterwards.
            var values = ResolveValues(content, entry.Mappings.Where(m => !IsReference(m)));
            var schema = BuildSchema(entry.SchemaType, values);
            if (schema is null) continue;

            if (pageUrl is not null)
            {
                var baseId = $"{pageUrl}#{entry.SchemaType.ToLowerInvariant()}";
                var id = baseId;
                for (var n = 2; !usedIds.Add(id); n++) id = $"{baseId}-{n}";
                schema.Id = id;
            }
            result.Add(new ResolvedEntry(entry, schema));
        }
        return result;
    }

    /// <summary>The page decides which schemas exist. Where one has the same type as a default, it overrides individual terms and inherits the rest.</summary>
    internal static List<JsonLdSchemaEntry> InheritDefaults(List<JsonLdSchemaEntry> page, List<JsonLdSchemaEntry> defaults)
    {
        var unused = defaults.ToList();
        return page.Select(e =>
        {
            var d = unused.FirstOrDefault(x => string.Equals(x.SchemaType, e.SchemaType, StringComparison.OrdinalIgnoreCase));
            if (d is null) return e;
            unused.Remove(d);

            var overridden = e.Mappings
                .Where(m => !string.IsNullOrWhiteSpace(m.PropertyAlias))
                .Select(m => m.JsonLdTerm)
                .ToHashSet(StringComparer.OrdinalIgnoreCase);
            return new JsonLdSchemaEntry
            {
                Id = e.Id,
                SchemaType = e.SchemaType,
                Mappings = [.. d.Mappings.Where(m => !overridden.Contains(m.JsonLdTerm)), .. e.Mappings],
            };
        }).ToList();
    }

    internal static SchemaBase? BuildSchema(string schemaType, Dictionary<string, string> values) => schemaType switch
    {
        "Article"           => BuildArticle(values),
        "BlogPosting"       => BuildBlogPosting(values),
        "WebPage"           => BuildWebPage(values),
        "WebSite"           => BuildWebSite(values),
        "NewsArticle"       => BuildNewsArticle(values),
        "Product"           => BuildProduct(values),
        "LocalBusiness"     => BuildLocalBusiness(values),
        "Event"             => BuildEvent(values),
        "FAQPage"           => BuildFaqPage(values),
        "Recipe"            => BuildRecipe(values),
        "Review"            => BuildReview(values),
        "VideoObject"       => BuildVideoObject(values),
        "Person"            => BuildPerson(values),
        "Organization"      => BuildOrganization(values),
        "ContactPage"       => BuildContactPage(values),
        "SearchResultsPage" => BuildSearchResultsPage(values),
        "HowTo"             => BuildHowTo(values),
        _                   => null,
    };

    internal static bool IsReference(JsonLdPropertyMapping m)
        => m.PropertyAlias?.StartsWith(RefPrefix, StringComparison.Ordinal) == true;

    internal static bool TryParseRef(string alias, out Guid key, out string? schemaType)
    {
        schemaType = null;
        var rest = alias[RefPrefix.Length..];
        var colon = rest.IndexOf(':');
        if (colon >= 0)
        {
            schemaType = rest[(colon + 1)..];
            rest = rest[..colon];
        }
        return Guid.TryParse(rest, out key);
    }

    private static bool IsType(ResolvedEntry e, string? schemaType)
        => schemaType is null || string.Equals(e.Entry.SchemaType, schemaType, StringComparison.OrdinalIgnoreCase);

    public async Task<JsonLdGraphDocument?> ResolveDocumentAsync(IPublishedContent content, CancellationToken ct = default)
    {
        var entries = await ResolveEntriesAsync(content, ct);
        if (entries.Count == 0) return null;

        var graph = new List<object>();
        var linked = new List<SchemaBase>();

        foreach (var e in entries)
        {
            var references = e.Entry.Mappings.Where(m => IsReference(m) && !m.JsonLdTerm.Contains('.')).ToList();
            if (e.Schema.Id is null || references.Count == 0)
            {
                graph.Add(e.Schema);
                continue;
            }

            // Replace links to other schemas with { "@id": … }; schemas from other pages are added to this graph.
            var node = JsonSerializer.SerializeToNode<object>(e.Schema, NodeOptions)!.AsObject();
            foreach (var r in references)
            {
                if (!TryParseRef(r.PropertyAlias, out var key, out var type)) continue;

                SchemaBase? target;
                if (key == content.Key)
                {
                    target = entries.FirstOrDefault(x => x != e && IsType(x, type))?.Schema;
                }
                else
                {
                    if (_contentCache.GetById(key) is not { } targetContent) continue;
                    target = (await ResolveEntriesAsync(targetContent, ct)).FirstOrDefault(x => IsType(x, type))?.Schema;
                }
                if (target?.Id is null) continue;

                node[r.JsonLdTerm] = new JsonObject { ["@id"] = target.Id };
                if (entries.All(x => x.Schema.Id != target.Id) && linked.All(x => x.Id != target.Id))
                    linked.Add(target);
            }
            graph.Add(node);
        }
        graph.AddRange(linked);

        var defaults = await _doctypeDefaultStore.GetAsync(content.ContentType.Alias, ct);
        // Only BreadcrumbList is supported as a sitewide schema; unknown entries are ignored.
        if (defaults?.AdditionalSchemas.Contains("BreadcrumbList") == true)
            graph.Add(BuildBreadcrumbList(content));

        return new JsonLdGraphDocument { Graph = graph };
    }

    public async Task<IReadOnlyList<ReferenceCandidate>> GetReferenceCandidatesAsync(
        IReadOnlyCollection<string> schemaTypes, CancellationToken ct = default)
    {
        var result = new List<ReferenceCandidate>();
        _navigation.TryGetRootKeys(out var rootKeys);
        var all = rootKeys
            .Select(k => _contentCache.GetById(k))
            .OfType<IPublishedContent>()
            .SelectMany(root => new[] { root }.Concat(root.Descendants(_navigation, _statusFilter)));

        foreach (var c in all)
        {
            foreach (var type in (await ResolveEntriesAsync(c, ct)).Select(e => e.Entry.SchemaType).Distinct(StringComparer.OrdinalIgnoreCase))
            {
                if (!schemaTypes.Contains(type, StringComparer.OrdinalIgnoreCase)) continue;
                result.Add(new ReferenceCandidate(c.Key.ToString(), c.Name, type, PageUrl(c)));
            }
        }
        return result;
    }

    /// <summary>Home → … → current page, built from the item's ancestors.</summary>
    private BreadcrumbListSchema BuildBreadcrumbList(IPublishedContent content)
    {
        var trail = content.Ancestors(_navigation, _statusFilter).Reverse().Append(content).ToList();
        var list = new BreadcrumbListSchema();
        for (var i = 0; i < trail.Count; i++)
        {
            var isLast = i == trail.Count - 1;
            list.ItemListElement.Add(new ListItemSchema
            {
                Position = i + 1,
                Name     = trail[i].Name,
                // schema.org lets the final crumb omit its URL.
                Item     = isLast ? null : trail[i].Url(mode: UrlMode.Absolute),
            });
        }
        return list;
    }

    /// <summary>First published item of a content type in tree order (depth-first from the roots).</summary>
    private IPublishedContent? FindFirstPublished(string contentTypeAlias)
    {
        _navigation.TryGetRootKeys(out var rootKeys);
        return rootKeys
            .Select(k => _contentCache.GetById(k))
            .OfType<IPublishedContent>()
            .SelectMany(root => new[] { root }.Concat(root.Descendants(_navigation, _statusFilter)))
            .FirstOrDefault(c => string.Equals(c.ContentType.Alias, contentTypeAlias, StringComparison.OrdinalIgnoreCase));
    }

    public SampleValuesResult ResolveDocumentSampleValues(IPublishedContent content, IEnumerable<JsonLdPropertyMapping> mappings)
        => new(content.Name, content.Key.ToString(), ResolveValues(content, mappings), PageUrl(content));

    public SampleValuesResult ResolveSampleValues(string contentTypeAlias, IEnumerable<JsonLdPropertyMapping> mappings)
    {
        var sample = FindFirstPublished(contentTypeAlias);
        if (sample is null) return new SampleValuesResult(null, null, new());

        return new SampleValuesResult(sample.Name, sample.Key.ToString(), ResolveValues(sample, mappings), PageUrl(sample));
    }

    // Reserved property aliases for values that come from the node rather than a property.
    // Keep in sync with BUILT_IN_PROPERTIES in the client's types.ts.
    private const string BuiltInUrl        = "@url";
    private const string BuiltInName       = "@name";
    private const string BuiltInCreateDate = "@createDate";
    private const string BuiltInUpdateDate = "@updateDate";
    // Size of the media item picked for the sibling "<prefix>.url" term.
    private const string BuiltInMediaWidth  = "@mediaWidth";
    private const string BuiltInMediaHeight = "@mediaHeight";

    /// <summary>The page's absolute URL, or null when it has no routable URL.</summary>
    private static string? PageUrl(IPublishedContent content)
    {
        var url = content.Url(mode: UrlMode.Absolute);
        return string.IsNullOrWhiteSpace(url) || url == "#" ? null : url;
    }

    /// <summary>
    /// Resolves an Image Cropper property's site-relative <c>Src</c> (e.g. <c>/media/xyz/photo.jpg</c>) to an
    /// absolute URL, using the page's own scheme and host — Image Cropper values carry no host of their own,
    /// unlike a Media Picker item whose <see cref="IPublishedContent.Url"/> already resolves absolutely.
    /// </summary>
    internal static string? AbsoluteMediaUrl(string? pageUrl, string? relativePath)
    {
        if (string.IsNullOrWhiteSpace(relativePath)) return null;
        if (relativePath.StartsWith("http://", StringComparison.OrdinalIgnoreCase)
            || relativePath.StartsWith("https://", StringComparison.OrdinalIgnoreCase))
            return relativePath;
        if (pageUrl is null || !Uri.TryCreate(pageUrl, UriKind.Absolute, out var baseUri)) return null;
        return new Uri(baseUri, relativePath).ToString();
    }

    /// <summary>The page's culture code (e.g. "en-GB"): the request culture for variant content, otherwise the default language.</summary>
    private string? CultureCode(IPublishedContent content)
        // The language list is cached in memory, so blocking here is cheap.
        => ResolveCultureCode(content.Cultures.Keys, CultureInfo.CurrentUICulture.Name,
            () => _languageService.GetDefaultIsoCodeAsync().GetAwaiter().GetResult());

    /// <summary>
    /// Pure culture-selection logic, extracted from <see cref="CultureCode"/> for unit testing: given
    /// a content item's culture keys, picks the current UI culture if present, otherwise the first
    /// culture, otherwise falls back to the default language. Invariant content still carries a single
    /// <c>""</c> entry in <c>Cultures</c> (Umbraco's internal placeholder for the invariant culture) —
    /// excluded here so only real variant culture keys count; otherwise this would return <c>""</c>
    /// instead of falling back to the default language.
    /// </summary>
    internal static string? ResolveCultureCode(
        IEnumerable<string> cultureKeys,
        string currentUiCultureName,
        Func<string?> defaultIsoCode)
    {
        var cultures = cultureKeys.Where(k => !string.IsNullOrEmpty(k)).ToList();
        if (cultures.Count > 0)
        {
            return cultures.FirstOrDefault(k => string.Equals(k, currentUiCultureName, StringComparison.OrdinalIgnoreCase))
                   ?? cultures[0];
        }
        return defaultIsoCode();
    }

    /// <summary>A property alias addressing into a Block Grid/List: "&lt;gridAlias&gt;/&lt;blockElementTypeAlias&gt;/&lt;innerAlias&gt;".</summary>
    internal static bool TryParseBlockPath(string alias, out string gridAlias, out string elementTypeAlias, out string innerAlias)
    {
        gridAlias = elementTypeAlias = innerAlias = string.Empty;
        var parts = alias.Split('/');
        if (parts.Length != 3 || parts.Any(string.IsNullOrWhiteSpace)) return false;
        (gridAlias, elementTypeAlias, innerAlias) = (parts[0], parts[1], parts[2]);
        return true;
    }

    /// <summary>The first block of the given element type inside a Block Grid/List property, or null if absent.</summary>
    private static object? ResolveBlockValue(IPublishedContent content, string gridAlias, string elementTypeAlias, string innerAlias)
        => content.Value(gridAlias) is System.Collections.IEnumerable items
            ? SearchBlockItems(items, elementTypeAlias, innerAlias)
            : null;

    /// <summary>
    /// Depth-first search through Block Grid/List items for the first matching element type — including inside
    /// a Block Grid item's own nested Areas (e.g. a "Two Column Layout" block's own Image/Rich Text areas).
    /// </summary>
    private static object? SearchBlockItems(System.Collections.IEnumerable items, string elementTypeAlias, string innerAlias)
    {
        foreach (var item in items)
        {
            var element = item switch
            {
                BlockGridItem gridItem => gridItem.Content,
                BlockListItem listItem => listItem.Content,
                _                      => null,
            };
            if (element is not null && string.Equals(element.ContentType.Alias, elementTypeAlias, StringComparison.OrdinalIgnoreCase))
                return element.Value(innerAlias);

            if (item is not BlockGridItem { Areas: { } areas }) continue;
            foreach (var area in areas)
            {
                var found = SearchBlockItems(area, elementTypeAlias, innerAlias);
                if (found is not null) return found;
            }
        }
        return null;
    }

    /// <summary>Strips tags and decodes entities from Rich Text Editor markup, for schema.org properties that expect plain text.</summary>
    internal static string PlainTextFromHtml(string? markup)
    {
        if (string.IsNullOrWhiteSpace(markup)) return string.Empty;
        var text = Regex.Replace(markup, "<[^>]+>", " ");
        text = WebUtility.HtmlDecode(text);
        return Regex.Replace(text, @"\s+", " ").Trim();
    }

    private Dictionary<string, string> ResolveValues(
        IPublishedContent content,
        IEnumerable<JsonLdPropertyMapping> mappings)
    {
        var result = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase);
        // Media items behind "<prefix>.url" terms, e.g. "image" → the picked image node.
        var media = new Dictionary<string, IPublishedContent>(StringComparer.OrdinalIgnoreCase);
        var imageSizes = new List<JsonLdPropertyMapping>();

        foreach (var m in mappings)
        {
            if (string.IsNullOrWhiteSpace(m.JsonLdTerm) || string.IsNullOrWhiteSpace(m.PropertyAlias))
                continue;

            // Image size is read from the media item after the loop, once we know which one was picked.
            if (m.PropertyAlias is BuiltInMediaWidth or BuiltInMediaHeight)
            {
                imageSizes.Add(m);
                continue;
            }

            // Built-in sources (prefixed "@") come from the node itself, not a property.
            var raw = m.PropertyAlias switch
            {
                BuiltInUrl        => PageUrl(content),
                BuiltInName       => content.Name,
                BuiltInCreateDate => content.CreateDate,
                BuiltInUpdateDate => content.UpdateDate,
                _ when TryParseBlockPath(m.PropertyAlias, out var gridAlias, out var elementTypeAlias, out var innerAlias)
                                  => ResolveBlockValue(content, gridAlias, elementTypeAlias, innerAlias),
                _                 => content.Value(m.PropertyAlias),
            };
            if (raw is null) continue;

            // A media item mapped either to "<prefix>.url" or directly to "<prefix>" itself (e.g. the "image" container) feeds the sibling width/height.
            if ((raw as IPublishedContent ?? (raw as IEnumerable<IPublishedContent>)?.FirstOrDefault()) is { } picked)
            {
                var prefix = m.JsonLdTerm.EndsWith(".url", StringComparison.OrdinalIgnoreCase)
                    ? m.JsonLdTerm[..^".url".Length]
                    : m.JsonLdTerm;
                media[prefix] = picked;
            }

            var str = raw switch
            {
                string s                                => s,
                DateTime dt                             => dt.ToString("o"),
                DateTimeOffset dto                      => dto.ToString("o"),
                IEnumerable<string> list                => string.Join(", ", list),
                IPublishedContent link                  => link.Url(mode: UrlMode.Absolute),
                IEnumerable<IPublishedContent> links    => links.FirstOrDefault()?.Url(mode: UrlMode.Absolute) ?? string.Empty,
                // An Image Cropper used directly on the property (rather than via a Media Picker) has no host of its own.
                ImageCropperValue cropper                => AbsoluteMediaUrl(PageUrl(content), cropper.Src) ?? string.Empty,
                // Rich Text Editor properties convert to this (Markup + any inline blocks), not a plain string.
                IRichTextEditorIntermediateValue rte    => PlainTextFromHtml(rte.Markup),
                _                                       => raw.ToString() ?? string.Empty,
            };

            // Empty or whitespace-only values are left out so they never render.
            if (!string.IsNullOrWhiteSpace(str))
                result[m.JsonLdTerm] = str;
        }

        // Explicit "image width/height" choices from the dropdown.
        foreach (var m in imageSizes)
        {
            var dot = m.JsonLdTerm.LastIndexOf('.');
            if (dot < 0 || !media.TryGetValue(m.JsonLdTerm[..dot], out var item)) continue;
            var mediaAlias = m.PropertyAlias == BuiltInMediaWidth ? "umbracoWidth" : "umbracoHeight";
            var size = item.Value(mediaAlias)?.ToString();
            if (!string.IsNullOrWhiteSpace(size)) result[m.JsonLdTerm] = size;
        }

        // Dimensions come from the media item (umbracoWidth/umbracoHeight) unless mapped explicitly.
        foreach (var (prefix, item) in media)
        {
            foreach (var (term, mediaAlias) in new[] { ("width", "umbracoWidth"), ("height", "umbracoHeight") })
            {
                var key = $"{prefix}.{term}";
                if (result.ContainsKey(key)) continue;
                var dimension = item.Value(mediaAlias)?.ToString();
                if (!string.IsNullOrEmpty(dimension)) result[key] = dimension;
            }
        }

        // The page's own URL is filled in automatically unless "url" was mapped to something.
        if (!result.ContainsKey("url") && PageUrl(content) is { } url)
            result["url"] = url;

        // The language is always the page's culture and can't be mapped; it only applies to types with an inLanguage property.
        result.Remove("inLanguage");
        if (CultureCode(content) is { } culture)
            result["inLanguage"] = culture;

        return result;
    }

    private static string? V(Dictionary<string, string> v, string key)
        => v.TryGetValue(key, out var val) ? val : null;

    // A "sameAs" property is comma-separated (the same convention ResolveValues uses to flatten a multi-value
    // picker, e.g. for a list of social-profile URLs), so it's split back out into the string[] schema.org expects.
    private static string[]? SameAsArray(Dictionary<string, string> v, string key)
    {
        var raw = V(v, key);
        if (raw is null) return null;
        var items = raw.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);
        return items.Length > 0 ? items : null;
    }

    internal static PersonSchema? BuildPersonSub(Dictionary<string, string> v, string prefix)
    {
        var name = V(v, $"{prefix}.name");
        if (name is null) return null;
        return new PersonSchema
        {
            Name     = name,
            Url      = V(v, $"{prefix}.url"),
            Image    = BuildImageSub(v, $"{prefix}.image"),
            JobTitle = V(v, $"{prefix}.jobTitle"),
            Email    = V(v, $"{prefix}.email"),
            SameAs   = SameAsArray(v, $"{prefix}.sameAs"),
            Address  = BuildAddressSub(v, $"{prefix}.address"),
        };
    }

    internal static OrganizationSchema? BuildOrganizationSub(Dictionary<string, string> v, string prefix)
    {
        var name = V(v, $"{prefix}.name");
        if (name is null) return null;
        return new OrganizationSchema
        {
            Name      = name,
            Url       = V(v, $"{prefix}.url"),
            Logo      = BuildImageSub(v, $"{prefix}.logo"),
            Telephone = V(v, $"{prefix}.telephone"),
            SameAs    = SameAsArray(v, $"{prefix}.sameAs"),
            Address   = BuildAddressSub(v, $"{prefix}.address"),
        };
    }

    internal static ImageObjectSchema? BuildImageSub(Dictionary<string, string> v, string prefix)
    {
        var url = V(v, $"{prefix}.url") ?? V(v, prefix);
        if (url is null) return null;
        return new ImageObjectSchema
        {
            Url    = url,
            Width  = int.TryParse(V(v, $"{prefix}.width"), out var w) ? w : null,
            Height = int.TryParse(V(v, $"{prefix}.height"), out var h) ? h : null,
        };
    }

    internal static PostalAddressSchema? BuildAddressSub(Dictionary<string, string> v, string prefix)
    {
        var street = V(v, $"{prefix}.streetAddress");
        if (street is null) return null;
        return new PostalAddressSchema
        {
            StreetAddress   = street,
            AddressLocality = V(v, $"{prefix}.addressLocality"),
            AddressRegion   = V(v, $"{prefix}.addressRegion"),
            PostalCode      = V(v, $"{prefix}.postalCode"),
            AddressCountry  = V(v, $"{prefix}.addressCountry"),
        };
    }

    internal static RatingSchema? BuildRatingSub(Dictionary<string, string> v, string prefix)
    {
        var value = V(v, $"{prefix}.ratingValue");
        if (value is null) return null;
        return new RatingSchema
        {
            RatingValue = value,
            BestRating  = V(v, $"{prefix}.bestRating"),
            WorstRating = V(v, $"{prefix}.worstRating"),
        };
    }

    internal static OfferSchema? BuildOfferSub(Dictionary<string, string> v, string prefix)
    {
        var price = V(v, $"{prefix}.price");
        if (price is null) return null;
        return new OfferSchema
        {
            Price         = price,
            PriceCurrency = V(v, $"{prefix}.priceCurrency"),
            Availability  = V(v, $"{prefix}.availability"),
            Url           = V(v, $"{prefix}.url"),
        };
    }

    internal static ArticleSchema BuildArticle(Dictionary<string, string> v) => new()
    {
        Name           = V(v, "name"),
        Url            = V(v, "url"),
        Description    = V(v, "description"),
        Headline       = V(v, "headline"),
        DatePublished  = V(v, "datePublished"),
        DateModified   = V(v, "dateModified"),
        ArticleBody    = V(v, "articleBody"),
        ArticleSection = V(v, "articleSection"),
        Keywords       = V(v, "keywords"),
        InLanguage     = V(v, "inLanguage"),
        ThumbnailUrl   = V(v, "thumbnailUrl"),
        Image          = BuildImageSub(v, "image"),
        Author         = BuildPersonSub(v, "author"),
        Publisher      = BuildOrganizationSub(v, "publisher"),
    };

    private static BlogPostingSchema BuildBlogPosting(Dictionary<string, string> v) => new()
    {
        Name          = V(v, "name"),
        Url           = V(v, "url"),
        Description   = V(v, "description"),
        Headline      = V(v, "headline"),
        DatePublished = V(v, "datePublished"),
        DateModified  = V(v, "dateModified"),
        ArticleBody   = V(v, "articleBody"),
        Keywords      = V(v, "keywords"),
        InLanguage    = V(v, "inLanguage"),
        Image         = BuildImageSub(v, "image"),
        Author        = BuildPersonSub(v, "author"),
        Publisher     = BuildOrganizationSub(v, "publisher"),
    };

    private static WebPageSchema BuildWebPage(Dictionary<string, string> v) => new()
    {
        Name          = V(v, "name"),
        Url           = V(v, "url"),
        Description   = V(v, "description"),
        Breadcrumb    = V(v, "breadcrumb"),
        DateModified  = V(v, "dateModified"),
        DatePublished = V(v, "datePublished"),
        InLanguage    = V(v, "inLanguage"),
        Image         = BuildImageSub(v, "image"),
    };

    private static WebSiteSchema BuildWebSite(Dictionary<string, string> v) => new()
    {
        Name        = V(v, "name"),
        Url         = V(v, "url"),
        Description = V(v, "description"),
        InLanguage  = V(v, "inLanguage"),
    };

    private static NewsArticleSchema BuildNewsArticle(Dictionary<string, string> v) => new()
    {
        Name           = V(v, "name"),
        Url            = V(v, "url"),
        Description    = V(v, "description"),
        Headline       = V(v, "headline"),
        DatePublished  = V(v, "datePublished"),
        DateModified   = V(v, "dateModified"),
        ArticleBody    = V(v, "articleBody"),
        ArticleSection = V(v, "articleSection"),
        Keywords       = V(v, "keywords"),
        InLanguage     = V(v, "inLanguage"),
        Image          = BuildImageSub(v, "image"),
        Author         = BuildPersonSub(v, "author"),
        Publisher      = BuildOrganizationSub(v, "publisher"),
    };

    private static ProductSchema BuildProduct(Dictionary<string, string> v) => new()
    {
        Name        = V(v, "name"),
        Url         = V(v, "url"),
        Description = V(v, "description"),
        Sku         = V(v, "sku"),
        Gtin        = V(v, "gtin"),
        Image       = BuildImageSub(v, "image"),
        Brand       = BuildOrganizationSub(v, "brand"),
        Offers      = BuildOfferSub(v, "offers"),
        AggregateRating = BuildRatingSub(v, "aggregateRating"),
    };

    private static LocalBusinessSchema BuildLocalBusiness(Dictionary<string, string> v) => new()
    {
        Name         = V(v, "name"),
        Url          = V(v, "url"),
        Description  = V(v, "description"),
        Telephone    = V(v, "telephone"),
        OpeningHours = V(v, "openingHours"),
        PriceRange   = V(v, "priceRange"),
        Image        = BuildImageSub(v, "image"),
        Address      = BuildAddressSub(v, "address"),
        Geo          = v.TryGetValue("geo.latitude", out var lat) && v.TryGetValue("geo.longitude", out var lng)
                        ? new GeoCoordinatesSchema { Latitude = double.TryParse(lat, out var dLat) ? dLat : null, Longitude = double.TryParse(lng, out var dLng) ? dLng : null }
                        : null,
    };

    private static EventSchema BuildEvent(Dictionary<string, string> v) => new()
    {
        Name                = V(v, "name"),
        Url                 = V(v, "url"),
        Description         = V(v, "description"),
        StartDate           = V(v, "startDate"),
        EndDate             = V(v, "endDate"),
        EventStatus         = V(v, "eventStatus"),
        EventAttendanceMode = V(v, "eventAttendanceMode"),
        Image               = BuildImageSub(v, "image"),
        Location            = BuildAddressSub(v, "location"),
        Organizer           = BuildOrganizationSub(v, "organizer"),
        Offers              = BuildOfferSub(v, "offers"),
    };

    private static FaqPageSchema BuildFaqPage(Dictionary<string, string> v) => new()
    {
        Name        = V(v, "name"),
        Url         = V(v, "url"),
        Description = V(v, "description"),
        MainEntity  = V(v, "mainEntity"),
    };

    private static RecipeSchema BuildRecipe(Dictionary<string, string> v) => new()
    {
        Name               = V(v, "name"),
        Url                = V(v, "url"),
        Description        = V(v, "description"),
        TotalTime          = V(v, "totalTime"),
        CookTime           = V(v, "cookTime"),
        PrepTime           = V(v, "prepTime"),
        RecipeYield        = V(v, "recipeYield"),
        RecipeCategory     = V(v, "recipeCategory"),
        RecipeCuisine      = V(v, "recipeCuisine"),
        Keywords           = V(v, "keywords"),
        RecipeInstructions = V(v, "recipeInstructions"),
        Image              = BuildImageSub(v, "image"),
        Author             = BuildPersonSub(v, "author"),
    };

    private static ReviewSchema BuildReview(Dictionary<string, string> v) => new()
    {
        Name          = V(v, "name"),
        Url           = V(v, "url"),
        Description   = V(v, "description"),
        ItemReviewed  = V(v, "itemReviewed"),
        ReviewBody    = V(v, "reviewBody"),
        DatePublished = V(v, "datePublished"),
        Author        = BuildPersonSub(v, "author"),
        Publisher     = BuildOrganizationSub(v, "publisher"),
        ReviewRating  = BuildRatingSub(v, "reviewRating"),
    };

    private static VideoObjectSchema BuildVideoObject(Dictionary<string, string> v) => new()
    {
        Name         = V(v, "name"),
        Url          = V(v, "url"),
        Description  = V(v, "description"),
        ThumbnailUrl = V(v, "thumbnailUrl"),
        UploadDate   = V(v, "uploadDate"),
        ContentUrl   = V(v, "contentUrl"),
        EmbedUrl     = V(v, "embedUrl"),
        Duration     = V(v, "duration"),
        Image        = BuildImageSub(v, "image"),
        Author       = BuildPersonSub(v, "author"),
        Publisher    = BuildOrganizationSub(v, "publisher"),
    };

    private static PersonPageSchema BuildPerson(Dictionary<string, string> v) => new()
    {
        Name        = V(v, "name"),
        Url         = V(v, "url"),
        Description = V(v, "description"),
        JobTitle    = V(v, "jobTitle"),
        Email       = V(v, "email"),
        Telephone   = V(v, "telephone"),
        Image       = BuildImageSub(v, "image"),
        Address     = BuildAddressSub(v, "address"),
    };

    private static OrganizationPageSchema BuildOrganization(Dictionary<string, string> v) => new()
    {
        Name        = V(v, "name"),
        Url         = V(v, "url"),
        Description = V(v, "description"),
        Telephone   = V(v, "telephone"),
        Image       = BuildImageSub(v, "image"),
        Logo        = BuildImageSub(v, "logo"),
        Address     = BuildAddressSub(v, "address"),
    };

    private static ContactPageSchema BuildContactPage(Dictionary<string, string> v) => new()
    {
        Name         = V(v, "name"),
        Url          = V(v, "url"),
        Description  = V(v, "description"),
        Breadcrumb   = V(v, "breadcrumb"),
        DateModified = V(v, "dateModified"),
        InLanguage   = V(v, "inLanguage"),
    };

    private static SearchResultsPageSchema BuildSearchResultsPage(Dictionary<string, string> v) => new()
    {
        Name        = V(v, "name"),
        Url         = V(v, "url"),
        Description = V(v, "description"),
        Breadcrumb  = V(v, "breadcrumb"),
    };

    private static HowToSchema BuildHowTo(Dictionary<string, string> v) => new()
    {
        Name          = V(v, "name"),
        Description   = V(v, "description"),
        Image         = BuildImageSub(v, "image"),
        TotalTime     = V(v, "totalTime"),
        EstimatedCost = V(v, "estimatedCost"),
    };
}
