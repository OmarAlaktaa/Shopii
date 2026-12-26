import { useId, useState } from 'react'
import { Icon } from './Icon.jsx'
import { useLanguage } from '../../context/LanguageContext.jsx'

function describedBy(id, hint, error) {
  const ids = []
  if (hint) ids.push(`${id}-hint`)
  if (error) ids.push(`${id}-error`)
  return ids.length ? ids.join(' ') : undefined
}

export function TextField({
  id,
  label,
  error,
  hint,
  className = '',
  inputClassName = '',
  ...inputProps
}) {
  const generatedId = useId()
  const fieldId = id || generatedId
  return (
    <div className={`field ${error ? 'field--invalid' : ''} ${className}`.trim()}>
      <label className="field__label" htmlFor={fieldId}>
        {label}
      </label>
      <input
        id={fieldId}
        className={`input ${inputClassName}`.trim()}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={describedBy(fieldId, hint, error)}
        {...inputProps}
      />
      {hint ? (
        <p className="field__hint" id={`${fieldId}-hint`}>
          {hint}
        </p>
      ) : null}
      {error ? (
        <p className="field__error" id={`${fieldId}-error`} role="alert">
          {error}
        </p>
      ) : null}
    </div>
  )
}

export function PasswordField({
  id,
  label,
  error,
  hint,
  className = '',
  autoComplete = 'current-password',
  ...inputProps
}) {
  const { t } = useLanguage()

  const generatedId = useId()
  const fieldId = id || generatedId
  const [visible, setVisible] = useState(false)

  return (
    <div className={`field ${error ? 'field--invalid' : ''} ${className}`.trim()}>
      <label className="field__label" htmlFor={fieldId}>
        {label}
      </label>
      <div className="input-wrap">
        <input
          id={fieldId}
          className="input input--password"
          type={visible ? 'text' : 'password'}
          autoComplete={autoComplete}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={describedBy(fieldId, hint, error)}
          {...inputProps}
        />
        <button
          type="button"
          className="input-reveal"
          onClick={() => setVisible((current) => !current)}
          aria-label={visible ? t('common.password.hide') : t('common.password.show')}
        >
          <Icon name={visible ? 'eye-off' : 'eye'} size={18} />
        </button>
      </div>
      {hint ? (
        <p className="field__hint" id={`${fieldId}-hint`}>
          {hint}
        </p>
      ) : null}
      {error ? (
        <p className="field__error" id={`${fieldId}-error`} role="alert">
          {error}
        </p>
      ) : null}
    </div>
  )
}

export function SelectField({ id, label, error, hint, className = '', children, ...selectProps }) {
  const generatedId = useId()
  const fieldId = id || generatedId
  return (
    <div className={`field ${error ? 'field--invalid' : ''} ${className}`.trim()}>
      <label className="field__label" htmlFor={fieldId}>
        {label}
      </label>
      <div className="select-wrap">
        <select
          id={fieldId}
          className="input select"
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={describedBy(fieldId, hint, error)}
          {...selectProps}
        >
          {children}
        </select>
        <Icon name="chevron-down" size={16} className="select-wrap__icon" />
      </div>
      {hint ? (
        <p className="field__hint" id={`${fieldId}-hint`}>
          {hint}
        </p>
      ) : null}
      {error ? (
        <p className="field__error" id={`${fieldId}-error`} role="alert">
          {error}
        </p>
      ) : null}
    </div>
  )
}
