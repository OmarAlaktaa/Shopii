import { useEffect, useRef, useState } from 'react'
import { useLanguage } from '../../context/LanguageContext.jsx'
import {
  getGoogleClientId,
  isGoogleSignInConfigured,
  loadGoogleIdentityScript,
} from '../../services/auth/googleIdentity.js'
import { Notice } from './PageParts.jsx'
import { Spinner } from './Spinner.jsx'

/**
 * Renders the official Google Identity Services button in popup mode.
 * The GIS callback hands the ID token to the caller; nothing about the
 * credential is decoded, persisted, or used as a Shopii session token.
 */
export function GoogleSignInButton({
  onCredential,
  disabled = false,
  showDivider = true,
}) {
  const { code, t } = useLanguage()
  const containerRef = useRef(null)
  const onCredentialRef = useRef(onCredential)
  const configured = isGoogleSignInConfigured()
  const [result, setResult] = useState({ code: null, status: 'loading' })
  const status = !configured
    ? 'unconfigured'
    : result.code === code
      ? result.status
      : 'loading'

  useEffect(() => {
    onCredentialRef.current = onCredential
  }, [onCredential])

  useEffect(() => {
    if (!configured) return

    let cancelled = false

    loadGoogleIdentityScript()
      .then((google) => {
        if (cancelled || !containerRef.current) return

        google.accounts.id.initialize({
          client_id: getGoogleClientId(),
          callback: (response) => {
            if (response?.credential) {
              onCredentialRef.current?.(response.credential)
            }
            // A missing credential means the user cancelled the popup.
          },
          auto_select: false,
          ux_mode: 'popup',
          context: 'signin',
          locale: code,
        })

        containerRef.current.replaceChildren()
        google.accounts.id.renderButton(containerRef.current, {
          theme: 'outline',
          size: 'large',
          shape: 'rectangular',
          text: 'continue_with',
          locale: code,
        })
        setResult({ code, status: 'ready' })
      })
      .catch(() => {
        if (!cancelled) setResult({ code, status: 'error' })
      })

    return () => {
      cancelled = true
    }
  }, [code, configured])

  useEffect(() => {
    if (disabled && status === 'ready' && window.google?.accounts?.id) {
      window.google.accounts.id.disableAutoSelect()
    }
  }, [disabled, status])

  if (status === 'unconfigured' || status === 'error') {
    return (
      <Notice tone="error" title={t('google.errorTitle')}>
        {t('google.configError')}
      </Notice>
    )
  }

  return (
    <div className={`google-signin${disabled ? ' google-signin--disabled' : ''}`}>
      {showDivider ? (
        <div className="auth-divider">
          <span>{t('google.divider')}</span>
        </div>
      ) : null}
      {status === 'loading' ? (
        <div className="google-signin__loading">
          <Spinner label={t('google.loadingLabel')} size="sm" />
        </div>
      ) : null}
      <div className="google-signin__button" ref={containerRef} aria-hidden={disabled} />
    </div>
  )
}
