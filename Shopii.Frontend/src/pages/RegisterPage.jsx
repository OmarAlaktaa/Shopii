import { useState } from 'react'
import { Link, Navigate, useLocation, useSearchParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'
import { safeInternalPath } from '../utils/format.js'
import { PasswordField, TextField } from '../components/common/Field.jsx'
import { Icon } from '../components/common/Icon.jsx'
import { Notice } from '../components/common/PageParts.jsx'
import { PageLoader, Spinner } from '../components/common/Spinner.jsx'
import { AuthShell } from '../components/layout/AuthShell.jsx'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function RegisterPage() {
  useDocumentTitle('Create an account')
  const { signUp, isAuthenticated, isInitializing } = useAuth()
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
  const [created, setCreated] = useState(false)

  if (isInitializing) {
    return (
      <div className="container section">
        <PageLoader label="Checking your session" />
      </div>
    )
  }

  if (isAuthenticated) {
    return <Navigate to={returnTo} replace />
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const nextErrors = {}
    if (!email.trim()) nextErrors.email = 'Enter an email address.'
    else if (!EMAIL_PATTERN.test(email.trim())) nextErrors.email = 'Enter a valid email address.'
    if (!password) nextErrors.password = 'Enter a password.'
    else if (password.length < 8) nextErrors.password = 'Use at least 8 characters.'
    if (password !== confirm) nextErrors.confirm = 'The passwords do not match.'

    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    setFormError('')
    setSubmitting(true)
    try {
      await signUp(email.trim(), password)
      setCreated(true)
    } catch (caught) {
      setFormError(caught.message || 'We couldn’t create your account. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  if (created) {
    return (
      <AuthShell
        eyebrow="Account created"
        title="You’re all set."
        lede="Your account has been created. Sign in to continue."
        footer={
          <p className="auth-switch">
            Already have an account? <Link to="/login">Sign in</Link>
          </p>
        }
      >
        <div className="auth-success">
          <span className="auth-success__mark" aria-hidden="true">
            <Icon name="check" size={24} />
          </span>
          <div>
            <h2>Your account is ready.</h2>
            <p>Use your email and password to sign in.</p>
          </div>
        </div>

        <div className="auth-success__actions">
          <Link to="/login" className="btn btn--dark">
            Sign in
          </Link>
          <Link to="/shop" className="btn btn--outline">
            Browse the shop
          </Link>
        </div>
      </AuthShell>
    )
  }

  return (
    <AuthShell
      eyebrow="Create an account"
      title="Create your account."
      lede="Save items to your bag and track your orders."
      footer={
        <p className="auth-switch">
          Already have an account?{' '}
          <Link to={`/login${returnTo !== '/' ? `?returnTo=${encodeURIComponent(returnTo)}` : ''}`}>
            Sign in
          </Link>
        </p>
      }
    >
      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        {formError ? (
          <Notice tone="error" title="We couldn’t create your account">
            {formError}
          </Notice>
        ) : null}

        <TextField
          id="register-email"
          name="email"
          label="Email address"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          error={errors.email}
        />

        <PasswordField
          id="register-password"
          name="password"
          label="Password"
          autoComplete="new-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          error={errors.password}
          hint="At least 8 characters."
        />

        <PasswordField
          id="register-confirm"
          name="confirm"
          label="Confirm password"
          autoComplete="new-password"
          value={confirm}
          onChange={(event) => setConfirm(event.target.value)}
          error={errors.confirm}
        />

        <button type="submit" className="btn btn--dark btn--wide" disabled={submitting}>
          {submitting ? (
            <>
              <Spinner label="Creating account" size="sm" /> Creating account…
            </>
          ) : (
            'Create account'
          )}
        </button>
      </form>
    </AuthShell>
  )
}
