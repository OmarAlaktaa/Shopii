using MediatR;
using Shopii.Application.Common.Authorization;
using Shopii.Application.Interfaces.Persistence;
using Shopii.Application.Interfaces.Services;

namespace Shopii.Application.Features.Products.Commands.DeleteProduct
{
    public class DeleteProductCommandHandler
        : IRequestHandler<DeleteProductCommand, bool>
    {
        private readonly IProductRepository _productRepository;
        private readonly ICurrentUserService _currentUserService;

        public DeleteProductCommandHandler(IProductRepository productRepository)
            : this(productRepository, new NullCurrentUserService())
        {
        }

        public DeleteProductCommandHandler(
            IProductRepository productRepository,
            ICurrentUserService currentUserService)
        {
            _productRepository = productRepository;
            _currentUserService = currentUserService;
        }

        public DeleteProductCommandHandler(
            ICurrentUserService currentUserService,
            IProductRepository productRepository)
            : this(productRepository, currentUserService)
        {
        }

        public async Task<bool> Handle(
            DeleteProductCommand request,
            CancellationToken cancellationToken)
        {
            var currentUserId = _currentUserService.UserId
                ?? throw new UnauthorizedException(
                    "A logged-in user is required.");

            if (!PermissionEvaluator.HasPermission(
                    _currentUserService.Role,
                    Permissions.ManageProducts))
            {
                throw new ForbiddenException(
                    "Only admins and managers can delete products.");
            }

            var deleted = await _productRepository.DeleteAsync(
                request.ProductId,
                cancellationToken);

            if (!deleted)
            {
                throw new NotFoundException(
                    $"Product with id '{request.ProductId}' was not found.");
            }

            return true;
        }

        private sealed class NullCurrentUserService : ICurrentUserService
        {
            public string? UserId => null;
            public string? Role => null;
            public bool IsAdmin => false;
        }
    }
}
