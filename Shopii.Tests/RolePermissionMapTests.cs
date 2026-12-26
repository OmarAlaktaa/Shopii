using Shopii.Application.Common.Authorization;
using Xunit;

namespace Shopii.Tests
{
    public class RolePermissionMapTests
    {
        [Theory]
        [InlineData("Admin")]
        [InlineData("Manager")]
        public void ManageProducts_IsAllowedForProductManagers(string role)
        {
            Assert.True(PermissionEvaluator.HasPermission(role, Permissions.ManageProducts));
        }

        [Theory]
        [InlineData("Customer")]
        [InlineData("Support")]
        [InlineData("Seller")]
        [InlineData(null)]
        public void ManageProducts_IsDeniedForEveryoneElse(string? role)
        {
            Assert.False(PermissionEvaluator.HasPermission(role, Permissions.ManageProducts));
        }

        [Fact]
        public void AssignRoles_IsAdminOnly()
        {
            Assert.Equal([AppRoles.Admin], RolePermissionMap.GetRoles(Permissions.AssignRoles));
        }

        [Fact]
        public void Customer_DoesNotReceivePrivilegedPermissions()
        {
            var permissions = RolePermissionMap.GetPermissions(AppRoles.Customer);

            Assert.DoesNotContain(Permissions.ManageProducts, permissions);
            Assert.DoesNotContain(Permissions.ManageUsers, permissions);
            Assert.DoesNotContain(Permissions.AssignRoles, permissions);
            Assert.DoesNotContain(Permissions.ViewAllOrders, permissions);
            Assert.DoesNotContain(Permissions.ManageOrders, permissions);
        }
    }
}
