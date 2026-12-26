import { translate } from '../../services/localization/translator.js'
export function normalizeCategory(category) {
  const id = Number(category?.categoryId ?? category?.id ?? 0);
  const sortIndex = Number(category?.sortIndex ?? 0);

  return {
    id,
    name: category?.name ?? category?.title ?? translate('common.brand'),
    slug: category?.slug ?? "",
    blurb: category?.blurb ?? "",
    previewImage: category?.previewImage ?? "",
    index: sortIndex > 0 ? String(sortIndex).padStart(2, translate('catalog.minPlaceholder')) : "",
    sortIndex,
    showInNav: Boolean(category?.showInNav),
    parentCategoryId:
      category?.parentCategoryId === null || category?.parentCategoryId === undefined
        ? null
        : Number(category.parentCategoryId),
  };
}

export function normalizeProduct(product, categoryById = new Map()) {
  const categoryId = Number(product.categoryId);
  const category =
    categoryById.get(categoryId) ??
    normalizeCategory({
      categoryId,
      name: product.categoryName,
      slug: product.categorySlug,
    });

  const soldPrice = Number(product.soldPrice ?? 0);
  const compareAtPrice =
    product.compareAtPrice === null || product.compareAtPrice === undefined
      ? null
      : Number(product.compareAtPrice);
  const stock = Number(product.stockQuantity ?? 0);
  const rating = Number(product.ratingAverage ?? 0);
  const reviewCount = Number(product.reviewCount ?? 0);
  const featured = Number(product.featuredRank ?? 0);
  const isNew = Boolean(product.isNew);
  const images = Array.isArray(product.images)
    ? product.images.filter(Boolean)
    : [];
  const discount =
    compareAtPrice && compareAtPrice > soldPrice
      ? Math.round(((compareAtPrice - soldPrice) / compareAtPrice) * 100)
      : 0;

  return {
    ...product,
    productId: product.productId,
    name: product.name,
    title: product.name,
    brandName: product.brandName || translate('common.brand'),
    categoryId,
    category,
    meta: {
      sourceId: product.productId,
      sourceTitle: product.name,
      slug: product.categorySlug ?? product.productId,
      title: product.name,
      brandId: product.brandId,
      brandName: product.brandName || translate('common.brand'),
      categoryId,
      price: soldPrice,
      compareAtPrice,
      costPrice: Number(product.costPrice ?? 0),
      description: product.description,
      materials: product.materials ?? "",
      rating,
      reviewCount,
      stock,
      featured,
      isNew,
      discount,
      images,
    },
  };
}
