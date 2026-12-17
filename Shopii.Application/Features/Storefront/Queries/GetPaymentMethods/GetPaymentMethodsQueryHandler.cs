using MediatR;
using Shopii.Application.Features.Storefront.DTOs;
using Shopii.Application.Interfaces.Persistence;

namespace Shopii.Application.Features.Storefront.Queries.GetPaymentMethods
{
    public sealed class GetPaymentMethodsQueryHandler
        : IRequestHandler<GetPaymentMethodsQuery, IReadOnlyList<PaymentMethodDTO>>
    {
        private readonly IStorefrontRepository _storefrontRepository;

        public GetPaymentMethodsQueryHandler(IStorefrontRepository storefrontRepository)
        {
            _storefrontRepository = storefrontRepository;
        }

        public async Task<IReadOnlyList<PaymentMethodDTO>> Handle(
            GetPaymentMethodsQuery request,
            CancellationToken cancellationToken)
        {
            var paymentMethods = await _storefrontRepository
                .GetActivePaymentMethodsAsync(cancellationToken);

            return paymentMethods
                .Select(paymentMethod => paymentMethod.ToDTO())
                .ToList();
        }
    }
}
