export function Spinner({ label = 'Loading', size = 'md' }) {
  return (
    <span className={`spinner spinner--${size}`} role="status" aria-label={label}>
      <span className="visually-hidden">{label}</span>
    </span>
  )
}

export function PageLoader({ label = 'Loading' }) {
  return (
    <div className="page-loader" role="status" aria-live="polite">
      <Spinner label={label} size="lg" />
      <p>{label}</p>
    </div>
  )
}
