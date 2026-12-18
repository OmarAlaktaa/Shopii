using Shopii.Application.Common.Authorization;
using Shopii.Application.Interfaces.Persistence;
using Shopii.Domain.Entities.Users;

namespace Shopii.Tests.Fakes
{
    public sealed class FakeUserRepository : IUserRepository
    {
        private readonly Dictionary<string, User> _users = new();
        private readonly Dictionary<int, Role> _rolesById = new();

        public void Seed(User user)
        {
            _users[user.UserId] = user;

            if (user.Role is not null)
            {
                _rolesById[user.Role.RoleId] = user.Role;
            }
        }

        public void Seed(Role role) => _rolesById[role.RoleId] = role;

        public User? Get(string userId) =>
            _users.TryGetValue(userId, out var user) ? user : null;

        public Task<User?> GetByEmailAsync(string email, CancellationToken cancellationToken) =>
            // Mirrors the EF global query filter: soft-deleted users are hidden.
            Task.FromResult(_users.Values.FirstOrDefault(u =>
                u.DeletedAt == null &&
                string.Equals(u.Email, email, StringComparison.OrdinalIgnoreCase)));

        public Task<bool> AnyActiveByEmailAsync(string email, CancellationToken cancellationToken) =>
            Task.FromResult(_users.Values.Any(u =>
                u.DeletedAt == null &&
                string.Equals(u.Email, email, StringComparison.OrdinalIgnoreCase)));

        public Task<User?> GetByIdAsync(string userId, CancellationToken cancellationToken) =>
            Task.FromResult(_users.TryGetValue(userId, out var user) && user.DeletedAt == null
                ? user
                : null);

        public Task<string?> GetRoleTitleByIdAsync(
            string userId,
            CancellationToken cancellationToken)
        {
            var user = Get(userId);
            return Task.FromResult(
                user is not null && user.DeletedAt == null
                    ? ResolveRoleTitle(user)
                    : null);
        }

        public Task<int> CountActiveByRoleTitleAsync(
            string roleTitle,
            CancellationToken cancellationToken) =>
            Task.FromResult(_users.Values.Count(u =>
                u.DeletedAt == null &&
                string.Equals(
                    ResolveRoleTitle(u),
                    roleTitle,
                    StringComparison.OrdinalIgnoreCase)));

        public Task AddAsync(User user, CancellationToken cancellationToken)
        {
            _users[user.UserId] = user;
            return Task.CompletedTask;
        }

        public Task UpdateAsync(User user, CancellationToken cancellationToken)
        {
            _users[user.UserId] = user;

            if (user.Role is not null)
            {
                _rolesById[user.Role.RoleId] = user.Role;
            }

            return Task.CompletedTask;
        }

        public Task<bool> DeleteAsync(string userId, CancellationToken cancellationToken) =>
            Task.FromResult(_users.Remove(userId));

        public Task<(IReadOnlyList<User> Users, int TotalCount)> GetPagedAsync(
            int pageNumber, int pageSize, CancellationToken cancellationToken = default) =>
            Task.FromResult(((IReadOnlyList<User>)_users.Values.ToList(), _users.Count));

        private string? ResolveRoleTitle(User user)
        {
            if (user.Role?.RoleTitle is not null)
            {
                return user.Role.RoleTitle;
            }

            if (_rolesById.TryGetValue(user.RoleId, out var role))
            {
                return role.RoleTitle;
            }

            // Existing tests seed users with a RoleId but no Role navigation.
            // These IDs mirror the seeded lookup table.
            return user.RoleId switch
            {
                1 => AppRoles.Customer,
                2 => AppRoles.Admin,
                3 => AppRoles.Manager,
                4 => AppRoles.Support,
                _ => null
            };
        }
    }
}
