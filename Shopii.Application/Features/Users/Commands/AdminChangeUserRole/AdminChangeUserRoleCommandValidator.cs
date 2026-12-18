using FluentValidation;

namespace Shopii.Application.Features.Users.Commands.AdminChangeUserRole
{
    public class AdminChangeUserRoleCommandValidator
        : AbstractValidator<AdminChangeUserRoleCommand>
    {
        public AdminChangeUserRoleCommandValidator()
        {
            RuleFor(x => x.UserId)
                .NotEmpty();

            RuleFor(x => x.RoleId)
                .GreaterThan(0);
        }
    }
}
