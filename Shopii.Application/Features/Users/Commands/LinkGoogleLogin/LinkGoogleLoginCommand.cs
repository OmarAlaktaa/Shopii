using MediatR;

namespace Shopii.Application.Features.Users.Commands.LinkGoogleLogin
{
    public record LinkGoogleLoginCommand(string IdToken) : IRequest<bool>;
}
