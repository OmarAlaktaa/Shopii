using MediatR;
using Shopii.Application.Common.Authorization;
using Shopii.Application.Features.Users.DTOs;
using Shopii.Application.Interfaces.Authentication;
using Shopii.Application.Interfaces.Persistence;
using Shopii.Application.Interfaces.Services;

namespace Shopii.Application.Features.Users.Commands.AdminChangeUserRole
{
    public class AdminChangeUserRoleCommandHandler
        : IRequestHandler<AdminChangeUserRoleCommand, UserDTO>
    {
        private readonly IUserRepository _userRepository;
        private readonly IRoleRepository _roleRepository;
        private readonly ICurrentUserService _currentUserService;
        private readonly IRefreshTokenService? _refreshTokenService;

        public AdminChangeUserRoleCommandHandler(
            IUserRepository userRepository,
            IRoleRepository roleRepository,
            ICurrentUserService currentUserService,
            IRefreshTokenService? refreshTokenService = null)
        {
            _userRepository = userRepository;
            _roleRepository = roleRepository;
            _currentUserService = currentUserService;
            _refreshTokenService = refreshTokenService;
        }

        public async Task<UserDTO> Handle(
            AdminChangeUserRoleCommand request,
            CancellationToken cancellationToken)
        {
            var currentUserId = _currentUserService.UserId
                ?? throw new UnauthorizedException("A logged-in user is required.");

            // The controller enforces the AssignRoles policy from the JWT, but
            // role assignment is sensitive enough to re-check the persisted
            // role. This closes the window where a just-demoted admin's old
            // token still carries the Admin claim.
            var currentRoleTitle = await _userRepository.GetRoleTitleByIdAsync(
                currentUserId,
                cancellationToken);

            if (!PermissionEvaluator.HasPermission(
                    currentRoleTitle,
                    Permissions.AssignRoles))
            {
                throw new ForbiddenException("Only admins can change user roles.");
            }

            var target = await _userRepository.GetByIdAsync(
                request.UserId,
                cancellationToken);

            if (target is null)
            {
                throw new NotFoundException(
                    $"User with id '{request.UserId}' was not found.");
            }

            var newRole = await _roleRepository.GetByIdAsync(
                request.RoleId,
                cancellationToken);

            if (newRole is null)
            {
                throw new ValidationException(
                    $"Role with id '{request.RoleId}' does not exist.");
            }

            var targetRoleTitle = target.Role?.RoleTitle
                ?? await _userRepository.GetRoleTitleByIdAsync(
                    target.UserId,
                    cancellationToken);

            if (IsLastActiveAdmin(targetRoleTitle, newRole.RoleTitle))
            {
                var adminCount = await _userRepository.CountActiveByRoleTitleAsync(
                    AppRoles.Admin,
                    cancellationToken);

                if (adminCount <= 1)
                {
                    throw new ForbiddenException(
                        "The last active admin cannot be demoted.");
                }
            }

            target.RoleId = newRole.RoleId;
            target.Role = newRole;
            target.UpdatedAt = DateTime.UtcNow;

            await _userRepository.UpdateAsync(target, cancellationToken);

            if (_refreshTokenService != null)
            {
                await _refreshTokenService.RevokeActiveByUserIdAsync(
                    target.UserId,
                    "RoleChanged",
                    cancellationToken);
            }

            return target.ToDTO();
        }

        private static bool IsLastActiveAdmin(string? currentRoleTitle, string? newRoleTitle) =>
            string.Equals(currentRoleTitle, AppRoles.Admin, StringComparison.OrdinalIgnoreCase) &&
            !string.Equals(newRoleTitle, AppRoles.Admin, StringComparison.OrdinalIgnoreCase);
    }
}
