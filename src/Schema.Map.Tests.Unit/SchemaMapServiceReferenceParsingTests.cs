using Schema.Map.Models;
using Schema.Map.Services;

namespace Schema.Map.Tests.Unit;

public class SchemaMapServiceReferenceParsingTests
{
    [Fact]
    public void IsReference_is_true_for_a_ref_prefixed_property_alias()
    {
        var mapping = new JsonLdPropertyMapping { PropertyAlias = "@ref:11111111-1111-1111-1111-111111111111:Organization" };

        Assert.True(SchemaMapService.IsReference(mapping));
    }

    [Theory]
    [InlineData("")]
    [InlineData("heroHeader")]
    [InlineData("@name")]
    public void IsReference_is_false_for_a_regular_or_built_in_property_alias(string alias)
    {
        var mapping = new JsonLdPropertyMapping { PropertyAlias = alias };

        Assert.False(SchemaMapService.IsReference(mapping));
    }

    [Fact]
    public void TryParseRef_parses_the_key_and_schema_type()
    {
        var key = Guid.NewGuid();

        var result = SchemaMapService.TryParseRef($"@ref:{key}:Organization", out var parsedKey, out var parsedType);

        Assert.True(result);
        Assert.Equal(key, parsedKey);
        Assert.Equal("Organization", parsedType);
    }

    [Fact]
    public void TryParseRef_parses_a_key_with_no_schema_type()
    {
        var key = Guid.NewGuid();

        var result = SchemaMapService.TryParseRef($"@ref:{key}", out var parsedKey, out var parsedType);

        Assert.True(result);
        Assert.Equal(key, parsedKey);
        Assert.Null(parsedType);
    }

    [Fact]
    public void TryParseRef_fails_for_a_non_guid_key()
    {
        var result = SchemaMapService.TryParseRef("@ref:not-a-guid:Organization", out _, out _);

        Assert.False(result);
    }
}
