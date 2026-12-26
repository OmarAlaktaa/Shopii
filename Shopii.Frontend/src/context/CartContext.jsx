import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import * as cartService from '../services/carts/cartService.js'
import { isAbortError } from '../services/api/client.js'
import { useAuth } from './AuthContext.jsx'
import { useToast } from './ToastContext.jsx'
import { translate } from '../services/localization/translator.js'

const CartContext = createContext(null)

const EMPTY_CART = { cartId: null, userId: null, items: [], totalAmount: 0 }

export function CartProvider({ children }) {
  const { isAuthenticated, user } = useAuth()
  const { pushToast } = useToast()
  const userId = user?.userId ?? null
  const [result, setResult] = useState({ key: null, cart: null, error: null })
  const [pendingProductId, setPendingProductId] = useState(null)
  const [reloadKey, setReloadKey] = useState(0)
  const mounted = useRef(true)

  const requestKey = isAuthenticated && userId ? `${userId}:${reloadKey}` : null

  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
    }
  }, [])

  useEffect(() => {
    if (!isAuthenticated || !userId) return undefined

    const key = `${userId}:${reloadKey}`
    const controller = new AbortController()
    let active = true

    cartService
      .getCart({ signal: controller.signal })
      .then((next) => {
        if (!active) return
        setResult({ key, cart: next, error: null })
      })
      .catch((caught) => {
        if (!active || isAbortError(caught)) return
        setResult((current) => ({
          key,
          cart: current.key === key ? current.cart : null,
          error: caught,
        }))
      })

    return () => {
      active = false
      controller.abort()
    }
  }, [isAuthenticated, userId, reloadKey])

  const reload = useCallback(() => setReloadKey((key) => key + 1), [])

  const refresh = useCallback(async () => {
    if (!isAuthenticated || !requestKey) return null
    const next = await cartService.getCart()
    if (mounted.current) setResult({ key: requestKey, cart: next, error: null })
    return next
  }, [isAuthenticated, requestKey])

  const clearLocal = useCallback(() => {
    setResult((current) => ({
      key: requestKey,
      cart: {
        ...EMPTY_CART,
        cartId: current.cart?.cartId ?? null,
        userId: userId ?? current.cart?.userId ?? null,
      },
      error: null,
    }))
  }, [requestKey, userId])

  const addItem = useCallback(
    async (productId, quantity = 1) => {
      if (!isAuthenticated || !requestKey) {
        const authError = new Error(translate('common.cartToast.signIn'))
        authError.code = 'AUTH_REQUIRED'
        throw authError
      }

      setPendingProductId(productId)
      try {
        const next = await cartService.addCartItem(productId, quantity)
        if (mounted.current) {
          setResult({ key: requestKey, cart: next, error: null })
        }
        pushToast(translate('common.cartToast.added'), 'success')
        return next
      } catch (caught) {
        pushToast(caught.message || translate('common.cartToast.addError'), 'error')
        throw caught
      } finally {
        if (mounted.current) setPendingProductId(null)
      }
    },
    [isAuthenticated, pushToast, requestKey],
  )

  const updateQuantity = useCallback(
    async (productId, quantity) => {
      if (quantity < 1) return null
      setPendingProductId(productId)
      try {
        const next = await cartService.updateCartItem(productId, quantity)
        if (mounted.current && requestKey) {
          setResult({ key: requestKey, cart: next, error: null })
        }
        return next
      } catch (caught) {
        pushToast(caught.message || translate('common.cartToast.updateError'), 'error')
        throw caught
      } finally {
        if (mounted.current) setPendingProductId(null)
      }
    },
    [pushToast, requestKey],
  )

  const removeItem = useCallback(
    async (productId) => {
      setPendingProductId(productId)
      try {
        const next = await cartService.removeCartItem(productId)
        if (mounted.current && requestKey) {
          setResult({ key: requestKey, cart: next, error: null })
        }
        pushToast(translate('common.cartToast.removed'), 'info')
        return next
      } catch (caught) {
        pushToast(caught.message || translate('common.cartToast.removeError'), 'error')
        throw caught
      } finally {
        if (mounted.current) setPendingProductId(null)
      }
    },
    [pushToast, requestKey],
  )

  const cart = requestKey && result.key === requestKey ? result.cart : null
  const error = requestKey && result.key === requestKey ? result.error : null
  const status = !isAuthenticated
    ? 'idle'
    : !requestKey || result.key !== requestKey
      ? 'loading'
      : error
        ? 'error'
        : 'ready'

  const itemCount = useMemo(
    () => (cart?.items ?? []).reduce((sum, item) => sum + item.quantity, 0),
    [cart],
  )

  const value = useMemo(
    () => ({
      cart,
      status,
      error,
      pendingProductId,
      itemCount,
      subtotal: Number(cart?.totalAmount ?? 0),
      isAuthenticated,
      reload,
      refresh,
      clearLocal,
      addItem,
      updateQuantity,
      removeItem,
      getItem: (productId) =>
        (cart?.items ?? []).find((item) => item.productId === productId) ?? null,
    }),
    [
      cart,
      status,
      error,
      pendingProductId,
      itemCount,
      isAuthenticated,
      reload,
      refresh,
      clearLocal,
      addItem,
      updateQuantity,
      removeItem,
    ],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const context = useContext(CartContext)
  if (!context) throw new Error('useCart must be used inside CartProvider')
  return context
}
