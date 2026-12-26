using MediatR;

namespace Shopii.Application.Features.Users.Commands.Logout
{
    public record LogoutCommand(string? RefreshToken) : IRequest;
}
