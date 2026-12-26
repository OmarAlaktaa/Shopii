using MediatR;
using Shopii.Application.Common.Auditing;
using Shopii.Application.Features.Users.DTOs;
using Shopii.Application.Interfaces.Authentication;
using Shopii.Application.Interfaces.Services;
using Shopii.Application.Common.Exceptions;

namespace Shopii.Application.Features.Users.Commands.RefreshSession
{
    public class RefreshSessionCommandHandler : IRequestHandler<RefreshSessionCommand, AuthSessionResult>
    {
        private readonly IRefreshTokenService _refreshTokenService;
        private readonly ITokenService _tokenService;
        private readonly IAuditLogger _auditLogger;

        public RefreshSessionCommandHandler(
            IRefreshTokenService refreshTokenService,
            ITokenService tokenService,
            IAuditLogger auditLogger)
        {
            _refreshTokenService = refreshTokenService;
            _tokenService = tokenService;
            _auditLogger = auditLogger;
        }

        public async Task<AuthSessionResult> Handle(RefreshSessionCommand request, CancellationToken cancellationToken)
        {
            try
            {
                var rotated = await _refreshTokenService.RotateAsync(request.RefreshToken, cancellationToken);
                var accessToken = _tokenService.GenerateAccessToken(rotated.User);

                await _auditLogger.LogAsync(
                    new AuditEvent(
                        AuditAction.RefreshTokenRotated,
                        AuditEntityTypes.User,
                        rotated.User.UserId,
                        ActorUserId: rotated.User.UserId),
                    cancellationToken);

                return new AuthSessionResult(
                    accessToken.Token,
                    accessToken.ExpiresAtUtc,
                    rotated.RefreshToken,
                    rotated.RefreshTokenExpiresAtUtc);
            }
            catch (RefreshTokenReuseException)
            {
                await _auditLogger.LogAsync(
                    new AuditEvent(
                        AuditAction.RefreshReuseDetected,
                        AuditEntityTypes.User,
                        EntityId: null,
                        ActorUserId: null,
                        Details: AuditDetails.Create(("Reason", "ReuseDetected"))),
                    cancellationToken);
                throw;
            }
            catch (UnauthorizedException)
            {
                await _auditLogger.LogAsync(
                    new AuditEvent(
                        AuditAction.RefreshFailed,
                        AuditEntityTypes.User,
                        EntityId: null,
                        ActorUserId: null,
                        Details: AuditDetails.Create(("Reason", "InvalidRefreshToken"))),
                    cancellationToken);
                throw;
            }
        }
    }
}

