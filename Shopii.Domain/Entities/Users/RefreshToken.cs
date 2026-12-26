namespace Shopii.Domain.Entities.Users
{
    public class RefreshToken
    {
        public string RefreshTokenId { get; set; } = null!;
        public string UserId { get; set; } = null!;
        public string TokenHash { get; set; } = null!;
        public string FamilyId { get; set; } = null!;
        public DateTime ExpiresAt { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime? RevokedAt { get; set; }
        public string? ReplacedByTokenId { get; set; }
        public string? Reason { get; set; }

        public User? User { get; set; }
    }
}
