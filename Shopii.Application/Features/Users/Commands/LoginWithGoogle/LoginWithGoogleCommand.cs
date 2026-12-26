using MediatR;
using Shopii.Application.Features.Users.DTOs;

namespace Shopii.Application.Features.Users.Commands.LoginWithGoogle
{
    public record LoginWithGoogleCommand(string IdToken) : IRequest<AuthSessionResult>;
}
