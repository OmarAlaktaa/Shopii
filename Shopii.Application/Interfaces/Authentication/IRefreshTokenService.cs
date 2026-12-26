using Shopii.Domain.Entities.Users;

namespace Shopii.Application.Interfaces.Authentication
{
    public interface IRefreshTokenService
    {
        Task<IssuedRefreshToken> IssueAsync(User user, CancellationToken cancellationToken);
        Task<RotatedRefreshToken> RotateAsync(string refreshTokenPlain, CancellationToken cancellationToken);
        Task RevokeAsync(string refreshTokenPlain, string reason, CancellationToken cancellationToken);
        Task RevokeActiveByUserIdAsync(string userId, string reason, CancellationToken cancellationToken);
    }

    public record IssuedRefreshToken(string RefreshToken, DateTime ExpiresAtUtc);
    public record RotatedRefreshToken(User User, string RefreshToken, DateTime RefreshTokenExpiresAtUtc);
}
