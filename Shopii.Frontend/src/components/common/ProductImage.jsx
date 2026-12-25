import { useState } from 'react'
import { useLanguage } from '../../context/LanguageContext.jsx'

export function ProductImage({ src, alt, className = '', priority = false }) {
  const { t } = useLanguage()

  const [failedSrc, setFailedSrc] = useState(null)
  const failed = Boolean(src) && failedSrc === src

  if (!src || failed) {
    return (
      <div className={`media-fallback ${className}`.trim()} role="img" aria-label={alt}>
        <span>{t('common.brand')}</span>
      </div>
    )
  }

  return (
    <img
      className={className}
      src={src}
      alt={alt}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      onError={() => setFailedSrc(src)}
    />
  )
}
