using MediatR;
using Shopii.Application.Features.Users.DTOs;

namespace Shopii.Application.Features.Users.Commands.RefreshSession
{
    public record RefreshSessionCommand(string RefreshToken) : IRequest<AuthSessionResult>;
}
