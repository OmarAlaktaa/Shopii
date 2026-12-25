import { Link } from 'react-router-dom'
import { useLanguage } from '../../context/LanguageContext.jsx'

export function PageIntro({ eyebrow, title, lede, aside, children }) {
  return (
    <header className="page-intro">
      <div className="page-intro__main">
        {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
        <h1 className="page-intro__title">{title}</h1>
        {lede ? <p className="page-intro__lede">{lede}</p> : null}
        {children}
      </div>
      {aside ? <div className="page-intro__aside">{aside}</div> : null}
    </header>
  )
}

export function Breadcrumbs({ items }) {
  const { t } = useLanguage()

  return (
    <nav className="breadcrumbs" aria-label={t('common.breadcrumb')}>
      <ol>
        {items.map((item, index) => {
          const isLast = index === items.length - 1
          return (
            <li key={`${item.label}-${index}`}>
              {item.to && !isLast ? (
                <Link to={item.to}>{item.label}</Link>
              ) : (
                <span aria-current={isLast ? 'page' : undefined}>{item.label}</span>
              )}
              {!isLast ? (
                <span className="breadcrumbs__sep" aria-hidden="true">
                  /
                </span>
              ) : null}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

export function SectionHead({ eyebrow, title, action, className = '' }) {
  return (
    <div className={`section-head ${className}`.trim()}>
      <div>
        {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
        <h2 className="section-head__title">{title}</h2>
      </div>
      {action ? <div className="section-head__action">{action}</div> : null}
    </div>
  )
}

export function Notice({ tone = 'info', title, children, className = '' }) {
  return (
    <div
      className={`notice notice--${tone} ${className}`.trim()}
      role={tone === 'error' ? 'alert' : undefined}
    >
      <p className="notice__title">{title}</p>
      <div className="notice__body">{children}</div>
    </div>
  )
}
