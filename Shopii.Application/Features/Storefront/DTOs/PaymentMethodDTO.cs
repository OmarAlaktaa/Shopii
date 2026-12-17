namespace Shopii.Application.Features.Storefront.DTOs
{
    public class PaymentMethodDTO
    {
        public int PaymentMethodId { get; set; }
        public string Name { get; set; } = null!;
        public string? Note { get; set; }
        public bool IsActive { get; set; }
        public int SortOrder { get; set; }
    }
}
