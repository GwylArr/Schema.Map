using Schema.Map.Models;
using Umbraco.Cms.Core.Models.PublishedContent;
using Umbraco.Extensions;

namespace Schema.Map.Services;

/// <summary>
/// Reads the stored <see cref="JsonLdMappingData"/> for a content item, resolves
/// each property alias to its live Umbraco value, and populates the appropriate
/// strongly-typed schema model.
///
/// <para>
/// Dot-path terms (e.g. <c>author.name</c>) are handled by grouping all mappings
/// that share the same root key, then setting properties on the relevant nested
/// sub-type object.
/// </para>
/// </summary>
public sealed class SchemaMapService : ISchemaMapService
{
    private readonly IMappingStore _store;
    private readonly IDoctypeDefaultStore _doctypeDefaultStore;

    public SchemaMapService(IMappingStore store, IDoctypeDefaultStore doctypeDefaultStore)
    {
        _store = store;
        _doctypeDefaultStore = doctypeDefaultStore;
    }

    public async Task<SchemaBase?> ResolveAsync(IPublishedContent content, CancellationToken ct = default)
    {
        var data = await _store.GetAsync(content.Key.ToString(), ct);

        // If no document-level mapping exists, try to use doctype defaults as fallback
        if (data is null)
        {
            var defaults = await _doctypeDefaultStore.GetAsync(content.ContentType.Alias, ct);
            if (defaults is null || !defaults.Enabled || string.IsNullOrWhiteSpace(defaults.SchemaType)) return null;
            // Convert the doctype default to document data for processing
            data = new JsonLdMappingData
            {
                DocumentUnique = content.Key.ToString(),
                SchemaType = defaults.SchemaType,
                Enabled = defaults.Enabled,
                Mappings = defaults.Mappings,
            };
        }
        else if (!data.Enabled || string.IsNullOrWhiteSpace(data.SchemaType))
        {
            return null;
        }

        // Build a flat lookup: jsonLdTerm → resolved string value
        var values = ResolveValues(content, data.Mappings);

        return data.SchemaType switch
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
            _                => null,
        };
    }

    // ── Value resolution ─────────────────────────────────────────────────────

    /// <summary>
    /// Returns a dictionary of jsonLdTerm → string value by reading each
    /// mapped property alias from the content item.
    /// </summary>
    private static Dictionary<string, string> ResolveValues(
        IPublishedContent content,
        IEnumerable<JsonLdPropertyMapping> mappings)
    {
        var result = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase);

        foreach (var m in mappings)
        {
            if (string.IsNullOrWhiteSpace(m.JsonLdTerm) || string.IsNullOrWhiteSpace(m.PropertyAlias))
                continue;

            var raw = content.Value(m.PropertyAlias);
            if (raw is null) continue;

            var str = raw switch
            {
                string s                                => s,
                DateTime dt                             => dt.ToString("o"),
                DateTimeOffset dto                      => dto.ToString("o"),
                IEnumerable<string> list                => string.Join(", ", list),
                IPublishedContent link                  => link.Url(),
                IEnumerable<IPublishedContent> links    => links.FirstOrDefault()?.Url() ?? string.Empty,
                _                                       => raw.ToString() ?? string.Empty,
            };

            if (!string.IsNullOrEmpty(str))
                result[m.JsonLdTerm] = str;
        }

        return result;
    }

    // ── Helpers ──────────────────────────────────────────────────────────────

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
        return new ImageObjectSchema { Url = url };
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

    // ── Schema builders ───────────────────────────────────────────────────────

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
}
