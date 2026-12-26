using Microsoft.Extensions.Logging.Abstractions;
using Shopii.Application.Common.Auditing;
using Shopii.Application.Features.Users.Commands.LoginWithGoogle;
using Shopii.Application.Interfaces.Authentication;
using Shopii.Domain.Entities.Users;
using Shopii.Tests.Fakes;
using Xunit;

namespace Shopii.Tests
{
    public class LoginWithGoogleHandlerTests
    {
        private static Role CustomerRole() => new() { RoleId = 1, RoleTitle = "Customer" };

        private static (
            LoginWithGoogleCommandHandler Handler,
            FakeUserRepository Users,
            FakeUserExternalLoginRepository ExternalLogins,
            FakeRefreshTokenService RefreshTokens,
            FakeAuditLogger Audit) CreateHandler(GoogleIdTokenPayload payload)
        {
            var verifier = new FakeGoogleIdTokenVerifier { Payload = payload };
            var users = new FakeUserRepository();
            var roles = new FakeRoleRepository();
            roles.Seed(CustomerRole());
            var externalLogins = new FakeUserExternalLoginRepository(users);
            var refreshTokens = new FakeRefreshTokenService();
            var audit = new FakeAuditLogger();

            var handler = new LoginWithGoogleCommandHandler(
                verifier,
                externalLogins,
                users,
                roles,
                new FakePasswordHasher(),
                new FakeTokenService(),
                refreshTokens,
                audit,
                NullLogger<LoginWithGoogleCommandHandler>.Instance);

            return (handler, users, externalLogins, refreshTokens, audit);
        }

        [Fact]
        public async Task GoogleLogin_NewUser_CreatesVerifiedCustomerAndSession()
        {
            var payload = new GoogleIdTokenPayload("google-sub-1", "New@Example.com", true);
            var (handler, users, externalLogins, refreshTokens, audit) = CreateHandler(payload);

            var session = await handler.Handle(
                new LoginWithGoogleCommand("valid-id-token"),
                CancellationToken.None);

            Assert.StartsWith("access-for-", session.AccessToken);
            Assert.Equal(1, refreshTokens.IssueCount);

            var user = await users.GetByEmailAsync("new@example.com", CancellationToken.None);
            Assert.NotNull(user);
            Assert.Equal(1, user.RoleId);
            Assert.True(user.IsVerified);
            Assert.NotEqual("password123", user.Password);
            Assert.False(string.IsNullOrWhiteSpace(user.Salt));

            var link = Assert.Single(externalLogins.All);
            Assert.Equal("Google", link.Provider);
            Assert.Equal("google-sub-1", link.ProviderUserId);
            Assert.Equal(user.UserId, link.UserId);

            Assert.Contains(audit.Events, e => e.Action == AuditAction.ExternalLoginSucceeded);
            Assert.Contains(audit.Events, e => e.Action == AuditAction.UserRegistered);
        }

        [Fact]
        public async Task GoogleLogin_ExistingSub_ReusesLinkedUser()
        {
            var payload = new GoogleIdTokenPayload("google-sub-2", "linked@example.com", true);
            var existing = new User
            {
                UserId = "linked-user",
                Email = "linked@example.com",
                Password = "hash",
                Salt = "salt",
                RoleId = 1,
                Role = CustomerRole(),
                IsVerified = true,
                CreatedAt = DateTime.UtcNow
            };

            var (handler, users, externalLogins, refreshTokens, _) = CreateHandler(payload);
            users.Seed(existing);
            externalLogins.Seed(new UserExternalLogin
            {
                ExternalLoginId = "link-1",
                UserId = existing.UserId,
                Provider = "Google",
                ProviderUserId = payload.Subject,
                CreatedAt = DateTime.UtcNow,
                User = existing
            });

            var session = await handler.Handle(
                new LoginWithGoogleCommand("valid-id-token"),
                CancellationToken.None);

            Assert.Equal("access-for-linked-user", session.AccessToken);
            Assert.Equal(1, refreshTokens.IssueCount);
            Assert.Single(externalLogins.All);
        }

        [Fact]
        public async Task GoogleLogin_ExistingLocalEmailWithoutLink_RequiresLink()
        {
            var payload = new GoogleIdTokenPayload("google-sub-3", "local@example.com", true);
            var (handler, users, _, refreshTokens, audit) = CreateHandler(payload);
            users.Seed(new User
            {
                UserId = "local-user",
                Email = "local@example.com",
                Password = "hash",
                Salt = "salt",
                RoleId = 1,
                IsVerified = true,
                CreatedAt = DateTime.UtcNow
            });

            var error = await Assert.ThrowsAsync<ConflictException>(() =>
                handler.Handle(new LoginWithGoogleCommand("valid-id-token"), CancellationToken.None));

            Assert.Equal("LinkRequired", error.Code);
            Assert.Equal(0, refreshTokens.IssueCount);
            Assert.Contains(audit.Events, e => e.Action == AuditAction.ExternalLoginRejected);
        }

        [Fact]
        public async Task GoogleLogin_InvalidCredential_ThrowsUnauthorizedAndAudits()
        {
            var verifier = new FakeGoogleIdTokenVerifier
            {
                Failure = new UnauthorizedException("Invalid Google credential.")
            };
            var users = new FakeUserRepository();
            var roles = new FakeRoleRepository();
            var externalLogins = new FakeUserExternalLoginRepository();
            var refreshTokens = new FakeRefreshTokenService();
            var audit = new FakeAuditLogger();

            var handler = new LoginWithGoogleCommandHandler(
                verifier,
                externalLogins,
                users,
                roles,
                new FakePasswordHasher(),
                new FakeTokenService(),
                refreshTokens,
                audit,
                NullLogger<LoginWithGoogleCommandHandler>.Instance);

            await Assert.ThrowsAsync<UnauthorizedException>(() =>
                handler.Handle(new LoginWithGoogleCommand("bad-token"), CancellationToken.None));

            Assert.Contains(audit.Events, e => e.Action == AuditAction.ExternalLoginFailed);
            Assert.Equal(0, refreshTokens.IssueCount);
        }
    }
}
