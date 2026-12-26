/* Google Identity Services (GIS) loader. The script is official, loaded on
   demand, and only ever returns an ID token credential to the React layer;
   authentication is always completed server-side. */

import { translate } from '../localization/translator.js'

const GIS_SCRIPT_URL = 'https://accounts.google.com/gsi/client'
let scriptPromise = null

export function describeGoogleError(error) {
  const code = error?.body?.Code ?? error?.body?.code
  if (code === 'LinkRequired') return translate('google.linkRequired')
  return error?.message || translate('google.errorFallback')
}

export function getGoogleClientId() {
  return (import.meta.env.VITE_GOOGLE_CLIENT_ID || '').trim()
}

export function isGoogleSignInConfigured() {
  return Boolean(getGoogleClientId())
}

export function loadGoogleIdentityScript() {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Google Identity Services requires a browser.'))
  }

  if (window.google?.accounts?.id) {
    return Promise.resolve(window.google)
  }

  if (!scriptPromise) {
    scriptPromise = new Promise((resolve, reject) => {
      const existing = document.querySelector(`script[src="${GIS_SCRIPT_URL}"]`)
      const script = existing ?? document.createElement('script')

      if (!existing) {
        script.src = GIS_SCRIPT_URL
        script.async = true
        script.defer = true
      }

      script.addEventListener('load', () => {
        if (window.google?.accounts?.id) {
          resolve(window.google)
        } else {
          scriptPromise = null
          reject(new Error('Google Identity Services did not initialize.'))
        }
      }, { once: true })

      script.addEventListener('error', () => {
        scriptPromise = null
        reject(new Error('Failed to load Google Identity Services.'))
      }, { once: true })

      if (!existing) document.head.appendChild(script)
    })
  }

  return scriptPromise
}
