namespace Shopii.Application.Features.Users.DTOs
{
    public record AuthSessionResult(
        string AccessToken,
        DateTime AccessTokenExpiresAtUtc,
        string RefreshToken,
        DateTime RefreshTokenExpiresAtUtc);
}
