using Shopii.Domain.Entities.Payments;
using Shopii.Domain.Entities.Products;

namespace Shopii.Application.Features.Storefront.DTOs
{
    public static class StorefrontMappingExtensions
    {
        public static CategoryDTO ToDTO(this Category category)
        {
            return new CategoryDTO
            {
                CategoryId = category.CategoryId,
                Name = category.Name,
                ParentCategoryId = category.ParentCategoryId,
                Slug = category.Slug,
                Blurb = category.Blurb,
                PreviewImage = category.PreviewImage,
                SortIndex = category.SortIndex,
                ShowInNav = category.ShowInNav
            };
        }

        public static PaymentMethodDTO ToDTO(this PaymentMethod paymentMethod)
        {
            return new PaymentMethodDTO
            {
                PaymentMethodId = paymentMethod.PaymentMethodId,
                Name = paymentMethod.Title,
                Note = paymentMethod.Note,
                IsActive = paymentMethod.IsActive,
                SortOrder = paymentMethod.SortOrder
            };
        }

        public static CountryDTO ToDTO(this Country country)
        {
            return new CountryDTO
            {
                CountryId = country.CountryId,
                Name = country.Name
            };
        }
    }
}
