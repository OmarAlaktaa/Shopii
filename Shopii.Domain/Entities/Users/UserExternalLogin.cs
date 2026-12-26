namespace Shopii.Domain.Entities.Users
{
    public class UserExternalLogin
    {
        public string ExternalLoginId { get; set; } = null!;
        public string UserId { get; set; } = null!;
        public string Provider { get; set; } = null!;
        public string ProviderUserId { get; set; } = null!;
        public DateTime CreatedAt { get; set; }

        public User? User { get; set; }
    }
}
