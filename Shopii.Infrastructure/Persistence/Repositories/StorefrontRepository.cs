using Microsoft.EntityFrameworkCore;
using Shopii.Application.Interfaces.Persistence;
using Shopii.Domain.Entities.Payments;
using Shopii.Domain.Entities.Products;

namespace Shopii.Infrastructure.Persistence.Repositories
{
    public class StorefrontRepository : IStorefrontRepository
    {
        private readonly ShopiiDbContext _context;

        public StorefrontRepository(ShopiiDbContext context)
        {
            _context = context;
        }

        public async Task<IReadOnlyList<Category>> GetCategoriesAsync(
            CancellationToken cancellationToken = default)
        {
            return await _context.Categories
                .AsNoTracking()
                .OrderBy(category => category.SortIndex)
                .ThenBy(category => category.Name)
                .ThenBy(category => category.CategoryId)
                .ToListAsync(cancellationToken);
        }

        public async Task<IReadOnlyList<Brand>> GetBrandsAsync(
            CancellationToken cancellationToken = default)
        {
            return await _context.Brands
                .AsNoTracking()
                .OrderBy(brand => brand.Name)
                .ThenBy(brand => brand.BrandId)
                .ToListAsync(cancellationToken);
        }

        public async Task<IReadOnlyList<PaymentMethod>> GetActivePaymentMethodsAsync(
            CancellationToken cancellationToken = default)
        {
            return await _context.PaymentMethods
                .AsNoTracking()
                .Where(paymentMethod => paymentMethod.IsActive)
                .OrderBy(paymentMethod => paymentMethod.SortOrder)
                .ThenBy(paymentMethod => paymentMethod.Title)
                .ToListAsync(cancellationToken);
        }

        public async Task<IReadOnlyList<Country>> GetCountriesAsync(
            CancellationToken cancellationToken = default)
        {
            return await _context.Countries
                .AsNoTracking()
                .OrderBy(country => country.Name)
                .ToListAsync(cancellationToken);
        }
    }
}
