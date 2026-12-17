import { Link } from "react-router-dom";
import { useCatalog } from "../features/products/useCatalog.js";
import { useDocumentTitle } from "../hooks/useDocumentTitle.js";
import { Icon } from "../components/common/Icon.jsx";

export function NotFoundPage() {
  useDocumentTitle("Page not found");
  const { navCategories } = useCatalog();

  return (
    <div className="container not-found">
      <div className="not-found__index" aria-hidden="true">
        404
      </div>

      <div className="not-found__body">
        <p className="eyebrow">Page not found</p>
        <h1>This page is out of print.</h1>
        <p className="not-found__lede">
          The address you followed does not belong to the current edit. The
          shop, however, is very much open.
        </p>

        <div className="not-found__actions">
          <Link to="/shop" className="btn btn--dark">
            Shop the edit
          </Link>
          <Link to="/" className="btn btn--outline">
            Back to the cover
          </Link>
        </div>

        <div className="not-found__departments">
          <p className="eyebrow">Or try a department</p>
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
