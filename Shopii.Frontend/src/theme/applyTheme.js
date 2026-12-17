import { themeConfig } from './config.js'

const FALLBACK_THEME_COLOR = {
  light: '#f4f0e6',
  dark: '#14130f',
}

/* Applies the configured theme to the document. Call this once
   before React mounts; the rest of the palette is handled by CSS variables. */
export function applyTheme(config = themeConfig) {
  const root = document.documentElement

  root.dataset.theme = config.mode

  const meta = document.querySelector('meta[name="theme-color"]')
  if (!meta) return

  const background = window
    .getComputedStyle(root)
    .getPropertyValue('--background')
    .trim()

  meta.setAttribute(
    'content',
    background || FALLBACK_THEME_COLOR[config.mode] || FALLBACK_THEME_COLOR.light,
  )
}
