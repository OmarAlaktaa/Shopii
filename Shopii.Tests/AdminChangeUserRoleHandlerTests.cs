using Shopii.Application.Features.Users.Commands.AdminChangeUserRole;
using Shopii.Domain.Entities.Users;
using Shopii.Tests.Fakes;
using Xunit;

namespace Shopii.Tests
{
    public class AdminChangeUserRoleHandlerTests
    {
        private static Role Role(int id, string title) => new Role { RoleId = id, RoleTitle = title };

        private static User SeedUser(
            FakeUserRepository repo,
            string id,
            string email,
            Role role)
        {
            var user = new User
            {
                UserId = id,
                Email = email,
                Password = "old-hash",
                Salt = "old-salt",
                RoleId = role.RoleId,
                Role = role,
                IsVerified = true,
                CreatedAt = DateTime.UtcNow
            };

            repo.Seed(user);
            return user;
        }

        private static FakeRoleRepository SeedRoles()
        {
            var roles = new FakeRoleRepository();
            roles.Seed(Role(1, "Customer"));
            roles.Seed(Role(2, "Admin"));
            roles.Seed(Role(3, "Manager"));
            roles.Seed(Role(4, "Support"));
            return roles;
        }

        [Fact]
        public async Task AdminChangesRole_ByTargetId_UpdatesRoleAndPermissions()
        {
            var repo = new FakeUserRepository();
            var roles = SeedRoles();
            var current = new FakeCurrentUserService { UserId = "admin-1", Role = "Admin", IsAdmin = true };
            SeedUser(repo, "admin-1", "admin@example.com", Role(2, "Admin"));
            var target = SeedUser(repo, "cust-2", "cust@example.com", Role(1, "Customer"));

            var handler = new AdminChangeUserRoleCommandHandler(repo, roles, current);

            var result = await handler.Handle(new AdminChangeUserRoleCommand
            {
                UserId = "cust-2",
                RoleId = 3
            }, CancellationToken.None);

            Assert.Equal(3, result.RoleId);
            Assert.Equal("Manager", result.RoleTitle);
            Assert.Contains("ManageProducts", result.Permissions);
            Assert.Equal(3, target.RoleId);
        }

        [Fact]
        public async Task NonAdmin_ThrowsForbidden_AndDoesNotMutate()
        {
            var repo = new FakeUserRepository();
            var roles = SeedRoles();
            var current = new FakeCurrentUserService { UserId = "cust-1", Role = "Customer", IsAdmin = false };
            SeedUser(repo, "cust-1", "cust1@example.com", Role(1, "Customer"));
            var target = SeedUser(repo, "cust-2", "cust2@example.com", Role(1, "Customer"));

            var handler = new AdminChangeUserRoleCommandHandler(repo, roles, current);

            await Assert.ThrowsAsync<ForbiddenException>(() =>
                handler.Handle(new AdminChangeUserRoleCommand
                {
                    UserId = "cust-2",
                    RoleId = 2
                }, CancellationToken.None));

            Assert.Equal(1, target.RoleId);
        }

        [Fact]
        public async Task UnknownRole_ThrowsValidation()
        {
            var repo = new FakeUserRepository();
            var roles = SeedRoles();
            var current = new FakeCurrentUserService { UserId = "admin-1", Role = "Admin", IsAdmin = true };
            SeedUser(repo, "admin-1", "admin@example.com", Role(2, "Admin"));
            var target = SeedUser(repo, "cust-2", "cust@example.com", Role(1, "Customer"));

            var handler = new AdminChangeUserRoleCommandHandler(repo, roles, current);

            await Assert.ThrowsAsync<ValidationException>(() =>
                handler.Handle(new AdminChangeUserRoleCommand
                {
                    UserId = "cust-2",
                    RoleId = 99
                }, CancellationToken.None));

            Assert.Equal(1, target.RoleId);
        }

        [Fact]
        public async Task MissingTarget_ThrowsNotFound()
        {
            var repo = new FakeUserRepository();
            var roles = SeedRoles();
            var current = new FakeCurrentUserService { UserId = "admin-1", Role = "Admin", IsAdmin = true };
            SeedUser(repo, "admin-1", "admin@example.com", Role(2, "Admin"));

            var handler = new AdminChangeUserRoleCommandHandler(repo, roles, current);

            await Assert.ThrowsAsync<NotFoundException>(() =>
                handler.Handle(new AdminChangeUserRoleCommand
                {
                    UserId = "missing",
                    RoleId = 3
                }, CancellationToken.None));
        }

        [Fact]
        public async Task LastAdminDemotion_ThrowsForbidden()
        {
            var repo = new FakeUserRepository();
            var roles = SeedRoles();
            var current = new FakeCurrentUserService { UserId = "admin-1", Role = "Admin", IsAdmin = true };
            SeedUser(repo, "admin-1", "admin@example.com", Role(2, "Admin"));

            var handler = new AdminChangeUserRoleCommandHandler(repo, roles, current);

            await Assert.ThrowsAsync<ForbiddenException>(() =>
                handler.Handle(new AdminChangeUserRoleCommand
                {
                    UserId = "admin-1",
                    RoleId = 1
                }, CancellationToken.None));
        }

        [Fact]
        public async Task AdminDemotion_Allowed_WhenAnotherAdminRemains()
        {
            var repo = new FakeUserRepository();
            var roles = SeedRoles();
            var current = new FakeCurrentUserService { UserId = "admin-1", Role = "Admin", IsAdmin = true };
            SeedUser(repo, "admin-1", "admin@example.com", Role(2, "Admin"));
            var target = SeedUser(repo, "admin-2", "admin2@example.com", Role(2, "Admin"));

            var handler = new AdminChangeUserRoleCommandHandler(repo, roles, current);

            var result = await handler.Handle(new AdminChangeUserRoleCommand
            {
                UserId = "admin-2",
                RoleId = 3
            }, CancellationToken.None);

            Assert.Equal(3, result.RoleId);
            Assert.Equal(3, target.RoleId);
        }
    }
}
