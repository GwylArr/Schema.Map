using Schema.Map.Services;

namespace Schema.Map.Tests.Unit;

/// <summary>
/// Regression coverage for Image Cropper properties mapped directly to an "image"/"logo" term (rather than via a
/// Media Picker): their value is a site-relative <c>Src</c> path with no host of its own, which used to be emitted
/// verbatim (via the untyped <c>ToString()</c> fallback) instead of being resolved to an absolute URL.
/// </summary>
public class SchemaMapServiceAbsoluteMediaUrlTests
{
    [Fact]
    public void Combines_the_page_url_with_a_relative_media_path()
    {
        var result = SchemaMapService.AbsoluteMediaUrl("https://example.com/about-us/", "/media/xyz/photo.jpg");

        Assert.Equal("https://example.com/media/xyz/photo.jpg", result);
    }

    [Fact]
    public void Returns_an_already_absolute_path_unchanged()
    {
        var result = SchemaMapService.AbsoluteMediaUrl("https://example.com/about-us/", "https://cdn.example.com/photo.jpg");

        Assert.Equal("https://cdn.example.com/photo.jpg", result);
    }

    [Fact]
    public void Returns_null_without_a_relative_path()
    {
        Assert.Null(SchemaMapService.AbsoluteMediaUrl("https://example.com/about-us/", null));
        Assert.Null(SchemaMapService.AbsoluteMediaUrl("https://example.com/about-us/", ""));
    }

    [Fact]
    public void Returns_null_when_the_page_has_no_routable_url()
    {
        var result = SchemaMapService.AbsoluteMediaUrl(null, "/media/xyz/photo.jpg");

        Assert.Null(result);
    }
}
