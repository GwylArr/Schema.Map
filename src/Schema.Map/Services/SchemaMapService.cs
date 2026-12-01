using System.Globalization;
using System.Text.Json;
using System.Text.Json.Nodes;
using Schema.Map.Models;
using Umbraco.Cms.Core.Models.PublishedContent;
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

    /// <summary>Mapping source for "link to another page's schema": <c>@ref:{contentKey}</c>.</summary>
    private const string RefPrefix = "@ref:";

    public async Task<SchemaBase?> ResolveAsync(IPublishedContent content, CancellationToken ct = default)
        => (await ResolveCoreAsync(content, ct)).Schema;

    private async Task<(SchemaBase? Schema, JsonLdMappingData? Data)> ResolveCoreAsync(IPublishedContent content, CancellationToken ct)
    {
        var data = await _store.GetAsync(content.Key.ToString(), ct);
        var defaults = await _doctypeDefaultStore.GetAsync(content.ContentType.Alias, ct);
        var usableDefaults = defaults is { Enabled: true } && !string.IsNullOrWhiteSpace(defaults.SchemaType) ? defaults : null;

        // Fall back to doctype defaults.
        if (data is null)
        {
            if (usableDefaults is null) return (null, null);
            data = new JsonLdMappingData
            {
                DocumentUnique = content.Key.ToString(),
                SchemaType = usableDefaults.SchemaType,
                Enabled = usableDefaults.Enabled,
                Mappings = usableDefaults.Mappings,
            };
        }
        else if (!data.Enabled || string.IsNullOrWhiteSpace(data.SchemaType))
        {
            return (null, null);
        }
        else if (usableDefaults is not null
                 && string.Equals(usableDefaults.SchemaType, data.SchemaType, StringComparison.OrdinalIgnoreCase))
        {
            // Same schema type: the page overrides individual terms and inherits the rest from the doctype defaults.
            var overridden = data.Mappings
                .Where(m => !string.IsNullOrWhiteSpace(m.PropertyAlias))
                .Select(m => m.JsonLdTerm)
                .ToHashSet(StringComparer.OrdinalIgnoreCase);
            data = new JsonLdMappingData
            {
                DocumentUnique = data.DocumentUnique,
                SchemaType = data.SchemaType,
                Enabled = data.Enabled,
                Mappings = [.. usableDefaults.Mappings.Where(m => !overridden.Contains(m.JsonLdTerm)), .. data.Mappings],
            };
        }

        // jsonLdTerm → value lookup; references to other pages' schemas are linked afterwards.
        var values = ResolveValues(content, data.Mappings.Where(m => !IsReference(m)));

        SchemaBase? schema = data.SchemaType switch
        {
            "Article"        => BuildArticle(values),
            "BlogPosting"    => BuildBlogPosting(values),
            "WebPage"        => BuildWebPage(values),
            "WebSite"        => BuildWebSite(values),
            "NewsArticle"    => BuildNewsArticle(values),
            "Product"        => BuildProduct(values),
            "LocalBusiness"  => BuildLocalBusiness(values),
            "Event"          => BuildEvent(values),
            "FAQPage"        => BuildFaqPage(values),
            "Recipe"         => BuildRecipe(values),
            "Review"         => BuildReview(values),
            "VideoObject"    => BuildVideoObject(values),
            "Person"         => BuildPerson(values),
            "Organization"   => BuildOrganization(values),
            "ContactPage"       => BuildContactPage(values),
            "SearchResultsPage" => BuildSearchResultsPage(values),
            "HowTo"             => BuildHowTo(values),
            _                => null,
        };

        if (schema is not null && PageUrl(content) is { } pageUrl)
            schema.Id = $"{pageUrl}#{data.SchemaType.ToLowerInvariant()}";

        return (schema, data);
    }

    private static bool IsReference(JsonLdPropertyMapping m)
        => m.PropertyAlias?.StartsWith(RefPrefix, StringComparison.Ordinal) == true;

    public async Task<JsonLdGraphDocument?> ResolveDocumentAsync(IPublishedContent content, CancellationToken ct = default)
    {
        var (primary, data) = await ResolveCoreAsync(content, ct);
        if (primary is null) return null;

        var graph = new List<object> { primary };

        // Replace links to other pages' schemas with { "@id": … } and add them to this graph.
        var references = (data?.Mappings ?? []).Where(m => IsReference(m) && !m.JsonLdTerm.Contains('.')).ToList();
        if (primary.Id is not null && references.Count > 0)
        {
            var node = JsonSerializer.SerializeToNode<object>(primary, NodeOptions)!.AsObject();
            var referenced = new List<SchemaBase>();
            foreach (var r in references)
            {
                if (!Guid.TryParse(r.PropertyAlias[RefPrefix.Length..], out var key) || key == content.Key) continue;
                if (_contentCache.GetById(key) is not { } target) continue;
                var (targetSchema, _) = await ResolveCoreAsync(target, ct);
                if (targetSchema?.Id is null) continue;

                node[r.JsonLdTerm] = new JsonObject { ["@id"] = targetSchema.Id };
                if (referenced.All(x => x.Id != targetSchema.Id) && targetSchema.Id != primary.Id)
                    referenced.Add(targetSchema);
            }
            graph = [node, .. referenced];
        }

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
            var (schema, data) = await ResolveCoreAsync(c, ct);
            if (schema is null || data is null) continue;
            if (!schemaTypes.Contains(data.SchemaType, StringComparer.OrdinalIgnoreCase)) continue;
            result.Add(new ReferenceCandidate(c.Key.ToString(), c.Name, data.SchemaType, PageUrl(c)));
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

    /// <summary>The page's culture code (e.g. "en-GB"): the request culture for variant content, otherwise the default language.</summary>
    private string? CultureCode(IPublishedContent content)
    {
        if (content.Cultures.Count > 0)
        {
            var current = CultureInfo.CurrentUICulture.Name;
            return content.Cultures.Keys.FirstOrDefault(k => string.Equals(k, current, StringComparison.OrdinalIgnoreCase))
                   ?? content.Cultures.Keys.First();
        }
        // The language list is cached in memory, so blocking here is cheap.
        return _languageService.GetDefaultIsoCodeAsync().GetAwaiter().GetResult();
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
                _                 => content.Value(m.PropertyAlias),
            };
            if (raw is null) continue;

            if (m.JsonLdTerm.EndsWith(".url", StringComparison.OrdinalIgnoreCase)
                && (raw as IPublishedContent ?? (raw as IEnumerable<IPublishedContent>)?.FirstOrDefault()) is { } picked)
            {
                media[m.JsonLdTerm[..^".url".Length]] = picked;
            }

            var str = raw switch
            {
                string s                                => s,
                DateTime dt                             => dt.ToString("o"),
                DateTimeOffset dto                      => dto.ToString("o"),
                IEnumerable<string> list                => string.Join(", ", list),
                IPublishedContent link                  => link.Url(mode: UrlMode.Absolute),
                IEnumerable<IPublishedContent> links    => links.FirstOrDefault()?.Url(mode: UrlMode.Absolute) ?? string.Empty,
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

    private static PersonSchema? BuildPersonSub(Dictionary<string, string> v, string prefix)
    {
        var name = V(v, $"{prefix}.name");
        if (name is null) return null;
        return new PersonSchema
        {
            Name     = name,
            Url      = V(v, $"{prefix}.url"),
            JobTitle = V(v, $"{prefix}.jobTitle"),
            Email    = V(v, $"{prefix}.email"),
        };
    }

    private static OrganizationSchema? BuildOrganizationSub(Dictionary<string, string> v, string prefix)
    {
        var name = V(v, $"{prefix}.name");
        if (name is null) return null;
        return new OrganizationSchema
        {
            Name      = name,
            Url       = V(v, $"{prefix}.url"),
            Telephone = V(v, $"{prefix}.telephone"),
        };
    }

    private static ImageObjectSchema? BuildImageSub(Dictionary<string, string> v, string prefix)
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

    private static PostalAddressSchema? BuildAddressSub(Dictionary<string, string> v, string prefix)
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

    private static RatingSchema? BuildRatingSub(Dictionary<string, string> v, string prefix)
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

    private static OfferSchema? BuildOfferSub(Dictionary<string, string> v, string prefix)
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

    private static ArticleSchema BuildArticle(Dictionary<string, string> v) => new()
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
