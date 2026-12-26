using Shopii.Domain.Entities.Users;

namespace Shopii.Application.Interfaces.Persistence
{
    public interface IUserExternalLoginRepository
    {
        Task<UserExternalLogin?> GetByProviderUserIdAsync(string provider, string providerUserId, CancellationToken cancellationToken);
        Task<IReadOnlyList<UserExternalLogin>> GetByUserIdAsync(string userId, CancellationToken cancellationToken);
        Task AddAsync(UserExternalLogin externalLogin, CancellationToken cancellationToken);
        Task AddWithNewUserAsync(User user, UserExternalLogin externalLogin, CancellationToken cancellationToken);
        Task SaveChangesAsync(CancellationToken cancellationToken);
    }
}
