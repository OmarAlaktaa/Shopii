import { useEffect } from 'react'
import { useLanguage } from '../context/LanguageContext.jsx'

export function useDocumentTitle(title) {
  const { t } = useLanguage()

  useEffect(() => {
    const previous = document.title
    document.title = title
      ? t('common.doc.title', { title })
      : t('common.doc.defaultTitle')
    return () => {
      document.title = previous
    }
  }, [title, t])
}
