namespace Shopii.Application.Common.Authorization;

/// <summary>
/// The single source of truth for what each role can do. API policies and
/// application-handler defense-in-depth checks are both built from this map.
/// </summary>
public static class RolePermissionMap
{
    private static readonly Dictionary<string, string[]> RolesByPermission =
        new(StringComparer.OrdinalIgnoreCase)
        {
            [Permissions.BrowseProducts] =
                [AppRoles.Customer, AppRoles.Admin, AppRoles.Manager, AppRoles.Support],

            [Permissions.ManageProducts] =
                [AppRoles.Admin, AppRoles.Manager],

            [Permissions.ManageUsers] =
                [AppRoles.Admin],

            [Permissions.AssignRoles] =
                [AppRoles.Admin],

            [Permissions.ViewAllOrders] =
                [AppRoles.Admin, AppRoles.Manager],

            [Permissions.ManageOrders] =
                [AppRoles.Admin, AppRoles.Manager],

            [Permissions.ManageOwnProfile] =
                [AppRoles.Customer, AppRoles.Admin, AppRoles.Manager, AppRoles.Support],

            [Permissions.ManageOwnCart] =
                [AppRoles.Customer, AppRoles.Admin, AppRoles.Manager, AppRoles.Support],

            [Permissions.PlaceOrders] =
                [AppRoles.Customer, AppRoles.Admin, AppRoles.Manager, AppRoles.Support],

            [Permissions.ViewOwnOrders] =
                [AppRoles.Customer, AppRoles.Admin, AppRoles.Manager, AppRoles.Support],
        };

    public static IReadOnlyList<string> GetRoles(string permission) =>
        RolesByPermission.TryGetValue(permission, out var roles)
            ? roles
            : [];

    public static IReadOnlyList<string> GetPermissions(string? roleTitle)
    {
        if (string.IsNullOrWhiteSpace(roleTitle))
        {
            return [];
        }

        return Permissions.All
            .Where(permission => GetRoles(permission).Contains(
                roleTitle,
                StringComparer.OrdinalIgnoreCase))
            .ToList();
    }
}
