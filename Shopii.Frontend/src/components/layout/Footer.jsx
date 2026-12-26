import { Link } from "react-router-dom";
import { SITE } from "../../content/site.js";
import { useAuth } from "../../context/AuthContext.jsx";
import { useCatalog } from "../../features/products/useCatalog.js";
import { Logo } from "../common/Logo.jsx";
import { useLanguage } from "../../context/LanguageContext.jsx";

export function Footer() {
  const { t } = useLanguage();

  const { isAuthenticated } = useAuth();
  const { navCategories } = useCatalog();

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer__top">
          <div className="footer__brand">
            <Logo />
            <p>{t("footer.description")}</p>
            <p className="footer__edition">
              {SITE.volume} · {SITE.season}
            </p>
          </div>

          <div className="footer__columns">
            <div className="footer__column">
              <h2 className="footer__title">{t("footer.shop")}</h2>
              <ul>
                <li>
                  <Link to="/shop">{t("footer.allObjects")}</Link>
                </li>
                <li>
                  <Link to="/shop?sort=newest">{t("header.nav.newIn")}</Link>
                </li>
                {navCategories.slice(0, 4).map((category) => (
                  <li key={category.id}>
                    <Link to={`/shop?category=${category.id}`}>
                      {category.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="footer__column">
              <h2 className="footer__title">{t("footer.account")}</h2>
              <ul>
                <li>
                  <Link to={isAuthenticated ? "/profile" : "/login"}>
                    {isAuthenticated
                      ? t("footer.yourProfile")
                      : t("header.action.signIn")}
                  </Link>
                </li>
                <li>
                  <Link to="/orders">{t("footer.orders")}</Link>
                </li>
                <li>
                  <Link to="/cart">{t("footer.yourBag")}</Link>
                </li>
                <li>
                  <Link to="/register">{t("footer.createAccount")}</Link>
                </li>
              </ul>
            </div>

            <div className="footer__column">
              <h2 className="footer__title">{t("footer.information")}</h2>
              <ul>
                <li>
                  <Link to="/#standard">{t("footer.ourStandard")}</Link>
                </li>
                <li>
                  <a href="mailto:hello@shopii.local">
                    {t("common.contactEmail")}
                  </a>
                </li>
                <li>
                  <Link to="/credits">{t("footer.credits")}</Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="footer__bottom">
          <p>{t("common.copyright", { year: new Date().getFullYear() })}</p>
        </div>
      </div>
    </footer>
  );
}
