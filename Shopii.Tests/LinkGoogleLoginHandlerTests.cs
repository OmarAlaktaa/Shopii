using Microsoft.Extensions.Logging.Abstractions;
using Shopii.Application.Common.Auditing;
using Shopii.Application.Features.Users.Commands.LinkGoogleLogin;
using Shopii.Application.Interfaces.Authentication;
using Shopii.Domain.Entities.Users;
using Shopii.Tests.Fakes;
using Xunit;

namespace Shopii.Tests
{
    public class LinkGoogleLoginHandlerTests
    {
        private static User LocalUser() => new()
        {
            UserId = "local-user",
            Email = "local@example.com",
            Password = "hash",
            Salt = "salt",
            RoleId = 1,
            IsVerified = true,
            CreatedAt = DateTime.UtcNow
        };

        private static LinkGoogleLoginCommandHandler CreateHandler(
            GoogleIdTokenPayload payload,
            FakeUserRepository users,
            FakeUserExternalLoginRepository externalLogins,
            FakeAuditLogger audit,
            string? currentUserId = "local-user")
        {
            return new LinkGoogleLoginCommandHandler(
                new FakeGoogleIdTokenVerifier { Payload = payload },
                externalLogins,
                users,
                new FakeCurrentUserService { UserId = currentUserId },
                audit,
                NullLogger<LinkGoogleLoginCommandHandler>.Instance);
        }

        [Fact]
        public async Task LinkGoogle_MatchingEmail_CreatesLink()
        {
            var users = new FakeUserRepository();
            users.Seed(LocalUser());
            var externalLogins = new FakeUserExternalLoginRepository();
            var audit = new FakeAuditLogger();
            var payload = new GoogleIdTokenPayload("sub-new", "LOCAL@example.com", true);

            var handler = CreateHandler(payload, users, externalLogins, audit);

            var result = await handler.Handle(
                new LinkGoogleLoginCommand("valid-id-token"),
                CancellationToken.None);

            Assert.True(result);
            var link = Assert.Single(externalLogins.All);
            Assert.Equal("Google", link.Provider);
            Assert.Equal("sub-new", link.ProviderUserId);
            Assert.Equal("local-user", link.UserId);
            Assert.Contains(audit.Events, e => e.Action == AuditAction.ExternalLoginLinked);
        }

        [Fact]
        public async Task LinkGoogle_EmailMismatch_Rejects()
        {
            var users = new FakeUserRepository();
            users.Seed(LocalUser());
            var externalLogins = new FakeUserExternalLoginRepository();
            var audit = new FakeAuditLogger();
            var payload = new GoogleIdTokenPayload("sub-new", "different@example.com", true);
            var handler = CreateHandler(payload, users, externalLogins, audit);

            await Assert.ThrowsAsync<ValidationException>(() =>
                handler.Handle(new LinkGoogleLoginCommand("valid-id-token"), CancellationToken.None));

            Assert.Empty(externalLogins.All);
            Assert.Contains(audit.Events, e => e.Action == AuditAction.ExternalLoginRejected);
        }

        [Fact]
        public async Task LinkGoogle_SubAlreadyLinkedToAnotherUser_Rejects()
        {
            var users = new FakeUserRepository();
            users.Seed(LocalUser());
            var externalLogins = new FakeUserExternalLoginRepository();
            externalLogins.Seed(new UserExternalLogin
            {
                ExternalLoginId = "existing-link",
                UserId = "another-user",
                Provider = "Google",
                ProviderUserId = "sub-taken",
                CreatedAt = DateTime.UtcNow
            });
            var audit = new FakeAuditLogger();
            var payload = new GoogleIdTokenPayload("sub-taken", "local@example.com", true);
            var handler = CreateHandler(payload, users, externalLogins, audit);

            var error = await Assert.ThrowsAsync<ConflictException>(() =>
                handler.Handle(new LinkGoogleLoginCommand("valid-id-token"), CancellationToken.None));

            Assert.Equal("GoogleAccountAlreadyLinked", error.Code);
            Assert.Single(externalLogins.All);
        }

        [Fact]
        public async Task LinkGoogle_SameSubAlreadyLinked_IsIdempotent()
        {
            var users = new FakeUserRepository();
            users.Seed(LocalUser());
            var externalLogins = new FakeUserExternalLoginRepository();
            externalLogins.Seed(new UserExternalLogin
            {
                ExternalLoginId = "existing-link",
                UserId = "local-user",
                Provider = "Google",
                ProviderUserId = "sub-same",
                CreatedAt = DateTime.UtcNow
            });
            var audit = new FakeAuditLogger();
            var payload = new GoogleIdTokenPayload("sub-same", "local@example.com", true);
            var handler = CreateHandler(payload, users, externalLogins, audit);

            var result = await handler.Handle(
                new LinkGoogleLoginCommand("valid-id-token"),
                CancellationToken.None);

            Assert.True(result);
            Assert.Single(externalLogins.All);
        }
    }
}
