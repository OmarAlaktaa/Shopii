using MediatR;
using Shopii.Application.Features.Storefront.DTOs;

namespace Shopii.Application.Features.Storefront.Queries.GetBrands
{
    public sealed record GetBrandsQuery : IRequest<IReadOnlyList<BrandDTO>>;
}
