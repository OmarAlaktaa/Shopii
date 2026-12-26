import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { SITE } from "../../content/site.js";
import { useAuth } from "../../context/AuthContext.jsx";
import { useCart } from "../../context/CartContext.jsx";
import { useCatalog } from "../../features/products/useCatalog.js";
import { canAccessManagement } from "../../utils/authorization.js";
import { Icon } from "../common/Icon.jsx";
import { Logo } from "../common/Logo.jsx";
import { useLanguage } from '../../context/LanguageContext.jsx'

export function MobileMenu() {
  const { t } = useLanguage()

  const dialogRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const { isAuthenticated, user } = useAuth();
  const { itemCount } = useCart();
  const { navCategories } = useCatalog();
  const navigate = useNavigate();
  const showManagement = canAccessManagement(user);

  function openMenu() {
    setOpen(true);
    dialogRef.current?.showModal();
  }

  function closeMenu() {
    dialogRef.current?.close();
  }

  function handleSearch(event) {
    event.preventDefault();
    const trimmed = query.trim();
    closeMenu();
    setQuery("");
    navigate(trimmed ? `/shop?q=${encodeURIComponent(trimmed)}` : "/shop");
  }

  function handleDialogClick(event) {
    if (event.target === dialogRef.current) closeMenu();
  }

  return (
    <>
      <button
        type="button"
        className="icon-button menu-toggle"
        onClick={openMenu}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={t('mobileMenu.open')}
      >
        <Icon name="menu" size={20} />
      </button>

      <dialog
        ref={dialogRef}
        className="mobile-menu"
        aria-label={t('mobileMenu.title')}
        onClose={() => setOpen(false)}
        onClick={handleDialogClick}
      >
        <div className="mobile-menu__inner">
          <div className="mobile-menu__head">
            <Logo onClick={closeMenu} />
            <button
              type="button"
              className="icon-button"
              onClick={closeMenu}
              aria-label={t('mobileMenu.close')}
            >
              <Icon name="close" size={20} />
            </button>
          </div>

          <form
            className="mobile-menu__search"
            onSubmit={handleSearch}
            role="search"
          >
            <Icon name="search" size={17} />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t('mobileMenu.searchPlaceholder')}
              aria-label={t('mobileMenu.searchAria')}
            />
            <button type="submit" aria-label={t('mobileMenu.submitSearch')}>
              <Icon name="arrow-right" size={17} />
            </button>
          </form>

          <nav className="mobile-menu__nav" aria-label={t('mobileMenu.navMain')}>
            <Link to="/shop" onClick={closeMenu}>
              {t('mobileMenu.shopAll')}
            </Link>
            <Link to="/shop?sort=newest" onClick={closeMenu}>
              {t('mobileMenu.newIn')}
            </Link>
            <Link to="/#standard" onClick={closeMenu}>
              {t('mobileMenu.standard')}
            </Link>
          </nav>

          <div className="mobile-menu__departments">
            <p className="eyebrow">{t('mobileMenu.departments')}</p>
            <ul>
              {navCategories.map((category) => (
                <li key={category.id}>
                  <Link
                    to={`/shop?category=${category.id}`}
                    onClick={closeMenu}
                  >
                    <span>{category.name}</span>
                    <span className="mobile-menu__index">{category.index}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="mobile-menu__account">
            <Link
              to={isAuthenticated ? "/profile" : "/login"}
              onClick={closeMenu}
            >
              <Icon name="user" size={18} />
              {isAuthenticated ? user?.email || t('mobileMenu.yourAccount') : t('mobileMenu.signIn')}
            </Link>
            {showManagement ? (
              <Link to="/admin" onClick={closeMenu}>
                <Icon name="grid" size={18} />
                {t('mobileMenu.management')}
              </Link>
            ) : null}
            <Link to="/orders" onClick={closeMenu}>
              <Icon name="package" size={18} />
              {t('mobileMenu.orders')}
            </Link>
            <Link to="/cart" onClick={closeMenu}>
              <Icon name="bag" size={18} />
              {t('header.action.bag')} {itemCount > 0 ? `(${itemCount})` : ''}
            </Link>
          </div>

          <p className="mobile-menu__foot">
            {SITE.name} · {SITE.volume} · {SITE.season}
            <span>{t('mobileMenu.footNote')}</span>
          </p>
        </div>
      </dialog>
    </>
  );
}
