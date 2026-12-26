import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { AUTH_EXPIRED_EVENT, clearAuthToken, setAuthToken, trySilentRefresh } from '../services/api/client.js'
import * as authService from '../services/auth/authService.js'
import { getTokenExpiry, getTokenRole } from '../utils/token.js'
import { hasPermission } from '../utils/authorization.js'
import { useToast } from './ToastContext.jsx'
import { translate } from '../services/localization/translator.js'

const LEGACY_TOKEN_KEY = 'shopii.auth.token'
const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [status, setStatus] = useState('loading')
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(null)
  const statusRef = useRef('loading')
  const sessionReady = useRef(false)
  const { pushToast } = useToast()

  const setSessionStatus = useCallback((next) => {
    statusRef.current = next
    setStatus(next)
  }, [])

  const clearSession = useCallback(() => {
    clearAuthToken()
    setToken(null)
    setUser(null)
    setSessionStatus('anonymous')
  }, [setSessionStatus])

  // Single place that promotes an access token + HttpOnly refresh cookie into
  // an authenticated Shopii session (password login, Google login, bootstrap).
  const applySession = useCallback(
    async (nextToken) => {
      if (!nextToken) throw new Error(translate('api.error.noToken'))
      setAuthToken(nextToken)
      try {
        const profile = await authService.getMe()
        setToken(nextToken)
        setUser(profile)
        setSessionStatus('authenticated')
        return profile
      } catch (error) {
        clearAuthToken()
        setToken(null)
        throw error
      }
    },
    [setSessionStatus],
  )

  useEffect(() => {
    let cancelled = false

    // Migration: remove legacy localStorage token (B1 uses HttpOnly refresh cookie + memory access token).
    try {
      window.localStorage.removeItem(LEGACY_TOKEN_KEY)
    } catch {
      // ignore
    }

    ;(async () => {
      const refreshed = await trySilentRefresh()
      if (cancelled) return

      if (!refreshed?.accessToken) {
        clearSession()
        sessionReady.current = true
        return
      }

      try {
        await applySession(refreshed.accessToken)
      } catch {
        if (!cancelled) clearSession()
      } finally {
        if (!cancelled) sessionReady.current = true
      }
    })()

    return () => {
      cancelled = true
    }
  }, [applySession, clearSession])

  useEffect(() => {
    function handleExpired() {
      if (!sessionReady.current || statusRef.current !== 'authenticated') return
      clearSession()
      pushToast(translate('api.error.sessionExpired'), 'error')
    }
    window.addEventListener(AUTH_EXPIRED_EVENT, handleExpired)
    return () => window.removeEventListener(AUTH_EXPIRED_EVENT, handleExpired)
  }, [clearSession, pushToast])

  const signIn = useCallback(
    async (email, password) => {
      const result = await authService.login(email, password)
      return applySession(result?.accessToken)
    },
    [applySession],
  )

  const signInWithGoogle = useCallback(
    async (idToken) => {
      const result = await authService.googleLogin(idToken)
      return applySession(result?.accessToken)
    },
    [applySession],
  )

  const signUp = useCallback(async (email, password) => {
    return authService.register(email, password)
  }, [])

  const signOut = useCallback(async () => {
    try {
      await authService.logout()
    } catch {
      // Local session is still cleared even if server-side revocation fails.
    }
    clearSession()
  }, [clearSession])

  const updateProfile = useCallback(async ({ email, password }) => {
    const profile = await authService.updateMe({ email, password })
    setUser(profile)
    return profile
  }, [])

  const refreshProfile = useCallback(async () => {
    const profile = await authService.getMe()
    setUser(profile)
    return profile
  }, [])

  const expiresAt = useMemo(() => (token ? getTokenExpiry(token) : null), [token])
  const tokenRole = useMemo(() => (token ? getTokenRole(token) : null), [token])
  const roleTitle = user?.roleTitle ?? tokenRole ?? null
  const permissions = useMemo(
    () => (Array.isArray(user?.permissions) ? user.permissions : []),
    [user],
  )
  const roleMismatch = Boolean(
    status === 'authenticated' && tokenRole && user?.roleTitle && tokenRole !== user.roleTitle,
  )
  const can = useCallback((permission) => hasPermission(user, permission), [user])

  const value = useMemo(
    () => ({
      status,
      user,
      token,
      expiresAt,
      roleTitle,
      permissions,
      roleMismatch,
      isAuthenticated: status === 'authenticated',
      isInitializing: status === 'loading',
      can,
      signIn,
      signInWithGoogle,
      signUp,
      signOut,
      updateProfile,
      refreshProfile,
    }),
    [
      status,
      user,
      token,
      expiresAt,
      roleTitle,
      permissions,
      roleMismatch,
      can,
      signIn,
      signInWithGoogle,
      signUp,
      signOut,
      updateProfile,
      refreshProfile,
    ],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside AuthProvider')
  return context
}
