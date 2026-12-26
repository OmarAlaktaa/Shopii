using Shopii.Application.Interfaces.Persistence;
using Shopii.Domain.Entities.Users;

namespace Shopii.Tests.Fakes
{
    public sealed class FakeUserExternalLoginRepository : IUserExternalLoginRepository
    {
        private readonly List<UserExternalLogin> _logins = new();
        private readonly FakeUserRepository? _users;

        // Mirrors the shared ShopiiDbContext used by the real EF implementation
        // so AddWithNewUserAsync persists both records atomically.
        public FakeUserExternalLoginRepository(FakeUserRepository? users = null) => _users = users;

        public void Seed(UserExternalLogin login) => _logins.Add(login);

        public IReadOnlyList<UserExternalLogin> All => _logins;

        public Task<UserExternalLogin?> GetByProviderUserIdAsync(
            string provider,
            string providerUserId,
            CancellationToken cancellationToken) =>
            Task.FromResult(_logins.FirstOrDefault(x =>
                x.Provider == provider && x.ProviderUserId == providerUserId));

        public Task<IReadOnlyList<UserExternalLogin>> GetByUserIdAsync(
            string userId,
            CancellationToken cancellationToken) =>
            Task.FromResult<IReadOnlyList<UserExternalLogin>>(
                _logins.Where(x => x.UserId == userId).ToList());

        public Task AddAsync(UserExternalLogin externalLogin, CancellationToken cancellationToken)
        {
            _logins.Add(externalLogin);
            return Task.CompletedTask;
        }

        public Task AddWithNewUserAsync(
            User user,
            UserExternalLogin externalLogin,
            CancellationToken cancellationToken)
        {
            _users?.Seed(user);
            _logins.Add(externalLogin);
            return Task.CompletedTask;
        }

        public Task SaveChangesAsync(CancellationToken cancellationToken) =>
            Task.CompletedTask;
    }
}
