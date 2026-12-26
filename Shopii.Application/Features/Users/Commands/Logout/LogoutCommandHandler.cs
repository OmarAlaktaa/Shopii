using MediatR;
using Shopii.Application.Common.Auditing;
using Shopii.Application.Interfaces.Authentication;
using Shopii.Application.Interfaces.Services;

namespace Shopii.Application.Features.Users.Commands.Logout
{
    public class LogoutCommandHandler : IRequestHandler<LogoutCommand>
    {
        private readonly IRefreshTokenService _refreshTokenService;
        private readonly IAuditLogger _auditLogger;
        private readonly ICurrentUserService _currentUserService;

        public LogoutCommandHandler(
            IRefreshTokenService refreshTokenService,
            IAuditLogger auditLogger,
            ICurrentUserService currentUserService)
        {
            _refreshTokenService = refreshTokenService;
            _auditLogger = auditLogger;
            _currentUserService = currentUserService;
        }

        public async Task Handle(LogoutCommand request, CancellationToken cancellationToken)
        {
            await _refreshTokenService.RevokeAsync(request.RefreshToken ?? string.Empty, "Logout", cancellationToken);

            await _auditLogger.LogAsync(
                new AuditEvent(
                    AuditAction.Logout,
                    AuditEntityTypes.User,
                    _currentUserService.UserId,
                    ActorUserId: _currentUserService.UserId),
                cancellationToken);
        }
    }
}
