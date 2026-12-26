using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Shopii.Domain.Entities.Users;

namespace Shopii.Infrastructure.Persistence.Configurations
{
    public class RefreshTokenConfiguration : IEntityTypeConfiguration<RefreshToken>
    {
        public void Configure(EntityTypeBuilder<RefreshToken> builder)
        {
            builder.ToTable("RefreshTokens");
            builder.HasKey(x => x.RefreshTokenId);
            builder.Property(x => x.RefreshTokenId).IsRequired();
            builder.Property(x => x.UserId).IsRequired();
            builder.Property(x => x.TokenHash).IsRequired();
            builder.Property(x => x.FamilyId).IsRequired();
            builder.Property(x => x.ExpiresAt).IsRequired();
            builder.Property(x => x.CreatedAt).IsRequired();
            builder.Property(x => x.Reason).HasMaxLength(100);

            builder.HasIndex(x => x.TokenHash).IsUnique().HasDatabaseName("IX_RefreshTokens_TokenHash");
            builder.HasIndex(x => x.UserId).HasDatabaseName("IX_RefreshTokens_UserId");
            builder.HasIndex(x => x.FamilyId).HasDatabaseName("IX_RefreshTokens_FamilyId");

            builder.HasOne(x => x.User)
                .WithMany()
                .HasForeignKey(x => x.UserId)
                .OnDelete(DeleteBehavior.Cascade);
        }
    }
}
