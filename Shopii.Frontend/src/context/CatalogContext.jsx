import { createContext, useContext, useMemo } from "react";
import { useApiResource } from "../hooks/useApiResource.js";
import {
  getCategories,
  getProducts,
} from "../services/products/productService.js";
import {
  normalizeCategory,
  normalizeProduct,
} from "../features/products/productModel.js";

const CatalogContext = createContext(null);

async function loadCatalog({ signal }) {
  const [productsResult, categories] = await Promise.all([
    getProducts({ pageNumber: 1, pageSize: 100, signal }),
    getCategories({ signal }),
  ]);

  return {
    products: productsResult?.items ?? [],
    categories: categories ?? [],
  };
}

export function CatalogProvider({ children }) {
  const resource = useApiResource(loadCatalog);

  const categories = useMemo(
    () =>
      (resource.data?.categories ?? [])
        .map(normalizeCategory)
        .sort(
          (a, b) =>
            a.sortIndex - b.sortIndex ||
            a.name.localeCompare(b.name, "en", { sensitivity: "base" }),
        ),
    [resource.data],
  );

  const categoryById = useMemo(
    () => new Map(categories.map((category) => [category.id, category])),
    [categories],
  );

  const products = useMemo(
    () =>
      (resource.data?.products ?? [])
        .map((product) => normalizeProduct(product, categoryById))
        .sort((a, b) => a.meta.featured - b.meta.featured),
    [resource.data, categoryById],
  );

  const navCategories = useMemo(
    () =>
      categories
        .filter((category) => category.showInNav)
        .sort((a, b) => a.sortIndex - b.sortIndex),
    [categories],
  );

  const productById = useMemo(
    () => new Map(products.map((product) => [product.productId, product])),
    [products],
  );

  const value = useMemo(
    () => ({
      products,
      categories,
      navCategories,
      categoryById,
      productById,
      status: resource.status,
      error: resource.error,
      reload: resource.reload,
      isLoading: resource.isLoading,
    }),
    [
      products,
      categories,
      navCategories,
      categoryById,
      productById,
      resource.status,
      resource.error,
      resource.reload,
      resource.isLoading,
    ],
  );

  return (
    <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>
  );
}

export function useCatalogContext() {
  const context = useContext(CatalogContext);
  if (!context) {
    throw new Error("useCatalogContext must be used inside CatalogProvider");
  }
  return context;
}
