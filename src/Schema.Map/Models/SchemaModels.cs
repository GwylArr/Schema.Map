using System.Text.Json.Serialization;

namespace Schema.Map.Models;

/// <summary>Wraps schema items in a JSON-LD graph; <c>@context</c> lives here, items in <c>@graph</c> omit it.</summary>
public sealed class JsonLdGraphDocument
{
    [JsonPropertyName("@context")]
    public string Context { get; } = "https://schema.org";

    [JsonPropertyName("@graph")]
    // object, not SchemaBase: System.Text.Json would serialise only the declared type's properties.
    public IReadOnlyList<object> Graph { get; init; } = [];
}

public abstract class SchemaBase
{
    // Negative orders put these before the derived type's own properties, which System.Text.Json would otherwise write first.
    [JsonPropertyName("@type")]
    [JsonPropertyOrder(-100)]
    public string Type => GetSchemaType();

    protected abstract string GetSchemaType();

    /// <summary>Node id (<c>{page URL}#{type}</c>) so other schemas can reference it via <c>{ "@id": … }</c>.</summary>
    [JsonPropertyName("@id")]
    [JsonPropertyOrder(-90)]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? Id { get; set; }

    [JsonPropertyName("url")]
    [JsonPropertyOrder(-80)]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? Url { get; set; }

    [JsonPropertyName("name")]
    [JsonPropertyOrder(-70)]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? Name { get; set; }

    [JsonPropertyName("description")]
    [JsonPropertyOrder(-60)]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? Description { get; set; }

    [JsonPropertyName("image")]
    [JsonPropertyOrder(-50)]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public ImageObjectSchema? Image { get; set; }
}

public sealed class ImageObjectSchema
{
    [JsonPropertyName("@type")]
    public string Type => "ImageObject";

    [JsonPropertyName("url")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? Url { get; set; }

    [JsonPropertyName("width")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public int? Width { get; set; }

    [JsonPropertyName("height")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public int? Height { get; set; }

    [JsonPropertyName("caption")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? Caption { get; set; }
}

public sealed class PersonSchema
{
    [JsonPropertyName("@type")]
    public string Type => "Person";

    [JsonPropertyName("name")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? Name { get; set; }

    [JsonPropertyName("url")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? Url { get; set; }

    [JsonPropertyName("image")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public ImageObjectSchema? Image { get; set; }

    [JsonPropertyName("jobTitle")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? JobTitle { get; set; }

    [JsonPropertyName("email")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? Email { get; set; }

    [JsonPropertyName("telephone")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? Telephone { get; set; }

    [JsonPropertyName("sameAs")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string[]? SameAs { get; set; }

    [JsonPropertyName("address")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public PostalAddressSchema? Address { get; set; }
}

public sealed class OrganizationSchema
{
    [JsonPropertyName("@type")]
    public string Type => "Organization";

    [JsonPropertyName("name")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? Name { get; set; }

    [JsonPropertyName("url")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? Url { get; set; }

    [JsonPropertyName("logo")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public ImageObjectSchema? Logo { get; set; }

    [JsonPropertyName("telephone")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? Telephone { get; set; }

    [JsonPropertyName("sameAs")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string[]? SameAs { get; set; }

    [JsonPropertyName("address")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public PostalAddressSchema? Address { get; set; }
}

public sealed class PostalAddressSchema
{
    [JsonPropertyName("@type")]
    public string Type => "PostalAddress";

    [JsonPropertyName("streetAddress")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? StreetAddress { get; set; }

    [JsonPropertyName("addressLocality")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? AddressLocality { get; set; }

    [JsonPropertyName("addressRegion")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? AddressRegion { get; set; }

    [JsonPropertyName("postalCode")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? PostalCode { get; set; }

    [JsonPropertyName("addressCountry")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? AddressCountry { get; set; }
}

public sealed class GeoCoordinatesSchema
{
    [JsonPropertyName("@type")]
    public string Type => "GeoCoordinates";

    [JsonPropertyName("latitude")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public double? Latitude { get; set; }

    [JsonPropertyName("longitude")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public double? Longitude { get; set; }
}

public sealed class OfferSchema
{
    [JsonPropertyName("@type")]
    public string Type => "Offer";

    [JsonPropertyName("price")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? Price { get; set; }

    [JsonPropertyName("priceCurrency")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? PriceCurrency { get; set; }

    [JsonPropertyName("availability")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? Availability { get; set; }

    [JsonPropertyName("url")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? Url { get; set; }
}

public sealed class RatingSchema
{
    [JsonPropertyName("@type")]
    public string Type => "Rating";

    [JsonPropertyName("ratingValue")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? RatingValue { get; set; }

    [JsonPropertyName("bestRating")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? BestRating { get; set; }

    [JsonPropertyName("worstRating")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? WorstRating { get; set; }
}

public sealed class ArticleSchema : SchemaBase
{
    protected override string GetSchemaType() => "Article";

    [JsonPropertyName("headline")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? Headline { get; set; }

    [JsonPropertyName("author")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public PersonSchema? Author { get; set; }

    [JsonPropertyName("publisher")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public OrganizationSchema? Publisher { get; set; }

    [JsonPropertyName("datePublished")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? DatePublished { get; set; }

    [JsonPropertyName("dateModified")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? DateModified { get; set; }

    [JsonPropertyName("articleBody")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? ArticleBody { get; set; }

    [JsonPropertyName("articleSection")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? ArticleSection { get; set; }

    [JsonPropertyName("keywords")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? Keywords { get; set; }

    [JsonPropertyName("inLanguage")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? InLanguage { get; set; }

    [JsonPropertyName("wordCount")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public int? WordCount { get; set; }

    [JsonPropertyName("thumbnailUrl")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? ThumbnailUrl { get; set; }
}

public sealed class BlogPostingSchema : SchemaBase
{
    protected override string GetSchemaType() => "BlogPosting";

    [JsonPropertyName("headline")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? Headline { get; set; }

    [JsonPropertyName("author")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public PersonSchema? Author { get; set; }

    [JsonPropertyName("publisher")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public OrganizationSchema? Publisher { get; set; }

    [JsonPropertyName("datePublished")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? DatePublished { get; set; }

    [JsonPropertyName("dateModified")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? DateModified { get; set; }

    [JsonPropertyName("articleBody")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? ArticleBody { get; set; }

    [JsonPropertyName("keywords")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? Keywords { get; set; }

    [JsonPropertyName("inLanguage")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? InLanguage { get; set; }
}

public sealed class WebPageSchema : SchemaBase
{
    protected override string GetSchemaType() => "WebPage";

    [JsonPropertyName("breadcrumb")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? Breadcrumb { get; set; }

    [JsonPropertyName("dateModified")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? DateModified { get; set; }

    [JsonPropertyName("datePublished")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? DatePublished { get; set; }

    [JsonPropertyName("inLanguage")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? InLanguage { get; set; }
}

public sealed class WebSiteSchema : SchemaBase
{
    protected override string GetSchemaType() => "WebSite";

    [JsonPropertyName("sameAs")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string[]? SameAs { get; set; }

    [JsonPropertyName("inLanguage")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? InLanguage { get; set; }
}

public sealed class NewsArticleSchema : SchemaBase
{
    protected override string GetSchemaType() => "NewsArticle";

    [JsonPropertyName("headline")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? Headline { get; set; }

    [JsonPropertyName("author")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public PersonSchema? Author { get; set; }

    [JsonPropertyName("publisher")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public OrganizationSchema? Publisher { get; set; }

    [JsonPropertyName("datePublished")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? DatePublished { get; set; }

    [JsonPropertyName("dateModified")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? DateModified { get; set; }

    [JsonPropertyName("articleBody")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? ArticleBody { get; set; }

    [JsonPropertyName("articleSection")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? ArticleSection { get; set; }

    [JsonPropertyName("keywords")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? Keywords { get; set; }

    [JsonPropertyName("inLanguage")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? InLanguage { get; set; }
}

public sealed class ProductSchema : SchemaBase
{
    protected override string GetSchemaType() => "Product";

    [JsonPropertyName("brand")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public OrganizationSchema? Brand { get; set; }

    [JsonPropertyName("offers")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public OfferSchema? Offers { get; set; }

    [JsonPropertyName("aggregateRating")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public RatingSchema? AggregateRating { get; set; }

    [JsonPropertyName("sku")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? Sku { get; set; }

    [JsonPropertyName("gtin")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? Gtin { get; set; }
}

public sealed class LocalBusinessSchema : SchemaBase
{
    protected override string GetSchemaType() => "LocalBusiness";

    [JsonPropertyName("address")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public PostalAddressSchema? Address { get; set; }

    [JsonPropertyName("telephone")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? Telephone { get; set; }

    [JsonPropertyName("openingHours")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? OpeningHours { get; set; }

    [JsonPropertyName("geo")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public GeoCoordinatesSchema? Geo { get; set; }

    [JsonPropertyName("priceRange")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? PriceRange { get; set; }

    [JsonPropertyName("sameAs")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string[]? SameAs { get; set; }
}

public sealed class EventSchema : SchemaBase
{
    protected override string GetSchemaType() => "Event";

    [JsonPropertyName("startDate")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? StartDate { get; set; }

    [JsonPropertyName("endDate")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? EndDate { get; set; }

    [JsonPropertyName("location")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public PostalAddressSchema? Location { get; set; }

    [JsonPropertyName("organizer")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public OrganizationSchema? Organizer { get; set; }

    [JsonPropertyName("offers")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public OfferSchema? Offers { get; set; }

    [JsonPropertyName("eventStatus")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? EventStatus { get; set; }

    [JsonPropertyName("eventAttendanceMode")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? EventAttendanceMode { get; set; }
}

public sealed class FaqPageSchema : SchemaBase
{
    protected override string GetSchemaType() => "FAQPage";

    [JsonPropertyName("mainEntity")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? MainEntity { get; set; }
}

public sealed class RecipeSchema : SchemaBase
{
    protected override string GetSchemaType() => "Recipe";

    [JsonPropertyName("author")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public PersonSchema? Author { get; set; }

    [JsonPropertyName("recipeIngredient")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string[]? RecipeIngredient { get; set; }

    [JsonPropertyName("recipeInstructions")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? RecipeInstructions { get; set; }

    [JsonPropertyName("totalTime")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? TotalTime { get; set; }

    [JsonPropertyName("cookTime")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? CookTime { get; set; }

    [JsonPropertyName("prepTime")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? PrepTime { get; set; }

    [JsonPropertyName("recipeYield")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? RecipeYield { get; set; }

    [JsonPropertyName("recipeCategory")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? RecipeCategory { get; set; }

    [JsonPropertyName("recipeCuisine")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? RecipeCuisine { get; set; }

    [JsonPropertyName("keywords")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? Keywords { get; set; }
}

public sealed class ReviewSchema : SchemaBase
{
    protected override string GetSchemaType() => "Review";

    [JsonPropertyName("itemReviewed")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? ItemReviewed { get; set; }

    [JsonPropertyName("reviewRating")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public RatingSchema? ReviewRating { get; set; }

    [JsonPropertyName("author")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public PersonSchema? Author { get; set; }

    [JsonPropertyName("reviewBody")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? ReviewBody { get; set; }

    [JsonPropertyName("datePublished")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? DatePublished { get; set; }

    [JsonPropertyName("publisher")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public OrganizationSchema? Publisher { get; set; }
}

public sealed class VideoObjectSchema : SchemaBase
{
    protected override string GetSchemaType() => "VideoObject";

    [JsonPropertyName("thumbnailUrl")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? ThumbnailUrl { get; set; }

    [JsonPropertyName("uploadDate")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? UploadDate { get; set; }

    [JsonPropertyName("contentUrl")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? ContentUrl { get; set; }

    [JsonPropertyName("embedUrl")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? EmbedUrl { get; set; }

    [JsonPropertyName("duration")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? Duration { get; set; }

    [JsonPropertyName("author")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public PersonSchema? Author { get; set; }

    [JsonPropertyName("publisher")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public OrganizationSchema? Publisher { get; set; }
}

/// <summary>schema.org/Person (as top-level type)</summary>
public sealed class PersonPageSchema : SchemaBase
{
    protected override string GetSchemaType() => "Person";

    [JsonPropertyName("jobTitle")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? JobTitle { get; set; }

    [JsonPropertyName("email")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? Email { get; set; }

    [JsonPropertyName("telephone")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? Telephone { get; set; }

    [JsonPropertyName("sameAs")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string[]? SameAs { get; set; }

    [JsonPropertyName("address")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public PostalAddressSchema? Address { get; set; }
}

public sealed class ContactPageSchema : SchemaBase
{
    protected override string GetSchemaType() => "ContactPage";

    [JsonPropertyName("breadcrumb")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? Breadcrumb { get; set; }

    [JsonPropertyName("dateModified")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? DateModified { get; set; }

    [JsonPropertyName("inLanguage")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? InLanguage { get; set; }
}

public sealed class SearchResultsPageSchema : SchemaBase
{
    protected override string GetSchemaType() => "SearchResultsPage";

    [JsonPropertyName("breadcrumb")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? Breadcrumb { get; set; }
}

public sealed class HowToSchema : SchemaBase
{
    protected override string GetSchemaType() => "HowTo";

    [JsonPropertyName("totalTime")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? TotalTime { get; set; }

    [JsonPropertyName("estimatedCost")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? EstimatedCost { get; set; }

    /// <summary>HowToStep[]; not yet populated by <see cref="Services.SchemaMapService"/> (one property cannot express a step list), kept for a future repeatable-mapping UI.</summary>
    [JsonPropertyName("step")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string[]? Step { get; set; }
}

/// <summary>schema.org/Organization (as top-level type)</summary>
public sealed class OrganizationPageSchema : SchemaBase
{
    protected override string GetSchemaType() => "Organization";

    [JsonPropertyName("logo")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public ImageObjectSchema? Logo { get; set; }

    [JsonPropertyName("telephone")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? Telephone { get; set; }

    [JsonPropertyName("sameAs")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string[]? SameAs { get; set; }

    [JsonPropertyName("address")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public PostalAddressSchema? Address { get; set; }
}

public sealed class BreadcrumbListSchema : SchemaBase
{
    protected override string GetSchemaType() => "BreadcrumbList";

    [JsonPropertyName("itemListElement")]
    public List<ListItemSchema> ItemListElement { get; set; } = [];
}

public sealed class ListItemSchema
{
    [JsonPropertyName("@type")]
    public string Type => "ListItem";

    [JsonPropertyName("position")]
    public int Position { get; set; }

    [JsonPropertyName("name")]
    public string? Name { get; set; }

    [JsonPropertyName("item")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? Item { get; set; }
}
