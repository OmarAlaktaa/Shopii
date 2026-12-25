import { translate } from '../services/localization/translator.js'
// Static presentation copy. Catalogue records, images,
// categories, payment methods, ratings, and stock come from the API.

export const SITE = {
  get name() {
    return translate('common.brand')
  },
  get volume() {
    return translate('common.site.volume')
  },
  get season() {
    return translate('common.site.season')
  },
  get tagline() {
    return translate('common.site.tagline')
  },
  get description() {
    return translate('common.site.description')
  },
};

export const ORDER_STATUS_TONES = {
  1: "pending",
  2: "progress",
  3: "progress",
  4: "progress",
  5: "progress",
  6: "progress",
  7: "complete",
  8: "cancelled",
  9: "muted",
  10: "muted",
  11: "cancelled",
};
