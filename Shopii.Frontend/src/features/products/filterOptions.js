import { translate } from "../../services/localization/translator.js";

// Storefront filter configuration. These are UI choices, not catalogue rows.
export const SORT_OPTIONS = [
  { value: "featured", get label() { return translate("catalog.sort.edit") } },
  { value: "newest", get label() { return translate("catalog.sort.newest") } },
  { value: "price-asc", get label() { return translate("catalog.sort.priceAsc") } },
  { value: "price-desc", get label() { return translate("catalog.sort.priceDesc") } },
  { value: "rating", get label() { return translate("catalog.sort.rating") } },
  { value: "name", get label() { return translate("catalog.sort.name") } },
];

export const PRICE_BANDS = [
  { id: "under-25", get label() { return translate("catalog.band.under25") }, min: "", max: "25" },
  { id: "25-50", get label() { return translate("catalog.band.25to50") }, min: "25", max: "50" },
  { id: "50-150", get label() { return translate("catalog.band.50to150") }, min: "50", max: "150" },
  { id: "over-150", get label() { return translate("catalog.band.over150") }, min: "150", max: "" },
];

// Shopper vocabulary that is not in the API copy. Keyed by the category slug
// returned by the API so the catalogue itself stays entirely database-driven.
export const CATEGORY_SEARCH_TERMS = {
  beauty: "perfume parfum fragrance scent",
};
