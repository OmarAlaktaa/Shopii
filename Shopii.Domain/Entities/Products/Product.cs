using Shopii.Domain.Common;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Shopii.Domain.Entities.Products;

public class Product : BaseEntity
{
    [Required]
    [Key]
    public string ProductId { get; set; } = null!;
    public string Name { get; set; } = null!;


    [Required]
    [ForeignKey(nameof(Brand))]
    public int BrandId { get; set; }
    public Brand? Brand { get; set; }
    
    [Required]
    [ForeignKey(nameof(Category))]
    public int CategoryId { get; set; }
    public Category? Category { get; set; }

    public decimal CostPrice { get; set; }
    public decimal SoldPrice { get; set; }

    // The "compare at" price is the presentation-only original price used to
    // show a discount badge. It is nullable because most products have no
    // strikethrough price.
    public decimal? CompareAtPrice { get; set; }

    public string Description { get; set; } = null!;

    // Storefront metadata lives with the product record so the React app can
    // stay free of hard-coded catalogue data.
    public string? Materials { get; set; }
    public int FeaturedRank { get; set; }
    public bool IsNew { get; set; }

    public List<ProductImage>? ProductImages { get; set; }

    public List<ProductVariant>? Variants { get; set; }

    public List<Review>? Reviews { get; set; }
}
