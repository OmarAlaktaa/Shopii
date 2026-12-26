import { Link } from "react-router-dom";
import { useLanguage } from "../context/LanguageContext.jsx";
import { useCatalog } from "../features/products/useCatalog.js";
import { useDocumentTitle } from "../hooks/useDocumentTitle.js";
import { Icon } from "../components/common/Icon.jsx";

export function NotFoundPage() {
  const { t } = useLanguage();
  useDocumentTitle(t("notFound.doc.title"));
  const { navCategories } = useCatalog();

  return (
    <div className="container not-found">
      <div className="not-found__index" aria-hidden="true">
        404
      </div>

      <div className="not-found__body">
        <p className="eyebrow">{t("notFound.eyebrow")}</p>
        <h1>{t("notFound.title")}</h1>
        <p className="not-found__lede">
          {t("notFound.body")}
        </p>

        <div className="not-found__actions">
          <Link to="/shop" className="btn btn--dark">
            {t("notFound.shopEdit")}
          </Link>
          <Link to="/" className="btn btn--outline">
            {t("notFound.backCover")}
          </Link>
        </div>

        <div className="not-found__departments">
          <p className="eyebrow">{t("notFound.tryDepartment")}</p>
          <ul>
            {navCategories.slice(0, 4).map((category) => (
              <li key={category.id}>
                <Link to={`/shop?category=${category.id}`}>
                  {category.name}
                  <Icon name="arrow-up-right" size={14} />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
