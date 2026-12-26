using MediatR;
using Microsoft.Extensions.Logging;
using Shopii.Application.Common.Auditing;
using Shopii.Application.Common.Exceptions;
using Shopii.Application.Interfaces.Authentication;
using Shopii.Application.Interfaces.Persistence;
using Shopii.Application.Interfaces.Services;
using Shopii.Domain.Entities.Users;

namespace Shopii.Application.Features.Users.Commands.LinkGoogleLogin
{
    public class LinkGoogleLoginCommandHandler : IRequestHandler<LinkGoogleLoginCommand, bool>
    {
        private const string ProviderName = "Google";

        private readonly IGoogleIdTokenVerifier _verifier;
        private readonly IUserExternalLoginRepository _externalLoginRepository;
        private readonly IUserRepository _userRepository;
        private readonly ICurrentUserService _currentUserService;
        private readonly IAuditLogger _auditLogger;
        private readonly ILogger<LinkGoogleLoginCommandHandler> _logger;

        public LinkGoogleLoginCommandHandler(
            IGoogleIdTokenVerifier verifier,
            IUserExternalLoginRepository externalLoginRepository,
            IUserRepository userRepository,
            ICurrentUserService currentUserService,
            IAuditLogger auditLogger,
            ILogger<LinkGoogleLoginCommandHandler> logger)
        {
            _verifier = verifier;
            _externalLoginRepository = externalLoginRepository;
            _userRepository = userRepository;
            _currentUserService = currentUserService;
            _auditLogger = auditLogger;
            _logger = logger;
        }

        public async Task<bool> Handle(LinkGoogleLoginCommand request, CancellationToken cancellationToken)
        {
            var currentUserId = _currentUserService.UserId
                ?? throw new UnauthorizedException("A logged-in user is required.");

            var user = await _userRepository.GetByIdAsync(currentUserId, cancellationToken)
                ?? throw new UnauthorizedException("Account is not available.");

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
                    EntityId: user.UserId,
                    ActorUserId: user.UserId,
                    Details: AuditDetails.Create(("Provider", ProviderName), ("Reason", "InvalidCredential"))),
                    cancellationToken);
                throw;
            }

            if (!string.Equals(payload.Email, user.Email, StringComparison.OrdinalIgnoreCase))
            {
                await _auditLogger.LogAsync(new AuditEvent(
                    AuditAction.ExternalLoginRejected,
                    AuditEntityTypes.User,
                    user.UserId,
                    ActorUserId: user.UserId,
                    Details: AuditDetails.Create(("Provider", ProviderName), ("Reason", "EmailMismatch"))),
                    cancellationToken);

                throw new ValidationException(
                    "The Google account email must match the email of your signed-in account.");
            }

            var existingBySubject = await _externalLoginRepository.GetByProviderUserIdAsync(
                ProviderName,
                payload.Subject,
                cancellationToken);

            if (existingBySubject is not null)
            {
                if (string.Equals(existingBySubject.UserId, currentUserId, StringComparison.Ordinal))
                {
                    // Idempotent: this Google identity is already linked to the current user.
                    return true;
                }

                await _auditLogger.LogAsync(new AuditEvent(
                    AuditAction.ExternalLoginRejected,
                    AuditEntityTypes.User,
                    user.UserId,
                    ActorUserId: user.UserId,
                    Details: AuditDetails.Create(("Provider", ProviderName), ("Reason", "SubjectAlreadyLinked"))),
                    cancellationToken);

                throw new ConflictException(
                    "This Google account is already linked to another user.",
                    "GoogleAccountAlreadyLinked");
            }

            var existingForUser = await _externalLoginRepository.GetByUserIdAsync(user.UserId, cancellationToken);
            if (existingForUser.Any(x => string.Equals(x.Provider, ProviderName, StringComparison.OrdinalIgnoreCase)))
            {
                await _auditLogger.LogAsync(new AuditEvent(
                    AuditAction.ExternalLoginRejected,
                    AuditEntityTypes.User,
                    user.UserId,
                    ActorUserId: user.UserId,
                    Details: AuditDetails.Create(("Provider", ProviderName), ("Reason", "AlreadyLinked"))),
                    cancellationToken);

                throw new ConflictException(
                    "A Google account is already linked to this user.",
                    "GoogleAlreadyLinked");
            }

            await _externalLoginRepository.AddAsync(new UserExternalLogin
            {
                ExternalLoginId = Guid.NewGuid().ToString(),
                UserId = user.UserId,
                Provider = ProviderName,
                ProviderUserId = payload.Subject,
                CreatedAt = DateTime.UtcNow
            }, cancellationToken);

            await _externalLoginRepository.SaveChangesAsync(cancellationToken);

            await _auditLogger.LogAsync(new AuditEvent(
                AuditAction.ExternalLoginLinked,
                AuditEntityTypes.User,
                user.UserId,
                ActorUserId: user.UserId,
                Details: AuditDetails.Create(("Provider", ProviderName))),
                cancellationToken);

            _logger.LogInformation("Google account linked. Provider={Provider}", ProviderName);

            return true;
        }
    }
}
