/* Imperative translator bridge for non-React helpers (API client, formatters,
   authorization labels). LanguageProvider registers the active t() function. */

let current = (key) => key

export function setTranslator(fn) {
  current = typeof fn === 'function' ? fn : (key) => key
}

export function translate(key, params) {
  return current(key, params)
}
