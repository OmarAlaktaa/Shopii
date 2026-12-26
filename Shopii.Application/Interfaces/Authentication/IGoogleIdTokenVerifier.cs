namespace Shopii.Application.Interfaces.Authentication
{
    public interface IGoogleIdTokenVerifier
    {
        Task<GoogleIdTokenPayload> VerifyAsync(string idToken, CancellationToken cancellationToken);
    }

    public record GoogleIdTokenPayload(string Subject, string Email, bool EmailVerified);
}
