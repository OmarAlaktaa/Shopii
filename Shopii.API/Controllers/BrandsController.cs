using MediatR;
using Microsoft.AspNetCore.Mvc;
using Shopii.Application.Features.Storefront.Queries.GetBrands;

namespace Shopii.API.Controllers
{
    [Route("api/brands")]
    [ApiController]
    public class BrandsController : ControllerBase
    {
        private readonly IMediator _mediator;

        public BrandsController(IMediator mediator)
        {
            _mediator = mediator;
        }

        // GET: api/brands
        [HttpGet]
        public async Task<IActionResult> GetBrands(
            CancellationToken cancellationToken)
        {
            var brands = await _mediator.Send(
                new GetBrandsQuery(),
                cancellationToken);

            return Ok(brands);
        }
    }
}
