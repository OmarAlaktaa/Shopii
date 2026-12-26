using FluentValidation;

namespace Shopii.Application.Features.Users.Commands.LoginWithGoogle
{
    public class LoginWithGoogleCommandValidator : AbstractValidator<LoginWithGoogleCommand>
    {
        public LoginWithGoogleCommandValidator()
        {
            RuleFor(x => x.IdToken).NotEmpty().MaximumLength(10000);
        }
    }
}
