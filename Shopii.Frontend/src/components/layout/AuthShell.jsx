import { Link } from 'react-router-dom'
import { Icon } from '../common/Icon.jsx'
import { Logo } from '../common/Logo.jsx'
import { useLanguage } from '../../context/LanguageContext.jsx'
import { SITE } from '../../content/site.js'

export function AuthShell({ eyebrow, title, lede, children, footer }) {
  const { t } = useLanguage()

  return (
    <div className="auth-shell">
      <aside className="auth-visual">
        <img
          src="/images/editorial/desk.jpg"
          alt={t('authShell.imageAlt')}
          loading="eager"
        />
        <div className="auth-visual__shade" aria-hidden="true" />
        <div className="auth-visual__content">
          <Logo />
          <div>
            <p className="auth-visual__eyebrow">{t('authShell.standard')}</p>
            <blockquote>{t('authShell.quote')}</blockquote>
            <p className="auth-visual__foot">{SITE.volume} · {SITE.season}</p>
          </div>
        </div>
      </aside>

      <main className="auth-panel" id="main">
        <div className="auth-panel__top">
          <span className="auth-panel__logo">
            <Logo />
          </span>
          <Link to="/" className="auth-back">
            <Icon name="chevron-left" size={14} /> {t('authShell.back')}
          </Link>
        </div>

        <div className="auth-panel__inner">
          <header className="auth-header">
            <p className="eyebrow">{eyebrow}</p>
            <h1>{title}</h1>
            {lede ? <p className="auth-header__lede">{lede}</p> : null}
          </header>

          {children}

          {footer ? <footer className="auth-footer">{footer}</footer> : null}
        </div>
      </main>
    </div>
  )
}
