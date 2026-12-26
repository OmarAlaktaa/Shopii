using MediatR;
using Shopii.Application.Features.Users.DTOs;

namespace Shopii.Application.Features.Users.Commands.LoginUser
{
    public class LoginUserCommand : IRequest<AuthSessionResult> // Returns access token; refresh token is set as HttpOnly cookie.
    {
        public string Email { get; set; } = null!;
        public string Password { get; set; } = null!;
    }
}
