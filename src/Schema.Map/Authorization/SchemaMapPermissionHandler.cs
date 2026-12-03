using Microsoft.AspNetCore.Authorization;
using Umbraco.Extensions;
using Umbraco.Cms.Core.Services;

namespace Schema.Map.Authorization;

public class SchemaMapPermissionRequirement(string permission) : IAuthorizationRequirement
{
    public string Permission { get; } = permission;
}

/// <summary>Succeeds for admins, or for users in a group that has the requirement's permission verb.</summary>
public class SchemaMapPermissionHandler(IUserService userService) : AuthorizationHandler<SchemaMapPermissionRequirement>
{
    protected override async Task HandleRequirementAsync(AuthorizationHandlerContext context, SchemaMapPermissionRequirement requirement)
    {
        var userKey = context.User.Identity?.GetUserKey() ?? Guid.Empty;
        if (userKey == Guid.Empty) return;

        var user = await userService.GetAsync(userKey);
        if (user is null) return;

        if (user.Groups.Any(g => g.Alias == Umbraco.Cms.Core.Constants.Security.AdminGroupAlias)
            || user.Groups.Any(g => g.Permissions.Contains(requirement.Permission)))
        {
            context.Succeed(requirement);
        }
    }
}
