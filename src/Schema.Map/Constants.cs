namespace Schema.Map;

public static class Constants
{
    public const string ApiName = "schemamap";

    public static class Routes
    {
        public const string MappingsGet        = "mappings/{documentUnique}";
        public const string MappingsSave       = "mappings";
        public const string Render             = "render/{documentUnique}";
        public const string DoctypeDefaultsGet = "doctype-defaults/{contentTypeAlias}";
        public const string DoctypeDefaultsList = "doctype-defaults";
        public const string DoctypeDefaultsSave = "doctype-defaults";
        public const string DoctypeDefaultsDelete = "doctype-defaults/{contentTypeAlias}";
    }
}
