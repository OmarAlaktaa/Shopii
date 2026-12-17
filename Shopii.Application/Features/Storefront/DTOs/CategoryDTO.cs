namespace Shopii.Application.Features.Storefront.DTOs
{
    public class CategoryDTO
    {
        public int CategoryId { get; set; }
        public string Name { get; set; } = null!;
        public int? ParentCategoryId { get; set; }
        public string? Slug { get; set; }
        public string? Blurb { get; set; }
        public string? PreviewImage { get; set; }
        public int SortIndex { get; set; }
        public bool ShowInNav { get; set; }
    }
}
