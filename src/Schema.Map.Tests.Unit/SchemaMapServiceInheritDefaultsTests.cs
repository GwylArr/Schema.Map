using Schema.Map.Models;
using Schema.Map.Services;

namespace Schema.Map.Tests.Unit;

public class SchemaMapServiceInheritDefaultsTests
{
    private static JsonLdPropertyMapping Mapping(string term, string alias) => new() { JsonLdTerm = term, PropertyAlias = alias };

    [Fact]
    public void A_page_schema_with_no_matching_default_is_returned_unchanged()
    {
        var page = new List<JsonLdSchemaEntry>
        {
            new() { Id = "1", SchemaType = "Article", Mappings = [Mapping("headline", "heroHeader")] },
        };
        var defaults = new List<JsonLdSchemaEntry>
        {
            new() { Id = "d1", SchemaType = "Product", Mappings = [Mapping("name", "productName")] },
        };

        var result = SchemaMapService.InheritDefaults(page, defaults);

        var entry = Assert.Single(result);
        Assert.Equal("Article", entry.SchemaType);
        var m = Assert.Single(entry.Mappings);
        Assert.Equal("heroHeader", m.PropertyAlias);
    }

    [Fact]
    public void A_page_mapping_overrides_the_same_term_from_the_default()
    {
        var page = new List<JsonLdSchemaEntry>
        {
            new() { Id = "1", SchemaType = "Article", Mappings = [Mapping("headline", "pageHeader")] },
        };
        var defaults = new List<JsonLdSchemaEntry>
        {
            new() { Id = "d1", SchemaType = "Article", Mappings = [Mapping("headline", "defaultHeader")] },
        };

        var result = SchemaMapService.InheritDefaults(page, defaults);

        var entry = Assert.Single(result);
        var m = Assert.Single(entry.Mappings);
        Assert.Equal("headline", m.JsonLdTerm);
        Assert.Equal("pageHeader", m.PropertyAlias);
    }

    [Fact]
    public void Terms_only_set_on_the_default_are_inherited_alongside_the_page_s_own()
    {
        var page = new List<JsonLdSchemaEntry>
        {
            new() { Id = "1", SchemaType = "Article", Mappings = [Mapping("headline", "pageHeader")] },
        };
        var defaults = new List<JsonLdSchemaEntry>
        {
            new()
            {
                Id = "d1",
                SchemaType = "Article",
                Mappings = [Mapping("headline", "defaultHeader"), Mapping("author.name", "defaultAuthor")],
            },
        };

        var result = SchemaMapService.InheritDefaults(page, defaults);

        var entry = Assert.Single(result);
        Assert.Equal(2, entry.Mappings.Count);
        Assert.Contains(entry.Mappings, m => m.JsonLdTerm == "headline" && m.PropertyAlias == "pageHeader");
        Assert.Contains(entry.Mappings, m => m.JsonLdTerm == "author.name" && m.PropertyAlias == "defaultAuthor");
    }

    [Fact]
    public void A_page_mapping_with_an_empty_alias_does_not_block_inheriting_the_default_s_value()
    {
        // Only a term with a real value on the page "overrides" the default — an empty-alias row
        // (e.g. a newly-added, not-yet-filled-in row) shouldn't suppress the inherited default.
        var page = new List<JsonLdSchemaEntry>
        {
            new() { Id = "1", SchemaType = "Article", Mappings = [Mapping("headline", "")] },
        };
        var defaults = new List<JsonLdSchemaEntry>
        {
            new() { Id = "d1", SchemaType = "Article", Mappings = [Mapping("headline", "defaultHeader")] },
        };

        var result = SchemaMapService.InheritDefaults(page, defaults);

        var entry = Assert.Single(result);
        Assert.Equal(2, entry.Mappings.Count);
        Assert.Contains(entry.Mappings, m => m.JsonLdTerm == "headline" && m.PropertyAlias == "defaultHeader");
        Assert.Contains(entry.Mappings, m => m.JsonLdTerm == "headline" && m.PropertyAlias == "");
    }

    [Fact]
    public void A_cleared_term_blocks_inheriting_the_default_s_value()
    {
        var page = new List<JsonLdSchemaEntry>
        {
            new() { Id = "1", SchemaType = "Article", Mappings = [Mapping("headline", SchemaMapService.BuiltInNone)] },
        };
        var defaults = new List<JsonLdSchemaEntry>
        {
            new() { Id = "d1", SchemaType = "Article", Mappings = [Mapping("headline", "defaultHeader")] },
        };

        var result = SchemaMapService.InheritDefaults(page, defaults);

        var entry = Assert.Single(result);
        Assert.DoesNotContain(entry.Mappings, m => m.PropertyAlias == "defaultHeader");
        Assert.Contains(entry.Mappings, m => m.JsonLdTerm == "headline" && m.PropertyAlias == SchemaMapService.BuiltInNone);
    }

    [Fact]
    public void Each_default_is_matched_to_at_most_one_page_entry_of_the_same_type()
    {
        var page = new List<JsonLdSchemaEntry>
        {
            new() { Id = "1", SchemaType = "Article", Mappings = [] },
            new() { Id = "2", SchemaType = "Article", Mappings = [] },
        };
        var defaults = new List<JsonLdSchemaEntry>
        {
            new() { Id = "d1", SchemaType = "Article", Mappings = [Mapping("headline", "defaultHeader")] },
        };

        var result = SchemaMapService.InheritDefaults(page, defaults);

        Assert.Equal(2, result.Count);
        Assert.Contains(result[0].Mappings, m => m.PropertyAlias == "defaultHeader");
        Assert.Empty(result[1].Mappings);
    }
}
