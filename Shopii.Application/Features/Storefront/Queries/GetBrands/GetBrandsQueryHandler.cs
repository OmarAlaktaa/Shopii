using MediatR;
using Shopii.Application.Features.Storefront.DTOs;
using Shopii.Application.Interfaces.Persistence;

namespace Shopii.Application.Features.Storefront.Queries.GetBrands
{
    public sealed class GetBrandsQueryHandler
        : IRequestHandler<GetBrandsQuery, IReadOnlyList<BrandDTO>>
    {
        private readonly IStorefrontRepository _storefrontRepository;

        public GetBrandsQueryHandler(IStorefrontRepository storefrontRepository)
        {
            _storefrontRepository = storefrontRepository;
        }

        public async Task<IReadOnlyList<BrandDTO>> Handle(
            GetBrandsQuery request,
            CancellationToken cancellationToken)
        {
            var brands = await _storefrontRepository
                .GetBrandsAsync(cancellationToken);

            return brands
                .Select(brand => brand.ToDTO())
                .ToList();
        }
    }
}
