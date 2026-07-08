namespace Schema.Map;

public static class Constants
{
    public const string ApiName = "schemamap";

    public static class Routes
    {
        public const string MappingsGet  = "mappings/{documentUnique}";
        public const string MappingsSave = "mappings";
        public const string Render       = "render/{documentUnique}";
    }
}
