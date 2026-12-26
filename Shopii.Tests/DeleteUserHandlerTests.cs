using Shopii.Application.Features.Users.Commands.DeleteUser;
using Shopii.Domain.Entities.Users;
using Shopii.Tests.Fakes;
using Xunit;

namespace Shopii.Tests
{
    public class DeleteUserHandlerTests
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
            int roleId)
        {
            var user = new User
            {
                UserId = id,
                Email = email,
                Password = "old-hash",
                Salt = "old-salt",
                RoleId = roleId,
                Role = new Role { RoleId = roleId, RoleTitle = RoleTitle(roleId) },
                IsVerified = false,
                CreatedAt = DateTime.UtcNow
            };

            repo.Seed(user);
            return user;
        }

        [Fact]
        public async Task SelfDelete_DeletesAccount()
        {
            var repo = new FakeUserRepository();
            var current = new FakeCurrentUserService
            {
                UserId = "cust-1",
                Role = "Customer",
                IsAdmin = false
            };
            SeedUser(repo, "cust-1", "cust1@example.com", 1);

            var handler = new DeleteUserCommandHandler(repo, current);

            var result = await handler.Handle(
                new DeleteUserCommand("cust-1"),
                CancellationToken.None);

            Assert.True(result);
            Assert.Null(repo.Get("cust-1"));
        }

        [Fact]
        public async Task AdminDeleteAnotherUser_DeletesAccount()
        {
            var repo = new FakeUserRepository();
            var current = new FakeCurrentUserService
            {
                UserId = "admin-1",
                Role = "Admin",
                IsAdmin = true
            };
            SeedUser(repo, "admin-1", "admin1@example.com", 2);
            SeedUser(repo, "cust-2", "cust2@example.com", 1);

            var handler = new DeleteUserCommandHandler(repo, current);

            var result = await handler.Handle(
                new DeleteUserCommand("cust-2"),
                CancellationToken.None);

            Assert.True(result);
            Assert.Null(repo.Get("cust-2"));
        }

        [Fact]
        public async Task CustomerDeleteAnotherUser_ThrowsForbidden_AndDoesNotDelete()
        {
            var repo = new FakeUserRepository();
            var current = new FakeCurrentUserService
            {
                UserId = "cust-1",
                Role = "Customer",
                IsAdmin = false
            };
            SeedUser(repo, "cust-1", "cust1@example.com", 1);
            SeedUser(repo, "cust-2", "cust2@example.com", 1);

            var handler = new DeleteUserCommandHandler(repo, current);

            await Assert.ThrowsAsync<ForbiddenException>(() =>
                handler.Handle(new DeleteUserCommand("cust-2"), CancellationToken.None));

            Assert.NotNull(repo.Get("cust-2"));
        }

        [Fact]
        public async Task LastAdminSelfDelete_ThrowsForbidden_AndDoesNotDelete()
        {
            var repo = new FakeUserRepository();
            var current = new FakeCurrentUserService
            {
                UserId = "admin-1",
                Role = "Admin",
                IsAdmin = true
            };
            SeedUser(repo, "admin-1", "admin1@example.com", 2);

            var handler = new DeleteUserCommandHandler(repo, current);

            await Assert.ThrowsAsync<ForbiddenException>(() =>
                handler.Handle(new DeleteUserCommand("admin-1"), CancellationToken.None));

            Assert.NotNull(repo.Get("admin-1"));
        }

        [Fact]
        public async Task AdminDeleteAnotherAdmin_Allowed_WhenAnotherAdminRemains()
        {
            var repo = new FakeUserRepository();
            var current = new FakeCurrentUserService
            {
                UserId = "admin-1",
                Role = "Admin",
                IsAdmin = true
            };
            SeedUser(repo, "admin-1", "admin1@example.com", 2);
            SeedUser(repo, "admin-2", "admin2@example.com", 2);

            var handler = new DeleteUserCommandHandler(repo, current);

            var result = await handler.Handle(
                new DeleteUserCommand("admin-2"),
                CancellationToken.None);

            Assert.True(result);
            Assert.Null(repo.Get("admin-2"));
        }

        [Fact]
        public async Task Unauthenticated_ThrowsUnauthorized()
        {
            var repo = new FakeUserRepository();
            var current = new FakeCurrentUserService { UserId = null };
            SeedUser(repo, "cust-2", "cust2@example.com", 1);

            var handler = new DeleteUserCommandHandler(repo, current);

            await Assert.ThrowsAsync<UnauthorizedException>(() =>
                handler.Handle(new DeleteUserCommand("cust-2"), CancellationToken.None));

            Assert.NotNull(repo.Get("cust-2"));
        }
    }
}
