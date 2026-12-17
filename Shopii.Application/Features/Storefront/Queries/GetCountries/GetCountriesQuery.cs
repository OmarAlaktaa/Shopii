using MediatR;
using Shopii.Application.Features.Storefront.DTOs;

namespace Shopii.Application.Features.Storefront.Queries.GetCountries
{
    public sealed record GetCountriesQuery : IRequest<IReadOnlyList<CountryDTO>>;
}
