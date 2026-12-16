using Schema.Map.Services;

namespace Schema.Map.Tests.Unit;

public class SchemaMapServiceTextHelpersTests
{
    [Theory]
    [InlineData(null, "")]
    [InlineData("", "")]
    [InlineData("   ", "")]
    [InlineData("plain text", "plain text")]
    [InlineData("<p>Hello <strong>world</strong></p>", "Hello world")]
    [InlineData("<p>Line one</p><p>Line two</p>", "Line one Line two")]
    [InlineData("Tom &amp; Jerry", "Tom & Jerry")]
    [InlineData("  <p> too   many   spaces </p>  ", "too many spaces")]
    public void PlainTextFromHtml_strips_tags_decodes_entities_and_collapses_whitespace(string? markup, string expected)
    {
        var result = SchemaMapService.PlainTextFromHtml(markup);

        Assert.Equal(expected, result);
    }

    [Theory]
    [InlineData("grid/elementType/inner", true, "grid", "elementType", "inner")]
    [InlineData("a/b/c", true, "a", "b", "c")]
    [InlineData("missing-separators", false, "", "", "")]
    [InlineData("only/two", false, "", "", "")]
    [InlineData("too/many/parts/here", false, "", "", "")]
    [InlineData("grid//inner", false, "", "", "")]
    [InlineData("/elementType/inner", false, "", "", "")]
    public void TryParseBlockPath_parses_exactly_three_non_empty_segments(
        string alias, bool expectedResult, string expectedGrid, string expectedElementType, string expectedInner)
    {
        var result = SchemaMapService.TryParseBlockPath(alias, out var gridAlias, out var elementTypeAlias, out var innerAlias);

        Assert.Equal(expectedResult, result);
        Assert.Equal(expectedGrid, gridAlias);
        Assert.Equal(expectedElementType, elementTypeAlias);
        Assert.Equal(expectedInner, innerAlias);
    }
}
