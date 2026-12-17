using MediatR;
using Microsoft.AspNetCore.Mvc;
using Shopii.Application.Features.Storefront.Queries.GetCategories;

namespace Shopii.API.Controllers
{
    [Route("api/categories")]
    [ApiController]
    public class CategoriesController : ControllerBase
    {
        private readonly IMediator _mediator;

        public CategoriesController(IMediator mediator)
        {
            _mediator = mediator;
        }

        // GET: api/categories
        [HttpGet]
        public async Task<IActionResult> GetCategories(
            CancellationToken cancellationToken)
        {
            var categories = await _mediator.Send(
                new GetCategoriesQuery(),
                cancellationToken);

            return Ok(categories);
        }
    }
}
