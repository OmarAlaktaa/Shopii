namespace Shopii.Application.Interfaces.Services
{
    public interface ITokenService
    {
        AccessTokenResult GenerateAccessToken(Shopii.Domain.Entities.Users.User user);
    }

    public record AccessTokenResult(string Token, DateTime ExpiresAtUtc);
}
