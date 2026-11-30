using System.Text.Json.Serialization;

namespace Schema.Map.Models;

// ── Base ─────────────────────────────────────────────────────────────────────

/// <summary>
/// Wraps one or more schema items in a JSON-LD graph document.
/// The @context lives here; individual items in @graph omit it.
/// </summary>
public sealed class JsonLdGraphDocument
{
    [JsonPropertyName("@context")]
    public string Context { get; } = "https://schema.org";

    [JsonPropertyName("@graph")]
    // object, not SchemaBase: System.Text.Json only serialises the declared type's
    // properties, which would drop everything on the concrete schema classes.
    public IReadOnlyList<object> Graph { get; init; } = [];
}

/// <summary>
/// Base class for all schema.org structured-data models.
/// The @type is automatically set by each concrete type.
/// </summary>
public abstract class SchemaBase
{
    [JsonPropertyName("@type")]
    public string Type => GetSchemaType();

    /// <summary>Returns the schema.org @type value for this concrete schema.</summary>
    protected abstract string GetSchemaType();

    /// <summary>
    /// Canonical URL of the item.
    /// </summary>
    [JsonPropertyName("url")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? Url { get; set; }

    /// <summary>
    /// Name / title of the item.
    /// </summary>
    [JsonPropertyName("name")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? Name { get; set; }

    /// <summary>
    /// Short description of the item.
    /// </summary>
    [JsonPropertyName("description")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? Description { get; set; }

    /// <summary>
    /// Representative image.
    /// </summary>
    [JsonPropertyName("image")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public ImageObjectSchema? Image { get; set; }
}

// ── Sub-types ─────────────────────────────────────────────────────────────────

/// <summary>schema.org/ImageObject</summary>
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

/// <summary>schema.org/Person</summary>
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

/// <summary>schema.org/Organization</summary>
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

/// <summary>schema.org/PostalAddress</summary>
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

/// <summary>schema.org/GeoCoordinates</summary>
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

/// <summary>schema.org/Offer</summary>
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

/// <summary>schema.org/Rating</summary>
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

// ── Top-level schema types ────────────────────────────────────────────────────

/// <summary>schema.org/Article</summary>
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

/// <summary>schema.org/BlogPosting</summary>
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

/// <summary>schema.org/WebPage</summary>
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

/// <summary>schema.org/WebSite</summary>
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

/// <summary>schema.org/NewsArticle</summary>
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

/// <summary>schema.org/Product</summary>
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

/// <summary>schema.org/LocalBusiness</summary>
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

/// <summary>schema.org/Event</summary>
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

/// <summary>schema.org/FAQPage</summary>
public sealed class FaqPageSchema : SchemaBase
{
    protected override string GetSchemaType() => "FAQPage";

    [JsonPropertyName("mainEntity")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? MainEntity { get; set; }
}

/// <summary>schema.org/Recipe</summary>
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

/// <summary>schema.org/Review</summary>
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

/// <summary>schema.org/VideoObject</summary>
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

/// <summary>schema.org/ContactPage</summary>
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

/// <summary>schema.org/SearchResultsPage</summary>
public sealed class SearchResultsPageSchema : SchemaBase
{
    protected override string GetSchemaType() => "SearchResultsPage";

    [JsonPropertyName("breadcrumb")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? Breadcrumb { get; set; }
}

/// <summary>schema.org/HowTo</summary>
public sealed class HowToSchema : SchemaBase
{
    protected override string GetSchemaType() => "HowTo";

    [JsonPropertyName("totalTime")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? TotalTime { get; set; }

    [JsonPropertyName("estimatedCost")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? EstimatedCost { get; set; }

    /// <summary>
    /// HowToStep[] per schema.org. Not yet populated by <see cref="Services.SchemaMapService"/> —
    /// a single Umbraco property can't yet express a structured step list — but the field is
    /// kept here so a future ordered/repeatable mapping UI can fill it in.
    /// </summary>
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

/// <summary>schema.org/BreadcrumbList</summary>
public sealed class BreadcrumbListSchema : SchemaBase
{
    protected override string GetSchemaType() => "BreadcrumbList";

    [JsonPropertyName("itemListElement")]
    public List<ListItemSchema> ItemListElement { get; set; } = [];
}

/// <summary>schema.org/ListItem</summary>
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
