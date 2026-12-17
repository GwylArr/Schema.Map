using Schema.Map.Models;
using Schema.Map.Services;

namespace Schema.Map.Tests.Unit;

public class SchemaMapServiceBuildSchemaTests
{
    [Theory]
    [InlineData("Article", typeof(ArticleSchema))]
    [InlineData("BlogPosting", typeof(BlogPostingSchema))]
    [InlineData("WebPage", typeof(WebPageSchema))]
    [InlineData("WebSite", typeof(WebSiteSchema))]
    [InlineData("NewsArticle", typeof(NewsArticleSchema))]
    [InlineData("Product", typeof(ProductSchema))]
    [InlineData("LocalBusiness", typeof(LocalBusinessSchema))]
    [InlineData("Event", typeof(EventSchema))]
    [InlineData("FAQPage", typeof(FaqPageSchema))]
    [InlineData("Recipe", typeof(RecipeSchema))]
    [InlineData("Review", typeof(ReviewSchema))]
    [InlineData("VideoObject", typeof(VideoObjectSchema))]
    [InlineData("Person", typeof(PersonPageSchema))]
    [InlineData("Organization", typeof(OrganizationPageSchema))]
    [InlineData("ContactPage", typeof(ContactPageSchema))]
    [InlineData("SearchResultsPage", typeof(SearchResultsPageSchema))]
    [InlineData("HowTo", typeof(HowToSchema))]
    public void Dispatches_each_known_schema_type_to_its_builder(string schemaType, Type expectedType)
    {
        var schema = SchemaMapService.BuildSchema(schemaType, []);

        Assert.NotNull(schema);
        Assert.IsType(expectedType, schema);
        Assert.Equal(schemaType, schema.Type);
    }

    [Theory]
    [InlineData("article")] // case-sensitive: the switch is on the exact string
    [InlineData("NotASchemaType")]
    [InlineData("")]
    public void Returns_null_for_an_unknown_schema_type(string schemaType)
    {
        var schema = SchemaMapService.BuildSchema(schemaType, []);

        Assert.Null(schema);
    }
}
