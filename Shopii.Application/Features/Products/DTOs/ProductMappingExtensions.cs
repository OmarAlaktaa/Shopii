using Shopii.Domain.Entities.Products;

namespace Shopii.Application.Features.Products.DTOs
{
    public static class ProductMappingExtensions
    {
        public static ProductDTO ToDTO(this Product product)
        {
            var reviews = product.Reviews ?? new List<Review>();
            var images = product.ProductImages?
                .OrderBy(image => image.ImageId)
                .Select(image => image.ImagePath)
                .Where(path => !string.IsNullOrWhiteSpace(path))
                .ToList() ?? new List<string>();

            return new ProductDTO
            {
                ProductId = product.ProductId,
                Name = product.Name,
                BrandId = product.BrandId,
                BrandName = product.Brand?.Name ?? string.Empty,
                CategoryId = product.CategoryId,
                CategoryName = product.Category?.Name ?? string.Empty,
                CategorySlug = product.Category?.Slug,
                CostPrice = product.CostPrice,
                SoldPrice = product.SoldPrice,
                CompareAtPrice = product.CompareAtPrice,
                Description = product.Description,
                Materials = product.Materials,
                FeaturedRank = product.FeaturedRank,
                IsNew = product.IsNew,
                Images = images,
                StockQuantity = product.Variants?.Sum(variant => variant.StockQuantity) ?? 0,
                RatingAverage = reviews.Count > 0
                    ? Math.Round(
                        reviews.Average(review => (double)review.Rating),
                        1,
                        MidpointRounding.AwayFromZero)
                    : 0,
                ReviewCount = reviews.Count,
                CreatedAt = product.CreatedAt,
                UpdatedAt = product.UpdatedAt
            };
        }
    }
}
