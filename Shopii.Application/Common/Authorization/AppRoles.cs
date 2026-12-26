namespace Shopii.Application.Common.Authorization;

/// <summary>
/// Canonical role titles stored in <c>User_Roles.Title</c> and embedded in JWTs.
/// </summary>
public static class AppRoles
{
    public const string Customer = "Customer";
    public const string Admin = "Admin";
    public const string Manager = "Manager";
    public const string Support = "Support";
}
