import { Link } from "react-router-dom";
import { SITE } from "../../content/site.js";
import { useAuth } from "../../context/AuthContext.jsx";
import { useCatalog } from "../../features/products/useCatalog.js";
import { Logo } from "../common/Logo.jsx";

export function Footer() {
  const { isAuthenticated } = useAuth();
  const { navCategories } = useCatalog();

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer__top">
          <div className="footer__brand">
            <Logo />
            <p>
              The best place to find unique and beautiful objects for your home.
            </p>
            <p className="footer__edition">
              {SITE.volume} · {SITE.season}
            </p>
          </div>

          <div className="footer__columns">
            <div className="footer__column">
              <h2 className="footer__title">Shop</h2>
              <ul>
                <li>
                  <Link to="/shop">All objects</Link>
                </li>
                <li>
                  <Link to="/shop?sort=newest">New in</Link>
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
              <h2 className="footer__title">Account</h2>
              <ul>
                <li>
                  <Link to={isAuthenticated ? "/profile" : "/login"}>
                    {isAuthenticated ? "Your profile" : "Sign in"}
                  </Link>
                </li>
                <li>
                  <Link to="/orders">Orders</Link>
                </li>
                <li>
                  <Link to="/cart">Your bag</Link>
                </li>
                <li>
                  <Link to="/register">Create an account</Link>
                </li>
              </ul>
            </div>

            <div className="footer__column">
              <h2 className="footer__title">Information</h2>
              <ul>
                <li>
                  <Link to="/#standard">Our standard</Link>
                </li>
                <li>
                  <a href="mailto:hello@shopii.local">hello@shopii.local</a>
                </li>
                <li>
                  <Link to="/credits">Credits &amp; licences</Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="footer__bottom">
          <p>© {new Date().getFullYear()} Shopii. All rights reserved.</p>
          <p>Set in IBM Plex Serif. Prices in USD.</p>
        </div>
      </div>
    </footer>
  );
}
