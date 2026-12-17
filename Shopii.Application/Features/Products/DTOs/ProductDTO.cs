namespace Shopii.Application.Features.Products.DTOs
{
    public class ProductDTO
    {
        public string ProductId { get; set; } = null!;
        public string Name { get; set; } = null!;
        public int BrandId { get; set; }
        public string BrandName { get; set; } = string.Empty;
        public int CategoryId { get; set; }
        public string CategoryName { get; set; } = string.Empty;
        public string? CategorySlug { get; set; }
        public decimal CostPrice { get; set; }
        public decimal SoldPrice { get; set; }
        public decimal? CompareAtPrice { get; set; }
        public string Description { get; set; } = null!;
        public string? Materials { get; set; }
        public int FeaturedRank { get; set; }
        public bool IsNew { get; set; }
        public List<string> Images { get; set; } = new();
        public int StockQuantity { get; set; }
        public double RatingAverage { get; set; }
        public int ReviewCount { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime? UpdatedAt { get; set; }
    }
}
