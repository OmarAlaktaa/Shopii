using MediatR;
using Shopii.Application.Features.Storefront.DTOs;

namespace Shopii.Application.Features.Storefront.Queries.GetPaymentMethods
{
    public sealed record GetPaymentMethodsQuery : IRequest<IReadOnlyList<PaymentMethodDTO>>;
}
