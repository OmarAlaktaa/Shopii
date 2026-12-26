using Shopii.Application.Features.Users.Commands.AdminUpdateUser;
using Shopii.Domain.Entities.Users;
using Shopii.Tests.Fakes;
using Xunit;

namespace Shopii.Tests
{
    public class AdminUpdateUserHandlerTests
    {
        private static string RoleTitle(int roleId) => roleId switch
        {
            1 => "Customer",
            2 => "Admin",
            3 => "Manager",
            4 => "Support",
            _ => "Unknown"
        };

        private static User SeedUser(
            FakeUserRepository repo,
            string id,
            string email,
            int roleId,
            bool verified)
        {
            var user = new User
            {
                UserId = id,
                Email = email,
                Password = "old-hash",
                Salt = "old-salt",
                RoleId = roleId,
                Role = new Role { RoleId = roleId, RoleTitle = RoleTitle(roleId) },
                IsVerified = verified,
                CreatedAt = DateTime.UtcNow
            };

            repo.Seed(user);
            return user;
        }

        [Fact]
        public async Task AdminUpdate_UpdatesAccountFields_ButNeverRole()
        {
            var repo = new FakeUserRepository();
            var current = new FakeCurrentUserService { UserId = "admin-1", Role = "Admin", IsAdmin = true };
            var hasher = new FakePasswordHasher();
            SeedUser(repo, "admin-1", "admin@example.com", 2, true);
            var target = SeedUser(repo, "cust-2", "old@example.com", 1, false);

            var handler = new AdminUpdateUserCommandHandler(repo, hasher, current);

            var result = await handler.Handle(new AdminUpdateUserCommand
            {
                UserId = "cust-2",
                Email = "updated@example.com",
                IsVerified = true,
                Password = "adminpass123"
            }, CancellationToken.None);

            Assert.Equal("updated@example.com", result.Email);
            Assert.Equal(1, result.RoleId);
            Assert.Equal("Customer", result.RoleTitle);
            Assert.True(result.IsVerified);
            Assert.Equal(1, target.RoleId);
            Assert.Equal("hashed-adminpass123", target.Password);
        }

        [Fact]
        public async Task AdminUpdate_NonAdmin_ThrowsForbidden()
        {
            var repo = new FakeUserRepository();
            var current = new FakeCurrentUserService { UserId = "cust-1", Role = "Customer", IsAdmin = false };
            var hasher = new FakePasswordHasher();
            SeedUser(repo, "cust-1", "cust1@example.com", 1, true);
            SeedUser(repo, "cust-2", "old@example.com", 1, false);

            var handler = new AdminUpdateUserCommandHandler(repo, hasher, current);

            await Assert.ThrowsAsync<ForbiddenException>(() =>
                handler.Handle(new AdminUpdateUserCommand
                {
                    UserId = "cust-2",
                    Email = "updated@example.com",
                    IsVerified = true
                }, CancellationToken.None));
        }

        [Fact]
        public async Task AdminUpdate_Unauthenticated_ThrowsUnauthorized()
        {
            var repo = new FakeUserRepository();
            var current = new FakeCurrentUserService { UserId = null };
            var hasher = new FakePasswordHasher();

            var handler = new AdminUpdateUserCommandHandler(repo, hasher, current);

            await Assert.ThrowsAsync<UnauthorizedException>(() =>
                handler.Handle(new AdminUpdateUserCommand
                {
                    UserId = "cust-2",
                    Email = "updated@example.com",
                    IsVerified = true
                }, CancellationToken.None));
        }

        [Fact]
        public async Task AdminUpdate_MissingTarget_ThrowsNotFound()
        {
            var repo = new FakeUserRepository();
            var current = new FakeCurrentUserService { UserId = "admin-1", Role = "Admin", IsAdmin = true };
            var hasher = new FakePasswordHasher();
            SeedUser(repo, "admin-1", "admin@example.com", 2, true);

            var handler = new AdminUpdateUserCommandHandler(repo, hasher, current);

            await Assert.ThrowsAsync<NotFoundException>(() =>
                handler.Handle(new AdminUpdateUserCommand
                {
                    UserId = "missing",
                    Email = "updated@example.com",
                    IsVerified = true
                }, CancellationToken.None));
        }
    }
}
