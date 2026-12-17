using MediatR;
using Shopii.Application.Features.Storefront.DTOs;
using Shopii.Application.Interfaces.Persistence;

namespace Shopii.Application.Features.Storefront.Queries.GetCountries
{
    public sealed class GetCountriesQueryHandler
        : IRequestHandler<GetCountriesQuery, IReadOnlyList<CountryDTO>>
    {
        private readonly IStorefrontRepository _storefrontRepository;

        public GetCountriesQueryHandler(IStorefrontRepository storefrontRepository)
        {
            _storefrontRepository = storefrontRepository;
        }

        public async Task<IReadOnlyList<CountryDTO>> Handle(
            GetCountriesQuery request,
            CancellationToken cancellationToken)
        {
            var countries = await _storefrontRepository
                .GetCountriesAsync(cancellationToken);

            return countries
                .Select(country => country.ToDTO())
                .ToList();
        }
    }
}
