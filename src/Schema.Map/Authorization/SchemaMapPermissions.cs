namespace Schema.Map.Authorization;

/// <summary>Permission verbs stored on user groups; must match <c>Client/src/permissions/constants.ts</c>.</summary>
public static class SchemaMapPermissions
{
    public const string EditDefaults = "Schema.Map.EditDefaults";

    public static class Policies
    {
        public const string EditDefaults = "SchemaMap.EditDefaults";
    }
}
