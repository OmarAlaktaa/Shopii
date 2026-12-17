import { useState } from 'react'

export function ProductImage({ src, alt, className = '', priority = false }) {
  const [failedSrc, setFailedSrc] = useState(null)
  const failed = Boolean(src) && failedSrc === src

  if (!src || failed) {
    return (
      <div className={`media-fallback ${className}`.trim()} role="img" aria-label={alt}>
        <span>Shopii</span>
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
