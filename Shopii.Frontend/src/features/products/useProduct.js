import { useCallback, useMemo } from "react";
import { useCatalogContext } from "../../context/CatalogContext.jsx";
import { useApiResource } from "../../hooks/useApiResource.js";
import { getProduct } from "../../services/products/productService.js";
import { normalizeProduct } from "./productModel.js";

export function useProduct(productId) {
  const { categoryById } = useCatalogContext();
  const load = useCallback(
    ({ signal }) => getProduct(productId, { signal }),
    [productId],
  );
  const resource = useApiResource(load);

  const product = useMemo(
    () =>
      resource.data
        ? normalizeProduct(resource.data, categoryById)
        : null,
    [resource.data, categoryById],
  );

  return { ...resource, product };
}
