using MediatR;
using Shopii.Application.Features.Users.DTOs;

namespace Shopii.Application.Features.Users.Commands.ChangeUserRole
{
    public class ChangeUserRoleCommand : IRequest<UserDTO>
    {
        public string UserId { get; set; } = null!;
        public int RoleId { get; set; }
    }
}
