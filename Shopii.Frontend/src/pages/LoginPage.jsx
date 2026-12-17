import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { useToast } from '../context/ToastContext.jsx'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'
import { safeInternalPath } from '../utils/format.js'
import { PasswordField, TextField } from '../components/common/Field.jsx'
import { Spinner } from '../components/common/Spinner.jsx'
import { PageLoader } from '../components/common/Spinner.jsx'
import { Notice } from '../components/common/PageParts.jsx'
import { AuthShell } from '../components/layout/AuthShell.jsx'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function LoginPage() {
  useDocumentTitle('Sign in')
  const { signIn, isAuthenticated, isInitializing } = useAuth()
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
    if (!email.trim()) nextErrors.email = 'Enter your email address.'
    else if (!EMAIL_PATTERN.test(email.trim())) nextErrors.email = 'Enter a valid email address.'
    if (!password) nextErrors.password = 'Enter your password.'

    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    setFormError('')
    setSubmitting(true)
    try {
      await signIn(email.trim(), password)
      pushToast('Welcome back.', 'success')
      navigate(returnTo, { replace: true })
    } catch (caught) {
      setFormError(caught.message || 'We couldn’t sign you in. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthShell
      eyebrow="Welcome back"
      title="Sign in to your account."
      lede="Access your bag, orders, and account details."
      footer={
        <p className="auth-switch">
          New to Shopii?{' '}
          <Link to={`/register${returnTo !== '/' ? `?returnTo=${encodeURIComponent(returnTo)}` : ''}`}>
            Create an account
          </Link>
        </p>
      }
    >
      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        {formError ? (
          <Notice tone="error" title="Sign-in didn’t work">
            {formError}
          </Notice>
        ) : null}

        <TextField
          id="login-email"
          name="email"
          label="Email address"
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
          label="Password"
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          error={errors.password}
        />

        <button type="submit" className="btn btn--dark btn--wide" disabled={submitting}>
          {submitting ? (
            <>
              <Spinner label="Signing in" size="sm" /> Signing in…
            </>
          ) : (
            'Sign in'
          )}
        </button>
      </form>
    </AuthShell>
  )
}
