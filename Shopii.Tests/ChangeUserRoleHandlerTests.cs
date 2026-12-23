using Shopii.Application.Features.Users.Commands.ChangeUserRole;
using Shopii.Domain.Entities.Users;
using Shopii.Tests.Fakes;
using Xunit;

namespace Shopii.Tests
{
    public class ChangeUserRoleHandlerTests
    {
        private static User SeedUser(FakeUserRepository repo, string id, string email, int roleId) =>
            new User
            {
                UserId = id,
                Email = email,
                Password = "old-hash",
                Salt = "old-salt",
                RoleId = roleId,
                IsVerified = true,
                CreatedAt = DateTime.UtcNow
            };

        [Fact]
        public async Task AdminChange_RoleOnlyIsUpdated()
        {
            var repo = new FakeUserRepository();
            var roles = new FakeRoleRepository();
            var current = new FakeCurrentUserService { UserId = "admin-1", Role = "Admin", IsAdmin = true };
            var customer = new Role { RoleId = 1, RoleTitle = "Customer" };
            var manager = new Role { RoleId = 3, RoleTitle = "Manager" };
            roles.Seed(customer);
            roles.Seed(manager);

            var user = SeedUser(repo, "cust-2", "cust2@example.com", 1);
            user.Role = customer;
            repo.Seed(user);

            var handler = new ChangeUserRoleCommandHandler(repo, roles, current);

            var result = await handler.Handle(
                new ChangeUserRoleCommand { UserId = "cust-2", RoleId = 3 },
                CancellationToken.None);

            Assert.Equal(3, result.RoleId);
            Assert.Equal("Manager", result.RoleTitle);
            Assert.Contains("ManageProducts", result.Permissions);
            var stored = repo.Get("cust-2")!;
            Assert.Equal(3, stored.RoleId);
            Assert.Equal("cust2@example.com", stored.Email);
            Assert.True(stored.IsVerified);
            Assert.Equal("old-hash", stored.Password);
        }

        [Fact]
        public async Task AdminChange_MissingUser_ThrowsNotFound()
        {
            var roles = new FakeRoleRepository();
            roles.Seed(new Role { RoleId = 3, RoleTitle = "Manager" });
            var current = new FakeCurrentUserService { UserId = "admin-1", Role = "Admin", IsAdmin = true };
            var handler = new ChangeUserRoleCommandHandler(new FakeUserRepository(), roles, current);

            await Assert.ThrowsAsync<NotFoundException>(() =>
                handler.Handle(
                    new ChangeUserRoleCommand { UserId = "missing", RoleId = 3 },
                    CancellationToken.None));
        }

        [Fact]
        public async Task AdminChange_UnknownRole_ThrowsValidation()
        {
            var repo = new FakeUserRepository();
            repo.Seed(SeedUser(repo, "cust-2", "cust2@example.com", 1));
            var current = new FakeCurrentUserService { UserId = "admin-1", Role = "Admin", IsAdmin = true };
            var handler = new ChangeUserRoleCommandHandler(repo, new FakeRoleRepository(), current);

            await Assert.ThrowsAsync<ValidationException>(() =>
                handler.Handle(
                    new ChangeUserRoleCommand { UserId = "cust-2", RoleId = 99 },
                    CancellationToken.None));
            Assert.Equal(1, repo.Get("cust-2")!.RoleId);
        }

        [Fact]
        public async Task AdminChange_NonAdmin_ThrowsUnauthorized()
        {
            var repo = new FakeUserRepository();
            repo.Seed(SeedUser(repo, "cust-2", "cust2@example.com", 1));
            var roles = new FakeRoleRepository();
            roles.Seed(new Role { RoleId = 3, RoleTitle = "Manager" });
            var current = new FakeCurrentUserService { UserId = "cust-1", Role = "Customer", IsAdmin = false };
            var handler = new ChangeUserRoleCommandHandler(repo, roles, current);

            await Assert.ThrowsAsync<UnauthorizedException>(() =>
                handler.Handle(
                    new ChangeUserRoleCommand { UserId = "cust-2", RoleId = 3 },
                    CancellationToken.None));
        }

        [Fact]
        public async Task AdminChange_SelfRoleChange_ThrowsForbidden()
        {
            var repo = new FakeUserRepository();
            repo.Seed(SeedUser(repo, "admin-1", "admin@example.com", 2));
            var roles = new FakeRoleRepository();
            roles.Seed(new Role { RoleId = 3, RoleTitle = "Manager" });
            var current = new FakeCurrentUserService { UserId = "admin-1", Role = "Admin", IsAdmin = true };
            var handler = new ChangeUserRoleCommandHandler(repo, roles, current);

            await Assert.ThrowsAsync<ForbiddenException>(() =>
                handler.Handle(
                    new ChangeUserRoleCommand { UserId = "admin-1", RoleId = 3 },
                    CancellationToken.None));
        }
    }
}
