// Storefront filter configuration. These are UI choices, not catalogue rows.
export const SORT_OPTIONS = [
  { value: "featured", label: "The edit" },
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price, low to high" },
  { value: "price-desc", label: "Price, high to low" },
  { value: "rating", label: "Top rated" },
  { value: "name", label: "Name, A–Z" },
];

export const PRICE_BANDS = [
  { id: "under-25", label: "Under $25", min: "", max: "25" },
  { id: "25-50", label: "$25 – $50", min: "25", max: "50" },
  { id: "50-150", label: "$50 – $150", min: "50", max: "150" },
  { id: "over-150", label: "$150 +", min: "150", max: "" },
];

// Shopper vocabulary that is not in the API copy. Keyed by the category slug
// returned by the API so the catalogue itself stays entirely database-driven.
export const CATEGORY_SEARCH_TERMS = {
  beauty: "perfume parfum fragrance scent",
};
