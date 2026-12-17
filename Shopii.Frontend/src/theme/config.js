/* Configured default theme.
   The header can switch between light and dark for the current session.
   That choice is not persisted, so a reload returns to this default.

   Optional env override for local preview:
   VITE_THEME_MODE   light | dark */

export const THEME_MODES = ['light', 'dark']

const env = import.meta.env ?? {}

function pick(value, allowed, fallback) {
  return allowed.includes(value) ? value : fallback
}

export const themeConfig = {
  mode: pick(env.VITE_THEME_MODE, THEME_MODES, 'light'),
}
