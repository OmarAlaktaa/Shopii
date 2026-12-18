namespace Shopii.API.Models
{
    // Request body for PUT /api/admin/users/{userId}/role.
    // The target user id comes from the route only, so it is deliberately
    // not part of the body.
    public class ChangeUserRoleRequest
    {
        public int RoleId { get; set; }
    }
}
