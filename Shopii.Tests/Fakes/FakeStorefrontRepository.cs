using Shopii.Application.Interfaces.Persistence;
using Shopii.Domain.Entities.Payments;
using Shopii.Domain.Entities.Products;

namespace Shopii.Tests.Fakes
{
    public sealed class FakeStorefrontRepository : IStorefrontRepository
    {
        private readonly List<Brand> _brands = new();
        private readonly List<Category> _categories = new();
        private readonly List<PaymentMethod> _paymentMethods = new();
        private readonly List<Country> _countries = new();

        public void SeedBrands(params Brand[] brands) => _brands.AddRange(brands);

        public Task<IReadOnlyList<Brand>> GetBrandsAsync(
            CancellationToken cancellationToken = default) =>
            Task.FromResult<IReadOnlyList<Brand>>(_brands);

        public Task<IReadOnlyList<Category>> GetCategoriesAsync(
            CancellationToken cancellationToken = default) =>
            Task.FromResult<IReadOnlyList<Category>>(_categories);

        public Task<IReadOnlyList<PaymentMethod>> GetActivePaymentMethodsAsync(
            CancellationToken cancellationToken = default) =>
            Task.FromResult<IReadOnlyList<PaymentMethod>>(
                _paymentMethods.Where(method => method.IsActive).ToList());

        public Task<IReadOnlyList<Country>> GetCountriesAsync(
            CancellationToken cancellationToken = default) =>
            Task.FromResult<IReadOnlyList<Country>>(_countries);
    }
}
