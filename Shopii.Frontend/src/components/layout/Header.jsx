import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";
import { useCart } from "../../context/CartContext.jsx";
import { useLanguage } from "../../context/LanguageContext.jsx";
import { useTheme } from "../../context/ThemeContext.jsx";
import { useCatalog } from "../../features/products/useCatalog.js";
import { canAccessManagement } from "../../utils/authorization.js";
import { Icon } from "../common/Icon.jsx";
import { Logo } from "../common/Logo.jsx";
import { LanguageSwitch } from "./LanguageSwitch.jsx";
import { MobileMenu } from "./MobileMenu.jsx";
import { SearchDialog } from "./SearchDialog.jsx";

export function Header() {
  const { isAuthenticated, user } = useAuth();
  const { itemCount } = useCart();
  const { mode, toggleTheme } = useTheme();
  const { t } = useLanguage();
  const { navCategories } = useCatalog();
  const showManagement = canAccessManagement(user);
  const nextThemeLabel =
    mode === "dark" ? t("header.theme.nextLight") : t("header.theme.nextDark");
  const themeActionLabel =
    mode === "dark"
      ? t("header.theme.switchLight")
      : t("header.theme.switchDark");
  const location = useLocation();
  const params = new URLSearchParams(location.search);

  // Keep the header tight: the design has room for two department links. They
  // are still resolved from the API categories, never from local fixtures.
  const featuredDepartments = ["home-and-kitchen", "clothing"]
    .map((slug) => navCategories.find((category) => category.slug === slug))
    .filter(Boolean);
  const departments =
    featuredDepartments.length > 0
      ? featuredDepartments
      : navCategories.slice(0, 2);
  const navItems = [
    { label: t("header.nav.shop"), to: "/shop", key: "shop" },
    { label: t("header.nav.newIn"), to: "/shop?sort=newest", key: "new" },
    ...departments.map((category) => ({
      label: category.name,
      to: `/shop?category=${category.id}`,
      key: `category-${category.id}`,
      categoryId: category.id,
    })),
    { label: t("header.nav.standard"), to: "/#standard", key: "standard" },
  ];

  function isActive(item) {
    if (item.key === "shop")
      return (
        location.pathname === "/shop" &&
        !params.get("category") &&
        params.get("sort") !== "newest"
      );
    if (item.key === "new")
      return location.pathname === "/shop" && params.get("sort") === "newest";
    if (item.categoryId !== undefined)
      return (
        location.pathname === "/shop" &&
        params.get("category") === String(item.categoryId)
      );
    return false;
  }

  return (
    <header className="site-header">
      <div className="header">
        <div className="container header__inner">
          <div className="header__left">
            <MobileMenu />
            <nav className="primary-nav" aria-label={t("header.nav.main")}>
              {navItems.map((item) => (
                <Link
                  key={item.key}
                  to={item.to}
                  className={`primary-nav__link ${isActive(item) ? "is-active" : ""}`.trim()}
                  aria-current={isActive(item) ? "page" : undefined}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>

          <Logo />

          <div className="header__actions">
            <SearchDialog />

            {showManagement ? (
              <Link
                to="/admin"
                className={`header-action ${location.pathname.startsWith("/admin") ? "is-active" : ""}`.trim()}
                aria-label={t("header.action.management")}
              >
                <Icon name="grid" size={18} />
                <span className="header-action__label">
                  {t("header.action.management")}
                </span>
              </Link>
            ) : null}

            <Link
              to={isAuthenticated ? "/profile" : "/login"}
              className="header-action header-action--account"
              aria-label={
                isAuthenticated
                  ? t("header.action.yourAccount")
                  : t("header.action.signIn")
              }
            >
              <Icon name="user" size={18} />
              <span className="header-action__label">
                {isAuthenticated
                  ? t("header.action.account")
                  : t("header.action.signIn")}
              </span>
            </Link>

            <Link
              to="/cart"
              className="header-action header-action--bag"
              aria-label={t("header.action.bagAria", {
                count: t("common.item", { count: itemCount }),
              })}
            >
              <Icon name="bag" size={18} />
              <span className="header-action__label">
                {t("header.action.bag")}
              </span>
              <span
                className={`bag-count ${itemCount > 0 ? "has-items" : ""}`.trim()}
                aria-hidden="true"
              >
                {itemCount}
              </span>
            </Link>

            <button
              type="button"
              className="header-action"
              onClick={toggleTheme}
              aria-label={themeActionLabel}
              title={themeActionLabel}
            >
              <Icon name="theme" size={18} />
              <span className="header-action__label">{nextThemeLabel}</span>
            </button>

            <LanguageSwitch />
          </div>
        </div>
      </div>
    </header>
  );
}
