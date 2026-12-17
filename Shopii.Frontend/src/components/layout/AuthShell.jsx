import { Link } from 'react-router-dom'
import { Icon } from '../common/Icon.jsx'
import { Logo } from '../common/Logo.jsx'

export function AuthShell({ eyebrow, title, lede, children, footer }) {
  return (
    <div className="auth-shell">
      <aside className="auth-visual">
        <img
          src="/images/editorial/desk.jpg"
          alt="A quiet desk in warm natural light"
          loading="eager"
        />
        <div className="auth-visual__shade" aria-hidden="true" />
        <div className="auth-visual__content">
          <Logo />
          <div>
            <p className="auth-visual__eyebrow">The Shopii standard</p>
            <blockquote>“A shop should feel like a point of view, not an inventory.”</blockquote>
            <p className="auth-visual__foot">Vol. 04 · Winter 2026</p>
          </div>
        </div>
      </aside>

      <main className="auth-panel" id="main">
        <div className="auth-panel__top">
          <span className="auth-panel__logo">
            <Logo />
          </span>
          <Link to="/" className="auth-back">
            <Icon name="chevron-left" size={14} /> Back to the shop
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
