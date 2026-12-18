using Shopii.Domain.Entities.Users;

namespace Shopii.Application.Features.Users.DTOs
{
    public static class UserMappingExtensions
    {
        public static UserDTO ToDTO(this User user)
        {
            var roleTitle = user.Role?.RoleTitle ?? string.Empty;

            return new UserDTO
            {
                UserId = user.UserId,
                Email = user.Email,
                RoleId = user.RoleId,
                RoleTitle = roleTitle,
                Permissions = GetPermissionsForRole(roleTitle),
                IsVerified = user.IsVerified,
                CreatedAt = user.CreatedAt,
                UpdatedAt = user.UpdatedAt
            };
        }

        private static IReadOnlyList<string> GetPermissionsForRole(string? roleTitle)
        {
            if (string.Equals(roleTitle, "Admin", StringComparison.OrdinalIgnoreCase))
            {
                return
                [
                    "ManageProducts",
                    "ManageUsers",
                    "AssignRoles",
                    "ViewAllOrders",
                    "ManageOrders",
                ];
            }

            if (string.Equals(roleTitle, "Manager", StringComparison.OrdinalIgnoreCase))
            {
                return
                [
                    "ManageProducts",
                    "ViewAllOrders",
                    "ManageOrders",
                ];
            }

            if (string.Equals(roleTitle, "Support", StringComparison.OrdinalIgnoreCase))
            {
                return
                [
                    "ViewAllOrders",
                ];
            }

            return Array.Empty<string>();
        }
    }
}
