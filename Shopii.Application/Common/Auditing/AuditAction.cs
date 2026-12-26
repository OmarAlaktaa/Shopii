namespace Shopii.Application.Common.Auditing;

/// <summary>
/// Stable action names stored in <c>AuditLogs.Action</c>. The persisted value is
/// the enum member name, never the numeric value.
/// </summary>
public enum AuditAction
{
    // Authentication
    UserRegistered,
    LoginSucceeded,
    LoginFailed,
    LoginRejected,
    RefreshTokenRotated,
    RefreshFailed,
    RefreshReuseDetected,
    Logout,
    ExternalLoginSucceeded,
    ExternalLoginFailed,
    ExternalLoginRejected,
    ExternalLoginLinked,

    // Users
    UsersListViewed,
    UserProfileViewed,
    UserUpdated,
    UserRoleChanged,
    OwnProfileUpdated,
    UserDeleted,

    // Orders
    OrdersListViewed,
    OrderViewed,
    OrderCreated,
    OrderUpdated,
    OrderStatusChanged,
    OrderArchived,

    // Products
    ProductCreated,
    ProductUpdated,
    ProductDeleted,
}
