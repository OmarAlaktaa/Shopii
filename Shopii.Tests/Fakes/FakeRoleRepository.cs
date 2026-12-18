using Shopii.Application.Interfaces.Persistence;
using Shopii.Domain.Entities.Users;

namespace Shopii.Tests.Fakes
{
    public sealed class FakeRoleRepository : IRoleRepository
    {
        private readonly Dictionary<string, Role> _roles = new(StringComparer.OrdinalIgnoreCase);
        private readonly Dictionary<int, Role> _rolesById = new();

        public void Seed(Role role)
        {
            _roles[role.RoleTitle] = role;
            _rolesById[role.RoleId] = role;
        }

        public Task<Role?> GetByTitleAsync(string title, CancellationToken cancellationToken) =>
            Task.FromResult(_roles.TryGetValue(title, out var role) ? role : null);

        public Task<Role?> GetByIdAsync(int roleId, CancellationToken cancellationToken) =>
            Task.FromResult(_rolesById.TryGetValue(roleId, out var role) ? role : null);
    }
}
