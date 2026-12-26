using MediatR;
using Shopii.Application.Common.Auditing;
using Shopii.Application.Common.Exceptions;
using Shopii.Application.Common.Logging;
using Shopii.Application.Features.Users.DTOs;
using Shopii.Application.Interfaces.Authentication;
using Shopii.Application.Interfaces.Persistence;
using Shopii.Application.Interfaces.Services;
using Shopii.Domain.Entities.Users;
using Microsoft.Extensions.Logging;

namespace Shopii.Application.Features.Users.Commands.LoginWithGoogle
{
    public class LoginWithGoogleCommandHandler : IRequestHandler<LoginWithGoogleCommand, AuthSessionResult>
    {
        private const string ProviderName = "Google";

        private readonly IGoogleIdTokenVerifier _verifier;
        private readonly IUserExternalLoginRepository _externalLoginRepository;
        private readonly IUserRepository _userRepository;
        private readonly IRoleRepository _roleRepository;
        private readonly IPasswordHasher _passwordHasher;
        private readonly ITokenService _tokenService;
        private readonly IRefreshTokenService _refreshTokenService;
        private readonly IAuditLogger _auditLogger;
        private readonly ILogger<LoginWithGoogleCommandHandler> _logger;

        public LoginWithGoogleCommandHandler(
            IGoogleIdTokenVerifier verifier,
            IUserExternalLoginRepository externalLoginRepository,
            IUserRepository userRepository,
            IRoleRepository roleRepository,
            IPasswordHasher passwordHasher,
            ITokenService tokenService,
            IRefreshTokenService refreshTokenService,
            IAuditLogger auditLogger,
            ILogger<LoginWithGoogleCommandHandler> logger)
        {
            _verifier = verifier;
            _externalLoginRepository = externalLoginRepository;
            _userRepository = userRepository;
            _roleRepository = roleRepository;
            _passwordHasher = passwordHasher;
            _tokenService = tokenService;
            _refreshTokenService = refreshTokenService;
            _auditLogger = auditLogger;
            _logger = logger;
        }

        public async Task<AuthSessionResult> Handle(LoginWithGoogleCommand request, CancellationToken cancellationToken)
        {
            GoogleIdTokenPayload payload;
            try
            {
                payload = await _verifier.VerifyAsync(request.IdToken, cancellationToken);
            }
            catch (UnauthorizedException)
            {
                await _auditLogger.LogAsync(new AuditEvent(
                    AuditAction.ExternalLoginFailed,
                    AuditEntityTypes.User,
                    EntityId: null,
                    ActorUserId: null,
                    Details: AuditDetails.Create(("Provider", ProviderName), ("Reason", "InvalidCredential"))),
                    cancellationToken);
                throw;
            }

            var externalLogin = await _externalLoginRepository.GetByProviderUserIdAsync(
                ProviderName,
                payload.Subject,
                cancellationToken);

            if (externalLogin != null)
            {
                var linkedUser = externalLogin.User ?? await _userRepository.GetByIdAsync(externalLogin.UserId, cancellationToken);
                if (linkedUser == null || !linkedUser.IsVerified)
                {
                    await _auditLogger.LogAsync(new AuditEvent(
                        AuditAction.ExternalLoginRejected,
                        AuditEntityTypes.User,
                        EntityId: linkedUser?.UserId,
                        ActorUserId: linkedUser?.UserId,
                        Details: AuditDetails.Create(("Provider", ProviderName), ("Reason", linkedUser == null ? "UserMissing" : "NotVerified"))),
                        cancellationToken);
                    throw new UnauthorizedException("Account is not available.");
                }

                linkedUser.LastLogin = DateTime.UtcNow;
                await _userRepository.UpdateAsync(linkedUser, cancellationToken);

                var access = _tokenService.GenerateAccessToken(linkedUser);
                var refresh = await _refreshTokenService.IssueAsync(linkedUser, cancellationToken);

                await _auditLogger.LogAsync(new AuditEvent(
                    AuditAction.ExternalLoginSucceeded,
                    AuditEntityTypes.User,
                    linkedUser.UserId,
                    ActorUserId: linkedUser.UserId,
                    Details: AuditDetails.Create(("Provider", ProviderName), ("Mode", "ExistingLink"))),
                    cancellationToken);

                return new AuthSessionResult(access.Token, access.ExpiresAtUtc, refresh.RefreshToken, refresh.ExpiresAtUtc);
            }

            var emailIsTaken = await _userRepository.AnyActiveByEmailAsync(payload.Email, cancellationToken);
            if (emailIsTaken)
            {
                await _auditLogger.LogAsync(new AuditEvent(
                    AuditAction.ExternalLoginRejected,
                    AuditEntityTypes.User,
                    EntityId: null,
                    ActorUserId: null,
                    Details: AuditDetails.Create(("Provider", ProviderName), ("Reason", "LinkRequired"))),
                    cancellationToken);

                throw new ConflictException(
                    "An account with this email already exists. Sign in with your password, then link Google from your account.",
                    "LinkRequired");
            }

            var customerRole = await _roleRepository.GetByTitleAsync("Customer", cancellationToken);
            if (customerRole is null)
                throw new NotFoundException("Role 'Customer' was not found.");

            // Google-only account: create unusable random password/salt (never used for login).
            var randomSecret = Guid.NewGuid().ToString("N") + Guid.NewGuid().ToString("N");
            var hashedPassword = _passwordHasher.HashPassword(randomSecret, out var salt);

            var user = new User
            {
                UserId = Guid.NewGuid().ToString(),
                Email = payload.Email,
                Password = hashedPassword,
                Salt = salt,
                RoleId = customerRole.RoleId,
                Role = customerRole,
                IsVerified = true, // J.2A: Google email_verified == true
                CreatedAt = DateTime.UtcNow,
                LastLogin = DateTime.UtcNow
            };

            var link = new UserExternalLogin
            {
                ExternalLoginId = Guid.NewGuid().ToString(),
                UserId = user.UserId,
                Provider = ProviderName,
                ProviderUserId = payload.Subject,
                CreatedAt = DateTime.UtcNow
            };

            // Persist the user and external login atomically so a failed link
            // cannot leave an orphan account behind.
            await _externalLoginRepository.AddWithNewUserAsync(user, link, cancellationToken);

            var accessToken = _tokenService.GenerateAccessToken(user);
            var refreshToken = await _refreshTokenService.IssueAsync(user, cancellationToken);

            await _auditLogger.LogAsync(new AuditEvent(
                AuditAction.UserRegistered,
                AuditEntityTypes.User,
                user.UserId,
                ActorUserId: user.UserId,
                Details: AuditDetails.Create(("Provider", ProviderName))),
                cancellationToken);

            await _auditLogger.LogAsync(new AuditEvent(
                AuditAction.ExternalLoginSucceeded,
                AuditEntityTypes.User,
                user.UserId,
                ActorUserId: user.UserId,
                Details: AuditDetails.Create(("Provider", ProviderName), ("Mode", "Created"))),
                cancellationToken);

            _logger.LogInformation("Google user created and signed in. Provider={Provider}", ProviderName);

            return new AuthSessionResult(accessToken.Token, accessToken.ExpiresAtUtc, refreshToken.RefreshToken, refreshToken.ExpiresAtUtc);
        }
    }
}
