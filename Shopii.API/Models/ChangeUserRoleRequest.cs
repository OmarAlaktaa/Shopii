namespace Shopii.API.Models
{
    // Request body for PUT /api/admin/users/{id}/role.
    // The user id comes from the route only.
    public class ChangeUserRoleRequest
    {
        public int RoleId { get; set; }
    }
}
