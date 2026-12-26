import { useState } from 'react'
import { Link, Navigate, useLocation, useSearchParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { useLanguage } from '../context/LanguageContext.jsx'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'
import { useToast } from '../context/ToastContext.jsx'
import { useNavigate } from 'react-router-dom'
import { safeInternalPath } from '../utils/format.js'
import { PasswordField, TextField } from '../components/common/Field.jsx'
import { GoogleSignInButton } from '../components/common/GoogleSignInButton.jsx'
import { describeGoogleError } from '../services/auth/googleIdentity.js'
import { Icon } from '../components/common/Icon.jsx'
import { Notice } from '../components/common/PageParts.jsx'
import { PageLoader, Spinner } from '../components/common/Spinner.jsx'
import { AuthShell } from '../components/layout/AuthShell.jsx'
import { translate } from '../services/localization/translator.js'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function RegisterPage() {
  const { t } = useLanguage()
  useDocumentTitle(t('register.doc.title'))
  const { signUp, signInWithGoogle, isAuthenticated, isInitializing } = useAuth()
  const { pushToast } = useToast()
  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams] = useSearchParams()

  const from = location.state?.from
  const fromPath = from ? `${from.pathname}${from.search ?? ''}` : null
  const returnTo = safeInternalPath(fromPath || searchParams.get('returnTo'), '/')

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [googleBusy, setGoogleBusy] = useState(false)
  const [created, setCreated] = useState(false)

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
    if (!email.trim()) nextErrors.email = translate('register.validation.emailRequired')
    else if (!EMAIL_PATTERN.test(email.trim())) nextErrors.email = translate('register.validation.emailInvalid')
    if (!password) nextErrors.password = translate('register.validation.passwordRequired')
    else if (password.length < 8) nextErrors.password = translate('register.validation.passwordShort')
    if (password !== confirm) nextErrors.confirm = translate('register.validation.mismatch')

    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    setFormError('')
    setSubmitting(true)
    try {
      await signUp(email.trim(), password)
      setCreated(true)
    } catch (caught) {
      setFormError(caught.message || translate('register.errorFallback'))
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

  if (created) {
    return (
      <AuthShell
        eyebrow={t('register.createdTitle')}
        title={t('register.createdLede')}
        lede={t('register.createdBody')}
        footer={
          <p className="auth-switch">
            {t('register.hasAccount')} <Link to="/login">{t('register.signIn')}</Link>
          </p>
        }
      >
        <div className="auth-success">
          <span className="auth-success__mark" aria-hidden="true">
            <Icon name="check" size={24} />
          </span>
          <div>
            <h2>{t('register.readyTitle')}</h2>
            <p>{t('register.readyBody')}</p>
          </div>
        </div>

        <div className="auth-success__actions">
          <Link to="/login" className="btn btn--dark">
            {t('register.signIn')}
          </Link>
          <Link to="/shop" className="btn btn--outline">
            {t('register.browse')}
          </Link>
        </div>
      </AuthShell>
    )
  }

  return (
    <AuthShell
      eyebrow={t('register.eyebrow')}
      title={t('register.title')}
      lede={t('register.lede')}
      footer={
        <p className="auth-switch">
          {t('register.hasAccount')}{' '}
          <Link to={`/login${returnTo !== '/' ? `?returnTo=${encodeURIComponent(returnTo)}` : ''}`}>
            {t('register.signIn')}
          </Link>
        </p>
      }
    >
      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        {formError ? (
          <Notice tone="error" title={t('register.errorTitle')}>
            {formError}
          </Notice>
        ) : null}

        <TextField
          id="register-email"
          name="email"
          label={t('register.email')}
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          error={errors.email}
        />

        <PasswordField
          id="register-password"
          name="password"
          label={t('register.password')}
          autoComplete="new-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          error={errors.password}
          hint={t('register.passwordHint')}
        />

        <PasswordField
          id="register-confirm"
          name="confirm"
          label={t('register.confirmPassword')}
          autoComplete="new-password"
          value={confirm}
          onChange={(event) => setConfirm(event.target.value)}
          error={errors.confirm}
        />

        <button type="submit" className="btn btn--dark btn--wide" disabled={submitting || googleBusy}>
          {submitting ? (
            <>
              <Spinner label={t('register.creatingLabel')} size="sm" /> {t('register.creating')}
            </>
          ) : (
            t('register.button')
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
