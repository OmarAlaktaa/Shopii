using Shopii.Application.Common.Authorization;

namespace Shopii.API.Authorization;

public static class AuthorizationPolicies
{
    public const string ManageProducts = Permissions.ManageProducts;
    public const string ManageUsers = Permissions.ManageUsers;
    public const string AssignRoles = Permissions.AssignRoles;
    public const string ViewAllOrders = Permissions.ViewAllOrders;
    public const string ManageOrders = Permissions.ManageOrders;
}
