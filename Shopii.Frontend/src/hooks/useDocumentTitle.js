import { useEffect } from 'react'

const SUFFIX = 'Shopii'

export function useDocumentTitle(title) {
  useEffect(() => {
    const previous = document.title
    document.title = title ? `${title} — ${SUFFIX}` : `${SUFFIX} — Objects for a slower everyday`
    return () => {
      document.title = previous
    }
  }, [title])
}
