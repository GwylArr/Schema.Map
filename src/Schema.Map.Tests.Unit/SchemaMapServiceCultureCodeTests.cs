using Schema.Map.Services;

namespace Schema.Map.Tests.Unit;

/// <summary>Covers <c>ResolveCultureCode</c>, including invariant content's <c>""</c> placeholder culture (TC-CTN-002).</summary>
public class SchemaMapServiceCultureCodeTests
{
    [Fact]
    public void Invariant_content_falls_back_to_the_default_language()
    {
        // Invariant content's only "culture" is the empty-string placeholder.
        var result = SchemaMapService.ResolveCultureCode([""], "en-GB", () => "en-US");

        Assert.Equal("en-US", result);
    }

    [Fact]
    public void No_cultures_at_all_falls_back_to_the_default_language()
    {
        var result = SchemaMapService.ResolveCultureCode([], "en-GB", () => "en-US");

        Assert.Equal("en-US", result);
    }

    [Fact]
    public void Variant_content_prefers_the_current_ui_culture_when_present()
    {
        var result = SchemaMapService.ResolveCultureCode(["en-US", "en-GB", "fr-FR"], "en-GB", () => "en-US");

        Assert.Equal("en-GB", result);
    }

    [Fact]
    public void Variant_content_falls_back_to_the_first_culture_when_current_ui_culture_is_not_configured()
    {
        var result = SchemaMapService.ResolveCultureCode(["fr-FR", "de-DE"], "en-GB", () => "en-US");

        Assert.Equal("fr-FR", result);
    }

    [Fact]
    public void Variant_content_culture_match_is_case_insensitive()
    {
        var result = SchemaMapService.ResolveCultureCode(["EN-gb"], "en-GB", () => "en-US");

        Assert.Equal("EN-gb", result);
    }

    [Fact]
    public void A_real_variant_culture_alongside_the_invariant_placeholder_wins()
    {
        // Defensive: if Umbraco ever reported both the "" placeholder and a real
        // culture together, the real one must still be picked.
        var result = SchemaMapService.ResolveCultureCode(["", "fr-FR"], "en-GB", () => "en-US");

        Assert.Equal("fr-FR", result);
    }

    [Fact]
    public void No_cultures_and_no_default_language_returns_null()
    {
        var result = SchemaMapService.ResolveCultureCode([], "en-GB", () => null);

        Assert.Null(result);
    }
}
