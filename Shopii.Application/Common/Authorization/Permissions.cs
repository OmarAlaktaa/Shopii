namespace Shopii.Application.Common.Authorization;

/// <summary>
/// Code-defined permissions. These are deliberately not persisted: roles are
/// database-backed, while the role-to-permission mapping lives in
/// <see cref="RolePermissionMap"/>.
/// </summary>
public static class Permissions
{
    public const string BrowseProducts = "BrowseProducts";
    public const string ManageProducts = "ManageProducts";
    public const string ManageUsers = "ManageUsers";
    public const string AssignRoles = "AssignRoles";
    public const string ViewAllOrders = "ViewAllOrders";
    public const string ManageOrders = "ManageOrders";
    public const string ManageOwnProfile = "ManageOwnProfile";
    public const string ManageOwnCart = "ManageOwnCart";
    public const string PlaceOrders = "PlaceOrders";
    public const string ViewOwnOrders = "ViewOwnOrders";

    public static readonly string[] All =
    [
        BrowseProducts,
        ManageProducts,
        ManageUsers,
        AssignRoles,
        ViewAllOrders,
        ManageOrders,
        ManageOwnProfile,
        ManageOwnCart,
        PlaceOrders,
        ViewOwnOrders
    ];
}
