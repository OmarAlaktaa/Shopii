using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;
using Microsoft.IdentityModel.Protocols;
using Microsoft.IdentityModel.Protocols.OpenIdConnect;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using Shopii.Application.Common.Exceptions;
using Shopii.Application.Interfaces.Authentication;

namespace Shopii.Infrastructure.Authentication
{
    public class GoogleIdTokenVerifier : IGoogleIdTokenVerifier
    {
        private static readonly ConfigurationManager<OpenIdConnectConfiguration> ConfigurationManager =
            new(
                "https://accounts.google.com/.well-known/openid-configuration",
                new OpenIdConnectConfigurationRetriever());

        private readonly IConfiguration _configuration;
        private readonly ILogger<GoogleIdTokenVerifier> _logger;

        public GoogleIdTokenVerifier(IConfiguration configuration, ILogger<GoogleIdTokenVerifier> logger)
        {
            _configuration = configuration;
            _logger = logger;
        }

        public async Task<GoogleIdTokenPayload> VerifyAsync(string idToken, CancellationToken cancellationToken)
        {
            if (string.IsNullOrWhiteSpace(idToken))
                throw new UnauthorizedException("Google credential is missing.");

            var clientId = _configuration["Google:ClientId"];
            if (string.IsNullOrWhiteSpace(clientId))
                throw new InvalidOperationException("Google:ClientId is not configured.");

            OpenIdConnectConfiguration config;
            try
            {
                config = await ConfigurationManager.GetConfigurationAsync(cancellationToken);
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "Failed to load Google OpenID configuration.");
                throw new UnauthorizedException("Unable to verify Google credential.");
            }

            var parameters = new TokenValidationParameters
            {
                ValidateIssuer = true,
                ValidIssuers = new[] { "accounts.google.com", "https://accounts.google.com" },
                ValidateAudience = true,
                ValidAudience = clientId,
                ValidateIssuerSigningKey = true,
                IssuerSigningKeys = config.SigningKeys,
                ValidateLifetime = true,
                RequireSignedTokens = true,
                ClockSkew = TimeSpan.FromMinutes(1),
            };

            JwtSecurityToken jwt;
            try
            {
                var handler = new JwtSecurityTokenHandler();
                handler.ValidateToken(idToken, parameters, out var validatedToken);
                jwt = (JwtSecurityToken)validatedToken;
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "Invalid Google ID token.");
                throw new UnauthorizedException("Invalid Google credential.");
            }

            var subject = jwt.Claims.FirstOrDefault(c => c.Type == "sub")?.Value;
            var email = jwt.Claims.FirstOrDefault(c => c.Type == "email")?.Value;
            var emailVerifiedRaw = jwt.Claims.FirstOrDefault(c => c.Type == "email_verified")?.Value;

            if (string.IsNullOrWhiteSpace(subject) || string.IsNullOrWhiteSpace(email))
                throw new UnauthorizedException("Invalid Google credential.");

            var emailVerified = string.Equals(emailVerifiedRaw, "true", StringComparison.OrdinalIgnoreCase)
                || emailVerifiedRaw == "1";

            if (!emailVerified)
                throw new UnauthorizedException("Google email is not verified.");

            return new GoogleIdTokenPayload(subject, email.Trim().ToLowerInvariant(), true);
        }
    }
}
