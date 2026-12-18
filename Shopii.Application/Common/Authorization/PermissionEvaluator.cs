namespace Shopii.Application.Common.Authorization;

/// <summary>
/// Centralized permission check used by application handlers. Controllers use
/// the same role map when registering ASP.NET Core authorization policies.
/// </summary>
public static class PermissionEvaluator
{
    public static bool HasPermission(string? roleTitle, string permission) =>
        RolePermissionMap
            .GetRoles(permission)
            .Contains(roleTitle, StringComparer.OrdinalIgnoreCase);
}
