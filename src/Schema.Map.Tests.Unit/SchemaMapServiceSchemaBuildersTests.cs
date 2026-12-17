using Schema.Map.Services;

namespace Schema.Map.Tests.Unit;

public class SchemaMapServiceSchemaBuildersTests
{
    [Fact]
    public void BuildPersonSub_returns_null_without_a_name()
    {
        var result = SchemaMapService.BuildPersonSub(new Dictionary<string, string> { ["author.url"] = "https://example.com" }, "author");

        Assert.Null(result);
    }

    [Fact]
    public void BuildPersonSub_maps_every_field_under_the_prefix()
    {
        var values = new Dictionary<string, string>
        {
            ["author.name"] = "Ada Lovelace",
            ["author.url"] = "https://example.com/ada",
            ["author.image"] = "https://example.com/ada.jpg",
            ["author.jobTitle"] = "Mathematician",
            ["author.email"] = "ada@example.com",
            ["author.sameAs"] = "https://twitter.com/ada, https://linkedin.com/in/ada",
            ["author.address.streetAddress"] = "1 Babbage Row",
            ["author.address.addressLocality"] = "London",
            // A sibling prefix must not leak in.
            ["publisher.name"] = "Someone Else",
        };

        var result = SchemaMapService.BuildPersonSub(values, "author");

        Assert.NotNull(result);
        Assert.Equal("Ada Lovelace", result!.Name);
        Assert.Equal("https://example.com/ada", result.Url);
        Assert.Equal("https://example.com/ada.jpg", result.Image?.Url);
        Assert.Equal("Mathematician", result.JobTitle);
        Assert.Equal("ada@example.com", result.Email);
        Assert.Equal(["https://twitter.com/ada", "https://linkedin.com/in/ada"], result.SameAs);
        Assert.Equal("1 Babbage Row", result.Address?.StreetAddress);
        Assert.Equal("London", result.Address?.AddressLocality);
    }

    [Fact]
    public void BuildOrganizationSub_returns_null_without_a_name()
    {
        var result = SchemaMapService.BuildOrganizationSub(new Dictionary<string, string>(), "publisher");

        Assert.Null(result);
    }

    [Fact]
    public void BuildOrganizationSub_maps_every_field_under_the_prefix()
    {
        var values = new Dictionary<string, string>
        {
            ["publisher.name"] = "Acme Inc",
            ["publisher.url"] = "https://acme.example",
            ["publisher.logo"] = "https://acme.example/logo.png",
            ["publisher.telephone"] = "+1 555 0100",
            ["publisher.sameAs"] = "https://twitter.com/acme",
            ["publisher.address.streetAddress"] = "1 Acme Way",
            ["publisher.address.addressCountry"] = "US",
        };

        var result = SchemaMapService.BuildOrganizationSub(values, "publisher");

        Assert.NotNull(result);
        Assert.Equal("Acme Inc", result!.Name);
        Assert.Equal("https://acme.example", result.Url);
        Assert.Equal("https://acme.example/logo.png", result.Logo?.Url);
        Assert.Equal("+1 555 0100", result.Telephone);
        Assert.Equal(["https://twitter.com/acme"], result.SameAs);
        Assert.Equal("1 Acme Way", result.Address?.StreetAddress);
        Assert.Equal("US", result.Address?.AddressCountry);
    }

    [Fact]
    public void BuildImageSub_falls_back_to_the_bare_prefix_when_there_is_no_dot_url_key()
    {
        // "<prefix>" alone (the container itself, e.g. a picked media item) also feeds the url.
        var values = new Dictionary<string, string> { ["image"] = "https://example.com/pic.jpg" };

        var result = SchemaMapService.BuildImageSub(values, "image");

        Assert.NotNull(result);
        Assert.Equal("https://example.com/pic.jpg", result!.Url);
    }

    [Fact]
    public void BuildImageSub_prefers_the_dot_url_key_over_the_bare_prefix()
    {
        var values = new Dictionary<string, string>
        {
            ["image"] = "https://example.com/fallback.jpg",
            ["image.url"] = "https://example.com/explicit.jpg",
        };

        var result = SchemaMapService.BuildImageSub(values, "image");

        Assert.Equal("https://example.com/explicit.jpg", result!.Url);
    }

    [Fact]
    public void BuildImageSub_parses_numeric_width_and_height_and_ignores_unparsable_ones()
    {
        var values = new Dictionary<string, string>
        {
            ["image.url"] = "https://example.com/pic.jpg",
            ["image.width"] = "640",
            ["image.height"] = "not-a-number",
        };

        var result = SchemaMapService.BuildImageSub(values, "image");

        Assert.Equal(640, result!.Width);
        Assert.Null(result.Height);
    }

    [Fact]
    public void BuildImageSub_returns_null_without_any_url()
    {
        var result = SchemaMapService.BuildImageSub(new Dictionary<string, string> { ["image.width"] = "640" }, "image");

        Assert.Null(result);
    }

    [Fact]
    public void BuildAddressSub_returns_null_without_a_street_address()
    {
        var result = SchemaMapService.BuildAddressSub(new Dictionary<string, string> { ["address.addressLocality"] = "Townsville" }, "address");

        Assert.Null(result);
    }

    [Fact]
    public void BuildAddressSub_maps_every_field_under_the_prefix()
    {
        var values = new Dictionary<string, string>
        {
            ["address.streetAddress"] = "1 Main St",
            ["address.addressLocality"] = "Townsville",
            ["address.addressRegion"] = "Someshire",
            ["address.postalCode"] = "AB1 2CD",
            ["address.addressCountry"] = "GB",
        };

        var result = SchemaMapService.BuildAddressSub(values, "address");

        Assert.NotNull(result);
        Assert.Equal("1 Main St", result!.StreetAddress);
        Assert.Equal("Townsville", result.AddressLocality);
        Assert.Equal("Someshire", result.AddressRegion);
        Assert.Equal("AB1 2CD", result.PostalCode);
        Assert.Equal("GB", result.AddressCountry);
    }

    [Fact]
    public void BuildRatingSub_returns_null_without_a_rating_value()
    {
        var result = SchemaMapService.BuildRatingSub(new Dictionary<string, string> { ["rating.bestRating"] = "5" }, "rating");

        Assert.Null(result);
    }

    [Fact]
    public void BuildRatingSub_maps_every_field_under_the_prefix()
    {
        var values = new Dictionary<string, string>
        {
            ["rating.ratingValue"] = "4.5",
            ["rating.bestRating"] = "5",
            ["rating.worstRating"] = "1",
        };

        var result = SchemaMapService.BuildRatingSub(values, "rating");

        Assert.NotNull(result);
        Assert.Equal("4.5", result!.RatingValue);
        Assert.Equal("5", result.BestRating);
        Assert.Equal("1", result.WorstRating);
    }

    [Fact]
    public void BuildOfferSub_returns_null_without_a_price()
    {
        var result = SchemaMapService.BuildOfferSub(new Dictionary<string, string> { ["offers.priceCurrency"] = "GBP" }, "offers");

        Assert.Null(result);
    }

    [Fact]
    public void BuildOfferSub_maps_every_field_under_the_prefix()
    {
        var values = new Dictionary<string, string>
        {
            ["offers.price"] = "19.99",
            ["offers.priceCurrency"] = "GBP",
            ["offers.availability"] = "https://schema.org/InStock",
            ["offers.url"] = "https://example.com/buy",
        };

        var result = SchemaMapService.BuildOfferSub(values, "offers");

        Assert.NotNull(result);
        Assert.Equal("19.99", result!.Price);
        Assert.Equal("GBP", result.PriceCurrency);
        Assert.Equal("https://schema.org/InStock", result.Availability);
        Assert.Equal("https://example.com/buy", result.Url);
    }

    [Fact]
    public void BuildArticle_maps_top_level_and_nested_author_and_publisher()
    {
        var values = new Dictionary<string, string>
        {
            ["headline"] = "A great headline",
            ["url"] = "https://example.com/article",
            ["inLanguage"] = "en-US",
            ["author.name"] = "Ada Lovelace",
            ["publisher.name"] = "Acme Inc",
            ["image.url"] = "https://example.com/pic.jpg",
        };

        var article = SchemaMapService.BuildArticle(values);

        Assert.Equal("Article", article.Type);
        Assert.Equal("A great headline", article.Headline);
        Assert.Equal("https://example.com/article", article.Url);
        Assert.Equal("en-US", article.InLanguage);
        Assert.NotNull(article.Author);
        Assert.Equal("Ada Lovelace", article.Author!.Name);
        Assert.NotNull(article.Publisher);
        Assert.Equal("Acme Inc", article.Publisher!.Name);
        Assert.NotNull(article.Image);
        Assert.Equal("https://example.com/pic.jpg", article.Image!.Url);
    }

    [Fact]
    public void BuildArticle_leaves_unmapped_fields_null()
    {
        var article = SchemaMapService.BuildArticle(new Dictionary<string, string> { ["headline"] = "Only a headline" });

        Assert.Equal("Only a headline", article.Headline);
        Assert.Null(article.Author);
        Assert.Null(article.Publisher);
        Assert.Null(article.Image);
        Assert.Null(article.InLanguage);
    }
}
