using MediatR;
using Microsoft.AspNetCore.Mvc;
using Shopii.Application.Features.Storefront.Queries.GetCountries;

namespace Shopii.API.Controllers
{
    [Route("api/countries")]
    [ApiController]
    public class CountriesController : ControllerBase
    {
        private readonly IMediator _mediator;

        public CountriesController(IMediator mediator)
        {
            _mediator = mediator;
        }

        // GET: api/countries
        [HttpGet]
        public async Task<IActionResult> GetCountries(
            CancellationToken cancellationToken)
        {
            var countries = await _mediator.Send(
                new GetCountriesQuery(),
                cancellationToken);

            return Ok(countries);
        }
    }
}
