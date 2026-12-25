import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { AUTH_EXPIRED_EVENT, setAuthToken } from '../services/api/client.js'
import * as authService from '../services/auth/authService.js'
import { getTokenExpiry, getTokenRole, isTokenExpired } from '../utils/token.js'
import { hasPermission } from '../utils/authorization.js'
import { useToast } from './ToastContext.jsx'
import { translate } from '../services/localization/translator.js'

const TOKEN_KEY = 'shopii.auth.token'
const AuthContext = createContext(null)

function readStoredToken() {
  try {
    return window.localStorage.getItem(TOKEN_KEY)
  } catch {
    return null
  }
}

function writeStoredToken(token) {
  try {
    if (token) window.localStorage.setItem(TOKEN_KEY, token)
    else window.localStorage.removeItem(TOKEN_KEY)
  } catch {
    // Storage can be unavailable in privacy modes; the in-memory session still works.
  }
}

function readInitialSessionToken() {
  const stored = readStoredToken()
  return stored && !isTokenExpired(stored) ? stored : null
}

export function AuthProvider({ children }) {
  const [initialToken] = useState(readInitialSessionToken)
  const [status, setStatus] = useState(initialToken ? 'loading' : 'anonymous')
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(initialToken)
  const statusRef = useRef(initialToken ? 'loading' : 'anonymous')
  const sessionReady = useRef(false)
  const { pushToast } = useToast()

  const setSessionStatus = useCallback((next) => {
    statusRef.current = next
    setStatus(next)
  }, [])

  const clearSession = useCallback(() => {
    setAuthToken(null)
    writeStoredToken(null)
    setToken(null)
    setUser(null)
    setSessionStatus('anonymous')
  }, [setSessionStatus])

  useEffect(() => {
    let cancelled = false
    const stored = readStoredToken()

    if (!stored) {
      setAuthToken(null)
      sessionReady.current = true
      return () => {
        cancelled = true
      }
    }

    if (isTokenExpired(stored)) {
      // The lazy initial state already treats this token as anonymous, so this
      // branch only needs to clear storage and the in-memory token.
      setAuthToken(null)
      writeStoredToken(null)
      sessionReady.current = true
      return () => {
        cancelled = true
      }
    }

    setAuthToken(stored)
    authService
      .getMe()
      .then((profile) => {
        if (cancelled) return
        setToken(stored)
        setUser(profile)
        setSessionStatus('authenticated')
      })
      .catch(() => {
        if (cancelled) return
        clearSession()
      })
      .finally(() => {
        if (!cancelled) sessionReady.current = true
      })

    return () => {
      cancelled = true
    }
  }, [clearSession, setSessionStatus])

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
      const nextToken = result?.token
      if (!nextToken) throw new Error(translate('api.error.noToken'))

      setAuthToken(nextToken)
      try {
        const profile = await authService.getMe()
        writeStoredToken(nextToken)
        setToken(nextToken)
        setUser(profile)
        setSessionStatus('authenticated')
        return profile
      } catch (error) {
        setAuthToken(null)
        writeStoredToken(null)
        throw error
      }
    },
    [setSessionStatus],
  )

  const signUp = useCallback(async (email, password) => {
    return authService.register(email, password)
  }, [])

  const signOut = useCallback(() => {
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
