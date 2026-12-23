using Shopii.Application.Features.Storefront.Queries.GetBrands;
using Shopii.Domain.Entities.Products;
using Shopii.Tests.Fakes;
using Xunit;

namespace Shopii.Tests
{
    public class GetBrandsQueryHandlerTests
    {
        [Fact]
        public async Task Handle_ReturnsMappedBrands()
        {
            var repo = new FakeStorefrontRepository();
            repo.SeedBrands(
                new Brand { BrandId = 1, Name = "Aurora" },
                new Brand { BrandId = 2, Name = "Nord" });

            var handler = new GetBrandsQueryHandler(repo);

            var result = await handler.Handle(
                new GetBrandsQuery(),
                CancellationToken.None);

            Assert.Equal(2, result.Count);
            Assert.Equal(1, result[0].BrandId);
            Assert.Equal("Aurora", result[0].Name);
            Assert.Equal(2, result[1].BrandId);
            Assert.Equal("Nord", result[1].Name);
        }

        [Fact]
        public async Task Handle_WhenNoBrandsExist_ReturnsEmptyList()
        {
            var handler = new GetBrandsQueryHandler(new FakeStorefrontRepository());

            var result = await handler.Handle(
                new GetBrandsQuery(),
                CancellationToken.None);

            Assert.Empty(result);
        }
    }
}
