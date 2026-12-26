using FluentValidation;

namespace Shopii.Application.Features.Users.Commands.LinkGoogleLogin
{
    public class LinkGoogleLoginCommandValidator : AbstractValidator<LinkGoogleLoginCommand>
    {
        public LinkGoogleLoginCommandValidator()
        {
            RuleFor(x => x.IdToken).NotEmpty().MaximumLength(10000);
        }
    }
}
