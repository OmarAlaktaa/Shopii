using Shopii.Application.Features.Products.Commands.CreateProduct;
using Shopii.Application.Interfaces.Persistence;
using Shopii.Application.Features.Products.Commands.DeleteProduct;
using Shopii.Application.Features.Products.Commands.UpdateProduct;
using Shopii.Domain.Entities.Products;
using Shopii.Tests.Fakes;
using Xunit;

namespace Shopii.Tests
{
    public class ProductMutationAuthorizationTests
    {
        private sealed class ProductRepositoryDouble : IProductRepository
        {
            private readonly Dictionary<string, Product> _products = new();

            public void Seed(Product product) => _products[product.ProductId] = product;
            public int Count => _products.Count;
            public Product? Get(string productId) =>
                _products.TryGetValue(productId, out var product) ? product : null;

            public Task<Product?> GetByIdAsync(string productId, CancellationToken cancellationToken) =>
                Task.FromResult(Get(productId));

            public Task AddAsync(Product product, CancellationToken cancellationToken)
            {
                _products[product.ProductId] = product;
                return Task.CompletedTask;
            }

            public Task UpdateAsync(Product product, CancellationToken cancellationToken)
            {
                _products[product.ProductId] = product;
                return Task.CompletedTask;
            }

            public Task<bool> DeleteAsync(string productId, CancellationToken cancellationToken) =>
                Task.FromResult(_products.Remove(productId));

            public Task<(IReadOnlyList<Product> Products, int TotalCount)> GetPagedAsync(
                int pageNumber, int pageSize, CancellationToken cancellationToken = default) =>
                Task.FromResult(((IReadOnlyList<Product>)_products.Values.ToList(), _products.Count));
        }

        private static Product SeedProduct(string id) =>
            new Product
            {
                ProductId = id,
                Name = "Original",
                BrandId = 1,
                CategoryId = 1,
                CostPrice = 10m,
                SoldPrice = 20m,
                Description = "desc",
                CreatedAt = DateTime.UtcNow,
                CreatedByUserId = "another-user"
            };

        private static FakeCurrentUserService User(string id, string role) =>
            new FakeCurrentUserService
            {
                UserId = id,
                Role = role,
                IsAdmin = string.Equals(role, "Admin", StringComparison.OrdinalIgnoreCase)
            };

        private static CreateProductCommand NewProduct() =>
            new CreateProductCommand
            {
                Name = "New",
                BrandId = 1,
                CategoryId = 1,
                CostPrice = 5m,
                SoldPrice = 9m,
                Description = "new"
            };

        private static UpdateProductCommand UpdateProduct(string id) =>
            new UpdateProductCommand
            {
                ProductId = id,
                Name = "Updated",
                BrandId = 2,
                CategoryId = 2,
                CostPrice = 99m,
                SoldPrice = 199m,
                Description = "updated"
            };

        [Theory]
        [InlineData("Admin")]
        [InlineData("Manager")]
        public async Task Create_AllowedRole_CreatesProduct(string role)
        {
            var repo = new ProductRepositoryDouble();
            var current = User("user-1", role);
            var handler = new CreateProductCommandHandler(repo, current);

            var result = await handler.Handle(NewProduct(), CancellationToken.None);

            Assert.NotNull(result);
            Assert.Equal("user-1", repo.Get(result.ProductId)!.CreatedByUserId);
        }

        [Theory]
        [InlineData("Customer")]
        [InlineData("Support")]
        [InlineData("Seller")]
        public async Task Create_ForbiddenRole_ThrowsForbidden_AndDoesNotMutate(string role)
        {
            var repo = new ProductRepositoryDouble();
            var current = User("user-1", role);
            var handler = new CreateProductCommandHandler(repo, current);

            await Assert.ThrowsAsync<ForbiddenException>(() =>
                handler.Handle(NewProduct(), CancellationToken.None));

            Assert.Equal(0, repo.Count);
        }

        [Fact]
        public async Task Create_Unauthenticated_ThrowsUnauthorized()
        {
            var repo = new ProductRepositoryDouble();
            var current = new FakeCurrentUserService { UserId = null };
            var handler = new CreateProductCommandHandler(repo, current);

            await Assert.ThrowsAsync<UnauthorizedException>(() =>
                handler.Handle(NewProduct(), CancellationToken.None));
        }

        [Theory]
        [InlineData("Admin")]
        [InlineData("Manager")]
        public async Task Update_AllowedRole_UpdatesPricesRegardlessOfCreator(string role)
        {
            var repo = new ProductRepositoryDouble();
            repo.Seed(SeedProduct("p-1"));
            var current = User("manager-1", role);
            var handler = new UpdateProductCommandHandler(repo, current);

            var result = await handler.Handle(UpdateProduct("p-1"), CancellationToken.None);

            Assert.Equal(99m, result.CostPrice);
            Assert.Equal(199m, result.SoldPrice);
        }

        [Theory]
        [InlineData("Customer")]
        [InlineData("Support")]
        [InlineData("Seller")]
        public async Task Update_ForbiddenRole_ThrowsForbidden_AndDoesNotMutate(string role)
        {
            var repo = new ProductRepositoryDouble();
            repo.Seed(SeedProduct("p-1"));
            var current = User("user-1", role);
            var handler = new UpdateProductCommandHandler(repo, current);

            await Assert.ThrowsAsync<ForbiddenException>(() =>
                handler.Handle(UpdateProduct("p-1"), CancellationToken.None));

            var stored = repo.Get("p-1")!;
            Assert.Equal(10m, stored.CostPrice);
            Assert.Equal(20m, stored.SoldPrice);
            Assert.Equal("Original", stored.Name);
        }

        [Fact]
        public async Task Update_Unauthenticated_ThrowsUnauthorized()
        {
            var repo = new ProductRepositoryDouble();
            repo.Seed(SeedProduct("p-1"));
            var current = new FakeCurrentUserService { UserId = null };
            var handler = new UpdateProductCommandHandler(repo, current);

            await Assert.ThrowsAsync<UnauthorizedException>(() =>
                handler.Handle(UpdateProduct("p-1"), CancellationToken.None));
        }

        [Fact]
        public async Task Update_Missing_ThrowsNotFound()
        {
            var repo = new ProductRepositoryDouble();
            var current = User("admin-1", "Admin");
            var handler = new UpdateProductCommandHandler(repo, current);

            await Assert.ThrowsAsync<NotFoundException>(() =>
                handler.Handle(UpdateProduct("missing"), CancellationToken.None));
        }

        [Theory]
        [InlineData("Admin")]
        [InlineData("Manager")]
        public async Task Delete_AllowedRole_Deletes(string role)
        {
            var repo = new ProductRepositoryDouble();
            repo.Seed(SeedProduct("p-1"));
            var current = User("manager-1", role);
            var handler = new DeleteProductCommandHandler(repo, current);

            var result = await handler.Handle(new DeleteProductCommand("p-1"), CancellationToken.None);

            Assert.True(result);
            Assert.Null(repo.Get("p-1"));
        }

        [Theory]
        [InlineData("Customer")]
        [InlineData("Support")]
        [InlineData("Seller")]
        public async Task Delete_ForbiddenRole_ThrowsForbidden_AndDoesNotMutate(string role)
        {
            var repo = new ProductRepositoryDouble();
            repo.Seed(SeedProduct("p-1"));
            var current = User("user-1", role);
            var handler = new DeleteProductCommandHandler(repo, current);

            await Assert.ThrowsAsync<ForbiddenException>(() =>
                handler.Handle(new DeleteProductCommand("p-1"), CancellationToken.None));

            Assert.NotNull(repo.Get("p-1"));
        }

        [Fact]
        public async Task Delete_Unauthenticated_ThrowsUnauthorized()
        {
            var repo = new ProductRepositoryDouble();
            repo.Seed(SeedProduct("p-1"));
            var current = new FakeCurrentUserService { UserId = null };
            var handler = new DeleteProductCommandHandler(repo, current);

            await Assert.ThrowsAsync<UnauthorizedException>(() =>
                handler.Handle(new DeleteProductCommand("p-1"), CancellationToken.None));
        }

        [Fact]
        public async Task Delete_Missing_ThrowsNotFound()
        {
            var repo = new ProductRepositoryDouble();
            var current = User("admin-1", "Admin");
            var handler = new DeleteProductCommandHandler(repo, current);

            await Assert.ThrowsAsync<NotFoundException>(() =>
                handler.Handle(new DeleteProductCommand("missing"), CancellationToken.None));
        }
    }
}
