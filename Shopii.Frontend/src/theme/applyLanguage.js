import { translate } from '../services/localization/translator.js'

/* Applies the active language to the document. Mirrors applyTheme.js:
   language is session-only, with no localStorage persistence. */
export function applyLanguage(code, dir = 'ltr') {
  const root = document.documentElement
  root.lang = code
  root.dir = dir

  const description = document.querySelector('meta[name="description"]')
  if (description) description.content = translate('common.site.description')
}
