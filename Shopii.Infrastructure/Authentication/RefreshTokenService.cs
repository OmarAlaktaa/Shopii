using System.Security.Cryptography;
using System.Text;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;
using Shopii.Application.Common.Logging;
using Shopii.Application.Common.Exceptions;
using Shopii.Application.Interfaces.Authentication;
using Shopii.Application.Interfaces.Persistence;
using Shopii.Domain.Entities.Users;

namespace Shopii.Infrastructure.Authentication
{
    public class RefreshTokenService : IRefreshTokenService
    {
        private static readonly TimeSpan ReuseGraceWindow = TimeSpan.FromSeconds(20);

        private readonly IRefreshTokenRepository _refreshTokenRepository;
        private readonly IUserRepository _userRepository;
        private readonly IConfiguration _configuration;
        private readonly ILogger<RefreshTokenService> _logger;

        public RefreshTokenService(
            IRefreshTokenRepository refreshTokenRepository,
            IUserRepository userRepository,
            IConfiguration configuration,
            ILogger<RefreshTokenService> logger)
        {
            _refreshTokenRepository = refreshTokenRepository;
            _userRepository = userRepository;
            _configuration = configuration;
            _logger = logger;
        }

        public async Task<IssuedRefreshToken> IssueAsync(User user, CancellationToken cancellationToken)
        {
            ArgumentNullException.ThrowIfNull(user);
            var now = DateTime.UtcNow;

            // Single-session rule: revoke any existing active refresh sessions for this user.
            var active = await _refreshTokenRepository.GetActiveByUserIdAsync(user.UserId, cancellationToken);
            foreach (var token in active)
            {
                token.RevokedAt = now;
                token.Reason = "ReplacedByNewLogin";
                await _refreshTokenRepository.UpdateAsync(token, cancellationToken);
            }

            var plain = GenerateToken();
            var entity = new RefreshToken
            {
                RefreshTokenId = Guid.NewGuid().ToString(),
                UserId = user.UserId,
                TokenHash = Hash(plain),
                FamilyId = Guid.NewGuid().ToString(),
                CreatedAt = now,
                ExpiresAt = now.AddDays(GetRefreshDays()),
            };

            await _refreshTokenRepository.AddAsync(entity, cancellationToken);
            await _refreshTokenRepository.SaveChangesAsync(cancellationToken);

            return new IssuedRefreshToken(plain, entity.ExpiresAt);
        }

        public async Task<RotatedRefreshToken> RotateAsync(string refreshTokenPlain, CancellationToken cancellationToken)
        {
            if (string.IsNullOrWhiteSpace(refreshTokenPlain))
                throw new UnauthorizedException("Refresh token is missing.");

            var now = DateTime.UtcNow;
            var hash = Hash(refreshTokenPlain);
            var existing = await _refreshTokenRepository.GetByTokenHashAsync(hash, cancellationToken);

            if (existing == null)
            {
                _logger.LogWarning("Refresh token not found.");
                throw new UnauthorizedException("Invalid refresh token.");
            }

            if (existing.RevokedAt != null)
            {
                // Reuse detection: rotated/replaced token presented again.
                if (!string.IsNullOrWhiteSpace(existing.ReplacedByTokenId))
                {
                    if (existing.RevokedAt.Value.Add(ReuseGraceWindow) < now)
                    {
                        await RevokeFamilyInternalAsync(existing.FamilyId, now, "Reused", cancellationToken);
                        _logger.LogWarning("Refresh token reuse detected for family {FamilyId}.", existing.FamilyId);
                        throw new RefreshTokenReuseException(existing.FamilyId);
                    }

                    // Inside grace window: likely concurrent refresh race. Do not revoke family.
                    throw new UnauthorizedException("Refresh token was already used.");
                }

                throw new UnauthorizedException("Refresh token is revoked.");
            }

            if (existing.ExpiresAt <= now)
            {
                existing.RevokedAt = now;
                existing.Reason = "Expired";
                await _refreshTokenRepository.UpdateAsync(existing, cancellationToken);
                await _refreshTokenRepository.SaveChangesAsync(cancellationToken);
                throw new UnauthorizedException("Refresh token is expired.");
            }

            var user = existing.User ?? await _userRepository.GetByIdAsync(existing.UserId, cancellationToken);
            if (user == null)
            {
                await RevokeFamilyInternalAsync(existing.FamilyId, now, "UserMissing", cancellationToken);
                throw new UnauthorizedException("User no longer exists.");
            }

            // Single-session safety + account state checks.
            if (!user.IsVerified)
            {
                await RevokeFamilyInternalAsync(existing.FamilyId, now, "UserNotVerified", cancellationToken);
                throw new UnauthorizedException("Account is not verified.");
            }

            var newPlain = GenerateToken();
            var replacement = new RefreshToken
            {
                RefreshTokenId = Guid.NewGuid().ToString(),
                UserId = user.UserId,
                TokenHash = Hash(newPlain),
                FamilyId = existing.FamilyId,
                CreatedAt = now,
                ExpiresAt = now.AddDays(GetRefreshDays()),
            };

            existing.RevokedAt = now;
            existing.ReplacedByTokenId = replacement.RefreshTokenId;
            existing.Reason = "Rotated";

            await _refreshTokenRepository.UpdateAsync(existing, cancellationToken);
            await _refreshTokenRepository.AddAsync(replacement, cancellationToken);
            await _refreshTokenRepository.SaveChangesAsync(cancellationToken);

            return new RotatedRefreshToken(user, newPlain, replacement.ExpiresAt);
        }

        public async Task RevokeAsync(string refreshTokenPlain, string reason, CancellationToken cancellationToken)
        {
            if (string.IsNullOrWhiteSpace(refreshTokenPlain))
                return;

            var existing = await _refreshTokenRepository.GetByTokenHashAsync(Hash(refreshTokenPlain), cancellationToken);
            if (existing == null || existing.RevokedAt != null)
                return;

            existing.RevokedAt = DateTime.UtcNow;
            existing.Reason = reason;
            await _refreshTokenRepository.UpdateAsync(existing, cancellationToken);
            await _refreshTokenRepository.SaveChangesAsync(cancellationToken);
        }

        public async Task RevokeActiveByUserIdAsync(string userId, string reason, CancellationToken cancellationToken)
        {
            if (string.IsNullOrWhiteSpace(userId))
                return;

            var now = DateTime.UtcNow;
            var active = await _refreshTokenRepository.GetActiveByUserIdAsync(userId, cancellationToken);
            foreach (var token in active)
            {
                token.RevokedAt = now;
                token.Reason = reason;
                await _refreshTokenRepository.UpdateAsync(token, cancellationToken);
            }

            if (active.Count > 0)
                await _refreshTokenRepository.SaveChangesAsync(cancellationToken);
        }

        private async Task RevokeFamilyInternalAsync(string familyId, DateTime now, string reason, CancellationToken cancellationToken)
        {
            var tokens = await _refreshTokenRepository.GetByFamilyIdAsync(familyId, cancellationToken);
            var changed = false;
            foreach (var token in tokens)
            {
                if (token.RevokedAt != null)
                    continue;
                token.RevokedAt = now;
                token.Reason = reason;
                await _refreshTokenRepository.UpdateAsync(token, cancellationToken);
                changed = true;
            }

            if (changed)
                await _refreshTokenRepository.SaveChangesAsync(cancellationToken);
        }

        private int GetRefreshDays()
        {
            if (!int.TryParse(_configuration["Jwt:RefreshTokenDays"], out var days) || days <= 0)
                days = 14;
            return days;
        }

        private static string GenerateToken()
        {
            var bytes = RandomNumberGenerator.GetBytes(64);
            return Base64UrlEncode(bytes);
        }

        private static string Hash(string value)
        {
            var bytes = SHA256.HashData(Encoding.UTF8.GetBytes(value));
            return Convert.ToHexString(bytes);
        }

        private static string Base64UrlEncode(byte[] bytes)
        {
            return Convert.ToBase64String(bytes)
                .TrimEnd('=')
                .Replace('+', '-')
                .Replace('/', '_');
        }
    }
}


