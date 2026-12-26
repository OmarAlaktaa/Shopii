using MediatR;
using Shopii.Application.Features.Users.DTOs;
using Shopii.Application.Interfaces.Authentication;
using Shopii.Application.Interfaces.Persistence;
using Shopii.Application.Interfaces.Services;

namespace Shopii.Application.Features.Users.Commands.ChangeUserRole
{
    public class ChangeUserRoleCommandHandler
        : IRequestHandler<ChangeUserRoleCommand, UserDTO>
    {
        private readonly IUserRepository _userRepository;
        private readonly IRoleRepository _roleRepository;
        private readonly ICurrentUserService _currentUserService;
        private readonly IRefreshTokenService? _refreshTokenService;

        public ChangeUserRoleCommandHandler(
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
            ChangeUserRoleCommand request,
            CancellationToken cancellationToken)
        {
            // Defense in depth: the controller already requires the "Admin"
            // policy, but the rule is enforced here too.
            var currentUserId = _currentUserService.UserId
                ?? throw new UnauthorizedException("A logged-in user is required.");

            if (!_currentUserService.IsAdmin)
            {
                throw new UnauthorizedException(
                    "Only admins can change user roles.");
            }

            if (string.Equals(currentUserId, request.UserId, StringComparison.Ordinal))
            {
                throw new ForbiddenException(
                    "Admins cannot change their own role.");
            }

            var user = await _userRepository.GetByIdAsync(
                request.UserId,
                cancellationToken);

            if (user is null)
            {
                throw new NotFoundException(
                    $"User with id '{request.UserId}' was not found.");
            }

            var role = await _roleRepository.GetByIdAsync(
                request.RoleId,
                cancellationToken);

            if (role is null)
            {
                throw new ValidationException(
                    $"Role with id '{request.RoleId}' was not found.");
            }

            user.RoleId = role.RoleId;
            user.Role = role;
            user.UpdatedAt = DateTime.UtcNow;

            await _userRepository.UpdateAsync(user, cancellationToken);

            if (_refreshTokenService != null)
            {
                await _refreshTokenService.RevokeActiveByUserIdAsync(user.UserId, "RoleChanged", cancellationToken);
            }

            // Reload so the DTO reflects the persisted role (including its title
            // and permissions).
            var updated = await _userRepository.GetByIdAsync(user.UserId, cancellationToken);
            return (updated ?? user).ToDTO();
        }
    }
}
