using FluentValidation;

namespace Shopii.Application.Features.Users.Commands.ChangeUserRole
{
    public class ChangeUserRoleCommandValidator
        : AbstractValidator<ChangeUserRoleCommand>
    {
        public ChangeUserRoleCommandValidator()
        {
            RuleFor(x => x.UserId)
                .NotEmpty();

            RuleFor(x => x.RoleId)
                .GreaterThan(0);
        }
    }
}
