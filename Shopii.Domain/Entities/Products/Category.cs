using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Shopii.Domain.Entities.Products;

public class Category
{
    [Required]
    [Key]
    public int CategoryId { get; set; }

    [Required]
    public string Name { get; set; } = null!;

    [ForeignKey(nameof(ParentCategory))]
    public int? ParentCategoryId { get; set; }

    public Category? ParentCategory { get; set; }

    // Presentation fields for the curated storefront departments.
    public string? Slug { get; set; }
    public string? Blurb { get; set; }
    public string? PreviewImage { get; set; }
    public int SortIndex { get; set; }
    public bool ShowInNav { get; set; }
}
