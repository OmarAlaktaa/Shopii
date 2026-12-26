using MediatR;
using Shopii.Application.Common.Authorization;
using Shopii.Application.Features.Orders.DTOs;
using Shopii.Application.Interfaces.Persistence;
using Shopii.Application.Interfaces.Services;

namespace Shopii.Application.Features.Orders.Queries.GetOrderById
{
    public class GetOrderByIdQueryHandler
        : IRequestHandler<GetOrderByIdQuery, OrderDTO?>
    {
        private readonly IOrderRepository _orderRepository;
        private readonly ICurrentUserService _currentUserService;

        public GetOrderByIdQueryHandler(
            IOrderRepository orderRepository,
            ICurrentUserService currentUserService)
        {
            _orderRepository = orderRepository;
            _currentUserService = currentUserService;
        }

        public async Task<OrderDTO?> Handle(
            GetOrderByIdQuery request,
            CancellationToken cancellationToken)
        {
            var userId = _currentUserService.UserId
                ?? throw new UnauthorizedException("A logged-in user is required.");

            var order = await _orderRepository.GetByIdAsync(
                request.OrderId,
                cancellationToken);

            if (order is null)
            {
                return null;
            }

            // Not the owner and not allowed to view all orders: pretend the
            // order does not exist so its existence is not leaked.
            if (order.UserId != userId && !PermissionEvaluator.HasPermission(
                    _currentUserService.Role,
                    Permissions.ViewAllOrders))
            {
                return null;
            }

            return order.ToDTO();
        }
    }
}
