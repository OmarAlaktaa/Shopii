import { ORDER_STATUS_TONES } from "../../content/site.js";
import { useLanguage } from '../../context/LanguageContext.jsx'

export function StatusPill({ statusId, title, tone }) {
  const { t } = useLanguage()

  const label = title || t('common.error.unknownStatus');
  const resolvedTone = tone || ORDER_STATUS_TONES[statusId] || "pending";

  return (
    <span className={`status status--${resolvedTone}`}>
      <span className="status__dot" aria-hidden="true" />
      {label}
    </span>
  );
}
