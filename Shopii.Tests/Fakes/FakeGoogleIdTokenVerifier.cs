using Shopii.Application.Interfaces.Authentication;

namespace Shopii.Tests.Fakes
{
    public sealed class FakeGoogleIdTokenVerifier : IGoogleIdTokenVerifier
    {
        public GoogleIdTokenPayload? Payload { get; set; }
        public Exception? Failure { get; set; }

        public Task<GoogleIdTokenPayload> VerifyAsync(string idToken, CancellationToken cancellationToken)
        {
            if (Failure is not null) throw Failure;
            return Task.FromResult(
                Payload ?? throw new UnauthorizedException("Invalid Google credential."));
        }
    }
}
