import { Link } from "react-router-dom";
import { useLanguage } from '../../context/LanguageContext.jsx'

export function Logo({ to = "/", onClick }) {
  const { t } = useLanguage()

  return (
    <Link to={to} className="logo" aria-label={t('common.brand.home')} onClick={onClick}>
      <span className="logo__word">{t('common.brand')}</span>
    </Link>
  );
}
