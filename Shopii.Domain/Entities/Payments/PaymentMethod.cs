using System.ComponentModel.DataAnnotations;

namespace Shopii.Domain.Entities.Payments;

public class PaymentMethod
{
    [Required]
    [Key]
    public int PaymentMethodId { get; set; }

    [Required]
    [MaxLength(255)]
    public string Title { get; set; } = null!;

    [MaxLength(500)]
    public string? Note { get; set; }

    // Only active methods are offered at checkout, in the configured order.
    public bool IsActive { get; set; } = true;
    public int SortOrder { get; set; }
}
