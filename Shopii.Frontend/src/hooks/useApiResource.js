import { useCallback, useEffect, useState } from 'react'
import { isAbortError } from '../services/api/client.js'

/**
 * A small data-fetching primitive for the read-only GETs in the storefront.
 * `load` must be stable (wrap it in useCallback). It receives { signal }.
 */
export function useApiResource(load, { initialData = null } = {}) {
  const [data, setData] = useState(initialData)
  const [status, setStatus] = useState('loading')
  const [error, setError] = useState(null)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    let active = true

    load({ signal: controller.signal })
      .then((result) => {
        if (!active) return
        setData(result)
        setStatus('success')
      })
      .catch((caught) => {
        if (!active || isAbortError(caught)) return
        setError(caught)
        setStatus('error')
      })

    return () => {
      active = false
      controller.abort()
    }
  }, [load, reloadKey])

  const reload = useCallback(() => {
    setStatus('loading')
    setError(null)
    setReloadKey((key) => key + 1)
  }, [])

  return { data, status, error, reload, isLoading: status === 'loading' }
}
