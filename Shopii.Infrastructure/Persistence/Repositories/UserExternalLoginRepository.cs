using Microsoft.EntityFrameworkCore;
using Shopii.Application.Interfaces.Persistence;
using Shopii.Domain.Entities.Users;

namespace Shopii.Infrastructure.Persistence.Repositories
{
    public class UserExternalLoginRepository : IUserExternalLoginRepository
    {
        private readonly ShopiiDbContext _db;

        public UserExternalLoginRepository(ShopiiDbContext db)
        {
            _db = db;
        }

        public async Task<UserExternalLogin?> GetByProviderUserIdAsync(string provider, string providerUserId, CancellationToken cancellationToken)
        {
            return await _db.UserExternalLogins
                .Include(x => x.User)
                .ThenInclude(u => u!.Role)
                .FirstOrDefaultAsync(x => x.Provider == provider && x.ProviderUserId == providerUserId, cancellationToken);
        }

        public async Task<IReadOnlyList<UserExternalLogin>> GetByUserIdAsync(string userId, CancellationToken cancellationToken)
        {
            return await _db.UserExternalLogins
                .Where(x => x.UserId == userId)
                .OrderBy(x => x.Provider)
                .ToListAsync(cancellationToken);
        }

        public async Task AddAsync(UserExternalLogin externalLogin, CancellationToken cancellationToken)
        {
            await _db.UserExternalLogins.AddAsync(externalLogin, cancellationToken);
        }

        public async Task AddWithNewUserAsync(User user, UserExternalLogin externalLogin, CancellationToken cancellationToken)
        {
            user.Email = user.Email.Trim().ToLowerInvariant();

            await _db.Users.AddAsync(user, cancellationToken);
            await _db.UserExternalLogins.AddAsync(externalLogin, cancellationToken);
            await _db.SaveChangesAsync(cancellationToken);
        }

        public Task SaveChangesAsync(CancellationToken cancellationToken)
        {
            return _db.SaveChangesAsync(cancellationToken);
        }
    }
}
