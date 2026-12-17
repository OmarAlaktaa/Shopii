using MediatR;
using Shopii.Application.Features.Storefront.DTOs;

namespace Shopii.Application.Features.Storefront.Queries.GetCategories
{
    public sealed record GetCategoriesQuery : IRequest<IReadOnlyList<CategoryDTO>>;
}
