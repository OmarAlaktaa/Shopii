import { useMemo, useState } from 'react'
import { ProductImage } from '../../components/common/ProductImage.jsx'
import { useLanguage } from '../../context/LanguageContext.jsx'

function buildViews(images, name, t) {
  if (!images?.length) {
    return [{ src: null, mode: 'full', label: t('gallery.full'), alt: name }]
  }

  if (images.length >= 3) {
    return images.map((src, index) => ({
      src,
      mode: 'full',
      label: t('gallery.view', { number: index + 1 }),
      alt: t('gallery.alt.view', { name, number: index + 1 }),
    }))
  }

  const views = [
    {
      src: images[0],
      mode: 'full',
      label: t('gallery.full'),
      alt: t('gallery.alt.full', { name }),
    },
  ]

  if (images[1]) {
    views.push({
      src: images[1],
      mode: 'full',
      label: t('gallery.second'),
      alt: t('gallery.alt.second', { name }),
    })
  }

  // A single source image still deserves a gallery: present intentional crops
  // as detail views. This is a presentation technique, documented as demo-only.
  views.push({
    src: images[0],
    mode: 'detail',
    label: t('gallery.detail'),
    alt: t('gallery.alt.detail', { name }),
  })
  views.push({
    src: images[0],
    mode: 'close',
    label: t('gallery.closeUp'),
    alt: t('gallery.alt.closeUp', { name }),
  })

  return views.slice(0, 3)
}

export function ProductGallery({ images, name }) {
  const { t } = useLanguage()
  const views = useMemo(() => buildViews(images, name, t), [images, name, t])
  const [activeIndex, setActiveIndex] = useState(0)

  const active = views[activeIndex] ?? views[0]

  return (
    <div className="gallery">
      <div className={`gallery__main gallery__main--${active.mode}`}>
        <ProductImage
          src={active.src}
          alt={active.alt}
          className={`gallery__image gallery__image--${active.mode}`}
          priority
        />
        <span className="gallery__count" aria-hidden="true">
          {String(activeIndex + 1).padStart(2, '0')} / {String(views.length).padStart(2, '0')}
        </span>
      </div>

      <div className="gallery__thumbs" role="group" aria-label={t('gallery.aria')}>
        {views.map((view, index) => (
          <button
            key={`${view.label}-${index}`}
            type="button"
            className={`gallery__thumb ${index === activeIndex ? 'is-active' : ''}`.trim()}
            onClick={() => setActiveIndex(index)}
            aria-label={t('gallery.show', { label: view.label.toLowerCase() })}
            aria-pressed={index === activeIndex}
          >
            <span className={`gallery__thumb-frame gallery__thumb-frame--${view.mode}`}>
              <ProductImage src={view.src} alt="" className="gallery__thumb-image" />
            </span>
            <span className="gallery__thumb-label">{view.label}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
