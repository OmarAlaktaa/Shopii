using MediatR;
using Shopii.Application.Common.Authorization;
using Shopii.Application.Interfaces.Authentication;
using Shopii.Application.Interfaces.Persistence;
using Shopii.Application.Interfaces.Services;

namespace Shopii.Application.Features.Users.Commands.DeleteUser
{
    public class DeleteUserCommandHandler
        : IRequestHandler<DeleteUserCommand, bool>
    {
        private readonly IUserRepository _userRepository;
        private readonly ICurrentUserService _currentUserService;
        private readonly IRefreshTokenService? _refreshTokenService;

        public DeleteUserCommandHandler(
            IUserRepository userRepository,
            ICurrentUserService currentUserService,
            IRefreshTokenService? refreshTokenService = null)
        {
            _userRepository = userRepository;
            _currentUserService = currentUserService;
            _refreshTokenService = refreshTokenService;
        }

        public DeleteUserCommandHandler(
            ICurrentUserService currentUserService,
            IUserRepository userRepository)
            : this(userRepository, currentUserService)
        {
        }

        public async Task<bool> Handle(
            DeleteUserCommand request,
            CancellationToken cancellationToken)
        {
            // The authenticated identity is the single source of truth for
            // who is performing the deletion. Never trust a caller-supplied id.
            var currentUserId = _currentUserService.UserId
                ?? throw new UnauthorizedException(
                    "A logged-in user is required.");

            var targetUserId = request.UserId;

            var isSelf = string.Equals(
                currentUserId, targetUserId, StringComparison.Ordinal);

            if (!isSelf)
            {
                var currentRoleTitle = await _userRepository.GetRoleTitleByIdAsync(
                    currentUserId,
                    cancellationToken);

                if (!PermissionEvaluator.HasPermission(
                        currentRoleTitle,
                        Permissions.ManageUsers))
                {
                    throw new ForbiddenException(
                        "You are not allowed to delete this user.");
                }
            }

            var targetRoleTitle = await _userRepository.GetRoleTitleByIdAsync(
                targetUserId,
                cancellationToken);

            if (string.Equals(
                    targetRoleTitle,
                    AppRoles.Admin,
                    StringComparison.OrdinalIgnoreCase))
            {
                var adminCount = await _userRepository.CountActiveByRoleTitleAsync(
                    AppRoles.Admin,
                    cancellationToken);

                if (adminCount <= 1)
                {
                    throw new ForbiddenException(
                        "The last active admin cannot be deleted.");
                }
            }

            var deleted = await _userRepository.DeleteAsync(
                targetUserId,
                cancellationToken);

            if (!deleted)
            {
                throw new NotFoundException(
                    $"User with id '{targetUserId}' was not found.");
            }

            if (_refreshTokenService != null)
            {
                await _refreshTokenService.RevokeActiveByUserIdAsync(targetUserId, "UserDeleted", cancellationToken);
            }

            return true;
        }
    }
}