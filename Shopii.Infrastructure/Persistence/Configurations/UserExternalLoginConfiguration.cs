using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Shopii.Domain.Entities.Users;

namespace Shopii.Infrastructure.Persistence.Configurations
{
    public class UserExternalLoginConfiguration : IEntityTypeConfiguration<UserExternalLogin>
    {
        public void Configure(EntityTypeBuilder<UserExternalLogin> builder)
        {
            builder.ToTable("UserExternalLogins");
            builder.HasKey(x => x.ExternalLoginId);
            builder.Property(x => x.ExternalLoginId).IsRequired();
            builder.Property(x => x.UserId).IsRequired();
            builder.Property(x => x.Provider).IsRequired().HasMaxLength(50);
            builder.Property(x => x.ProviderUserId).IsRequired().HasMaxLength(255);
            builder.Property(x => x.CreatedAt).IsRequired();

            builder.HasIndex(x => new { x.Provider, x.ProviderUserId })
                .IsUnique()
                .HasDatabaseName("IX_UserExternalLogins_Provider_ProviderUserId");
            builder.HasIndex(x => x.UserId)
                .HasDatabaseName("IX_UserExternalLogins_UserId");

            builder.HasOne(x => x.User)
                .WithMany()
                .HasForeignKey(x => x.UserId)
                .OnDelete(DeleteBehavior.Cascade);
        }
    }
}
