using Shopii.Application.Common.Authorization;
using Shopii.Domain.Entities.Users;

namespace Shopii.Application.Features.Users.DTOs
{
    public static class UserMappingExtensions
    {
        public static UserDTO ToDTO(this User user)
        {
            var roleTitle = user.Role?.RoleTitle;

            return new UserDTO
            {
                UserId = user.UserId,
                Email = user.Email,
                RoleId = user.RoleId,
                RoleTitle = roleTitle,
                Permissions = RolePermissionMap.GetPermissions(roleTitle),
                IsVerified = user.IsVerified,
                CreatedAt = user.CreatedAt,
                UpdatedAt = user.UpdatedAt
            };
        }
    }
}
