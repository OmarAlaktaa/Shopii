import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { useLanguage } from '../context/LanguageContext.jsx'
import { useToast } from '../context/ToastContext.jsx'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'
import { safeInternalPath } from '../utils/format.js'
import { PasswordField, TextField } from '../components/common/Field.jsx'
import { GoogleSignInButton } from '../components/common/GoogleSignInButton.jsx'
import { describeGoogleError } from '../services/auth/googleIdentity.js'
import { Spinner } from '../components/common/Spinner.jsx'
import { PageLoader } from '../components/common/Spinner.jsx'
import { Notice } from '../components/common/PageParts.jsx'
import { AuthShell } from '../components/layout/AuthShell.jsx'
import { translate } from '../services/localization/translator.js'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function LoginPage() {
  const { t } = useLanguage()
  useDocumentTitle(t('login.doc.title'))
  const { signIn, signInWithGoogle, isAuthenticated, isInitializing } = useAuth()
  const { pushToast } = useToast()
  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams] = useSearchParams()

  const from = location.state?.from
  const fromPath = from ? `${from.pathname}${from.search ?? ''}` : null
  const returnTo = safeInternalPath(fromPath || searchParams.get('returnTo'), '/')

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [googleBusy, setGoogleBusy] = useState(false)

  if (isInitializing) {
    return (
      <div className="container section">
        <PageLoader label={t('common.loading.session')} />
      </div>
    )
  }

  if (isAuthenticated) {
    return <Navigate to={returnTo} replace />
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const nextErrors = {}
    if (!email.trim()) nextErrors.email = translate('login.validation.emailRequired')
    else if (!EMAIL_PATTERN.test(email.trim())) nextErrors.email = translate('login.validation.emailInvalid')
    if (!password) nextErrors.password = translate('login.validation.password')

    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    setFormError('')
    setSubmitting(true)
    try {
      await signIn(email.trim(), password)
      pushToast(translate('login.toast'), 'success')
      navigate(returnTo, { replace: true })
    } catch (caught) {
      setFormError(caught.message || translate('login.errorFallback'))
    } finally {
      setSubmitting(false)
    }
  }

  async function handleGoogleCredential(idToken) {
    setFormError('')
    setGoogleBusy(true)
    try {
      await signInWithGoogle(idToken)
      pushToast(translate('login.toast'), 'success')
      navigate(returnTo, { replace: true })
    } catch (caught) {
      setFormError(describeGoogleError(caught))
    } finally {
      setGoogleBusy(false)
    }
  }

  return (
    <AuthShell
      eyebrow={t('login.welcome')}
      title={t('login.title')}
      lede={t('login.lede')}
      footer={
        <p className="auth-switch">
          {t('login.newHere')}{' '}
          <Link to={`/register${returnTo !== '/' ? `?returnTo=${encodeURIComponent(returnTo)}` : ''}`}>
            {t('login.createAccount')}
          </Link>
        </p>
      }
    >
      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        {formError ? (
          <Notice tone="error" title={t('login.errorTitle')}>
            {formError}
          </Notice>
        ) : null}

        <TextField
          id="login-email"
          name="email"
          label={t('login.email')}
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          error={errors.email}
          autoFocus
        />

        <PasswordField
          id="login-password"
          name="password"
          label={t('login.password')}
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          error={errors.password}
        />

        <button type="submit" className="btn btn--dark btn--wide" disabled={submitting || googleBusy}>
          {submitting ? (
            <>
              <Spinner label={t('login.signingInLabel')} size="sm" /> {t('login.signingIn')}
            </>
          ) : (
            t('login.button')
          )}
        </button>
      </form>

      <GoogleSignInButton
        onCredential={handleGoogleCredential}
        disabled={submitting || googleBusy}
      />
    </AuthShell>
  )
}
