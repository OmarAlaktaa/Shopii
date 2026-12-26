import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCatalog } from '../../features/products/useCatalog.js'
import { Icon } from '../common/Icon.jsx'
import { useLanguage } from '../../context/LanguageContext.jsx'

export function SearchDialog() {
  const { t } = useLanguage()

  const dialogRef = useRef(null)
  const inputRef = useRef(null)
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const { navCategories } = useCatalog()
  const navigate = useNavigate()

  const featuredDepartments = ["electronics", "home-and-kitchen", "shoes", "beauty"]
    .map((slug) => navCategories.find((category) => category.slug === slug))
    .filter(Boolean)
  const suggestions =
    featuredDepartments.length > 0
      ? featuredDepartments
      : navCategories.slice(0, 4)

  function openDialog() {
    setOpen(true)
    dialogRef.current?.showModal()
    window.setTimeout(() => inputRef.current?.focus(), 30)
  }

  function closeDialog() {
    dialogRef.current?.close()
  }

  function handleSubmit(event) {
    event.preventDefault()
    const trimmed = query.trim()
    dialogRef.current?.close()
    setQuery('')
    navigate(trimmed ? `/shop?q=${encodeURIComponent(trimmed)}` : '/shop')
  }

  function handleDialogClick(event) {
    if (event.target === dialogRef.current) closeDialog()
  }

  return (
    <>
      <button
        type="button"
        className="header-action"
        onClick={openDialog}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={t('search.buttonAria')}
      >
        <Icon name="search" size={18} />
        <span className="header-action__label">{t('search.label')}</span>
      </button>

      <dialog
        ref={dialogRef}
        className="search-dialog"
        aria-label={t('search.dialogAria')}
        onClose={() => setOpen(false)}
        onClick={handleDialogClick}
      >
        <div className="search-dialog__panel">
          <div className="search-dialog__head">
            <p className="eyebrow">{t('search.eyebrow')}</p>
            <button type="button" className="icon-button" onClick={closeDialog} aria-label={t('search.close')}>
              <Icon name="close" size={18} />
            </button>
          </div>

          <form className="search-dialog__form" onSubmit={handleSubmit} role="search">
            <Icon name="search" size={22} className="search-dialog__icon" />
            <input
              ref={inputRef}
              type="search"
              name="q"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t('search.placeholder')}
              aria-label={t('search.productsAria')}
              autoComplete="off"
            />
            <button type="submit" className="btn btn--dark search-dialog__submit">
              {t('search.go')}
            </button>
          </form>

          <div className="search-dialog__suggestions">
            <span className="search-dialog__label">{t('search.browseDepartments')}</span>
            <div className="search-dialog__chips">
              {suggestions.map((category) => (
                <button
                  key={category.id}
                  type="button"
                  className="chip"
                  onClick={() => {
                    dialogRef.current?.close()
                    navigate(`/shop?category=${category.id}`)
                  }}
                >
                  {category.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      </dialog>
    </>
  )
}
