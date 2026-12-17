using MediatR;
using Microsoft.AspNetCore.Mvc;
using Shopii.Application.Features.Storefront.Queries.GetPaymentMethods;

namespace Shopii.API.Controllers
{
    [Route("api/payment-methods")]
    [ApiController]
    public class PaymentMethodsController : ControllerBase
    {
        private readonly IMediator _mediator;

        public PaymentMethodsController(IMediator mediator)
        {
            _mediator = mediator;
        }

        // GET: api/payment-methods
        [HttpGet]
        public async Task<IActionResult> GetPaymentMethods(
            CancellationToken cancellationToken)
        {
            var paymentMethods = await _mediator.Send(
                new GetPaymentMethodsQuery(),
                cancellationToken);

            return Ok(paymentMethods);
        }
    }
}
