using Shopii.Application.Common.Auditing;
using Shopii.Application.Interfaces.Authentication;
using Shopii.Application.Interfaces.Services;
using Shopii.Domain.Entities.Users;

namespace Shopii.Tests.Fakes
{
    public sealed class FakeTokenService : ITokenService
    {
        public AccessTokenResult GenerateAccessToken(User user) =>
            new($"access-for-{user.UserId}", DateTime.UtcNow.AddMinutes(15));
    }

    public sealed class FakeRefreshTokenService : IRefreshTokenService
    {
        public int IssueCount { get; private set; }
        public string? LastRevokedForUser { get; private set; }

        public Task<IssuedRefreshToken> IssueAsync(User user, CancellationToken cancellationToken)
        {
            IssueCount++;
            return Task.FromResult(new IssuedRefreshToken($"refresh-{user.UserId}", DateTime.UtcNow.AddDays(14)));
        }

        public Task<RotatedRefreshToken> RotateAsync(string refreshTokenPlain, CancellationToken cancellationToken) =>
            throw new NotImplementedException();

        public Task RevokeAsync(string refreshTokenPlain, string reason, CancellationToken cancellationToken) =>
            Task.CompletedTask;

        public Task RevokeActiveByUserIdAsync(string userId, string reason, CancellationToken cancellationToken)
        {
            LastRevokedForUser = userId;
            return Task.CompletedTask;
        }
    }

    public sealed class FakeAuditLogger : IAuditLogger
    {
        public List<AuditEvent> Events { get; } = new();

        public Task LogAsync(AuditEvent auditEvent, CancellationToken cancellationToken = default)
        {
            Events.Add(auditEvent);
            return Task.CompletedTask;
        }
    }
}
