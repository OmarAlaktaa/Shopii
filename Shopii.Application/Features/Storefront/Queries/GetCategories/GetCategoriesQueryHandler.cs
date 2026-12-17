using MediatR;
using Shopii.Application.Features.Storefront.DTOs;
using Shopii.Application.Interfaces.Persistence;

namespace Shopii.Application.Features.Storefront.Queries.GetCategories
{
    public sealed class GetCategoriesQueryHandler
        : IRequestHandler<GetCategoriesQuery, IReadOnlyList<CategoryDTO>>
    {
        private readonly IStorefrontRepository _storefrontRepository;

        public GetCategoriesQueryHandler(IStorefrontRepository storefrontRepository)
        {
            _storefrontRepository = storefrontRepository;
        }

        public async Task<IReadOnlyList<CategoryDTO>> Handle(
            GetCategoriesQuery request,
            CancellationToken cancellationToken)
        {
            var categories = await _storefrontRepository
                .GetCategoriesAsync(cancellationToken);

            return categories
                .Select(category => category.ToDTO())
                .ToList();
        }
    }
}
