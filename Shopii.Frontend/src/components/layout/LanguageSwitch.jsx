import { useEffect, useRef, useState } from 'react'
import { Icon } from '../common/Icon.jsx'
import { useLanguage } from '../../context/LanguageContext.jsx'

export function LanguageSwitch() {
  const { code, languages, t, setLanguage } = useLanguage()
  const [open, setOpen] = useState(false)
  const wrapperRef = useRef(null)
  const toggleRef = useRef(null)
  const menuRef = useRef(null)

  useEffect(() => {
    if (!open) return undefined
    menuRef.current?.querySelector('[aria-checked="true"]')?.focus()

    function handlePointerDown(event) {
      if (!wrapperRef.current?.contains(event.target)) setOpen(false)
    }

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setOpen(false)
        toggleRef.current?.focus()
      }
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [open])

  async function handleSelect(languageCode) {
    setOpen(false)
    toggleRef.current?.focus()
    await setLanguage(languageCode)
  }

  function handleMenuKeyDown(event) {
    const items = [...(menuRef.current?.querySelectorAll('[role="menuitemradio"]') ?? [])]
    if (!items.length) return
    const index = items.indexOf(document.activeElement)
    let nextIndex

    if (event.key === 'ArrowDown') nextIndex = (index + 1) % items.length
    else if (event.key === 'ArrowUp') nextIndex = (index - 1 + items.length) % items.length
    else if (event.key === 'Home') nextIndex = 0
    else if (event.key === 'End') nextIndex = items.length - 1
    else return

    event.preventDefault()
    items[nextIndex]?.focus()
  }

  return (
    <div className="language-switch" ref={wrapperRef}>
      <button
        ref={toggleRef}
        type="button"
        className="header-action header-action--language"
        onClick={() => setOpen((current) => !current)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? 'language-menu' : undefined}
        aria-label={t('header.language.aria')}
        title={t('header.language.title')}
      >
        <Icon name="globe" size={16} />
        <span className="header-action__shortcut">
          {code.charAt(0).toUpperCase() + code.slice(1)}
        </span>
      </button>

      {open ? (
        <div
          id="language-menu"
          className="language-switch__menu"
          role="menu"
          aria-label={t('header.language.select')}
          ref={menuRef}
          onKeyDown={handleMenuKeyDown}
        >
          {languages.map((language) => (
            <button
              key={language.code}
              type="button"
              role="menuitemradio"
              aria-checked={language.code === code}
              className="language-switch__option"
              onClick={() => handleSelect(language.code)}
            >
              <span>{language.nativeName}</span>
              {language.code === code ? <Icon name="check" size={14} /> : null}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  )
}
