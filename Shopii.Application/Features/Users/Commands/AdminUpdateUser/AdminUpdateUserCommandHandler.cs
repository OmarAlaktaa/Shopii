using MediatR;
using Shopii.Application.Common.Authorization;
using Shopii.Application.Features.Users.DTOs;
using Shopii.Application.Interfaces.Authentication;
using Shopii.Application.Interfaces.Persistence;
using Shopii.Application.Interfaces.Services;

namespace Shopii.Application.Features.Users.Commands.AdminUpdateUser
{
    public class AdminUpdateUserCommandHandler
        : IRequestHandler<AdminUpdateUserCommand, UserDTO>
    {
        private readonly IUserRepository _userRepository;
        private readonly IPasswordHasher _passwordHasher;
        private readonly ICurrentUserService _currentUserService;
        private readonly IRefreshTokenService? _refreshTokenService;

        public AdminUpdateUserCommandHandler(
            IUserRepository userRepository,
            IPasswordHasher passwordHasher,
            ICurrentUserService currentUserService,
            IRefreshTokenService? refreshTokenService = null)
        {
            _userRepository = userRepository;
            _passwordHasher = passwordHasher;
            _currentUserService = currentUserService;
            _refreshTokenService = refreshTokenService;
        }

        public AdminUpdateUserCommandHandler(
            IUserRepository userRepository,
            ICurrentUserService currentUserService,
            IPasswordHasher passwordHasher)
            : this(userRepository, passwordHasher, currentUserService, null)
        {
        }

        public AdminUpdateUserCommandHandler(
            ICurrentUserService currentUserService,
            IUserRepository userRepository,
            IPasswordHasher passwordHasher)
            : this(userRepository, passwordHasher, currentUserService, null)
        {
        }

        public AdminUpdateUserCommandHandler(
            ICurrentUserService currentUserService,
            IPasswordHasher passwordHasher,
            IUserRepository userRepository)
            : this(userRepository, passwordHasher, currentUserService, null)
        {
        }

        public AdminUpdateUserCommandHandler(
            IPasswordHasher passwordHasher,
            IUserRepository userRepository,
            ICurrentUserService currentUserService)
            : this(userRepository, passwordHasher, currentUserService, null)
        {
        }

        public AdminUpdateUserCommandHandler(
            IPasswordHasher passwordHasher,
            ICurrentUserService currentUserService,
            IUserRepository userRepository)
            : this(userRepository, passwordHasher, currentUserService, null)
        {
        }

        public async Task<UserDTO> Handle(
            AdminUpdateUserCommand request,
            CancellationToken cancellationToken)
        {
            // Defense in depth: the controller already requires the ManageUsers
            // policy, but the persisted role is re-checked so a just-demoted
            // admin's old token cannot keep updating accounts.
            var currentUserId = _currentUserService.UserId
                ?? throw new UnauthorizedException("A logged-in user is required.");

            var currentRoleTitle = await _userRepository.GetRoleTitleByIdAsync(
                currentUserId,
                cancellationToken);

            if (!PermissionEvaluator.HasPermission(
                    currentRoleTitle,
                    Permissions.ManageUsers))
            {
                throw new ForbiddenException(
                    "Only admins can update other users.");
            }

            var user = await _userRepository.GetByIdAsync(
                request.UserId,
                cancellationToken);

            if (user is null)
            {
                throw new NotFoundException(
                    $"User with id '{request.UserId}' was not found.");
            }

            // Only reject the new email when a live user already owns it.
            // Soft-deleted users released their address on delete, so they are
            // intentionally not considered here.
            if (!string.Equals(user.Email, request.Email, StringComparison.OrdinalIgnoreCase))
            {
                var existing = await _userRepository.GetByEmailAsync(
                    request.Email,
                    cancellationToken);

                if (existing is not null && existing.UserId != user.UserId)
                {
                    throw new ValidationException(
                        "User with this email already exists.");
                }
            }

            var passwordChanged = !string.IsNullOrWhiteSpace(request.Password);
            var deactivated = user.IsVerified && !request.IsVerified;

            user.Email = request.Email;
            user.IsVerified = request.IsVerified;

            if (passwordChanged)
            {
                user.Password = _passwordHasher.HashPassword(
                    request.Password!,
                    out string salt);
                user.Salt = salt;
            }

            user.UpdatedAt = DateTime.UtcNow;

            await _userRepository.UpdateAsync(user, cancellationToken);

            // Single-session security: revoke refresh sessions when credentials/state change.
            if (_refreshTokenService != null && (passwordChanged || deactivated))
            {
                var reason = deactivated ? "UserDeactivated" : "PasswordChangedByAdmin";
                await _refreshTokenService.RevokeActiveByUserIdAsync(
                    user.UserId,
                    reason,
                    cancellationToken);
            }

            // Reload so the DTO reflects persisted role metadata.
            var updated = await _userRepository.GetByIdAsync(user.UserId, cancellationToken);
            return (updated ?? user).ToDTO();
        }
    }
}
