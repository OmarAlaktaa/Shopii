using Shopii.Domain.Entities.Payments;
using Shopii.Domain.Entities.Products;

namespace Shopii.Application.Interfaces.Persistence
{
    public interface IStorefrontRepository
    {
        Task<IReadOnlyList<Category>> GetCategoriesAsync(
            CancellationToken cancellationToken = default);

        Task<IReadOnlyList<Brand>> GetBrandsAsync(
            CancellationToken cancellationToken = default);

        Task<IReadOnlyList<PaymentMethod>> GetActivePaymentMethodsAsync(
            CancellationToken cancellationToken = default);

        Task<IReadOnlyList<Country>> GetCountriesAsync(
            CancellationToken cancellationToken = default);
    }
}
