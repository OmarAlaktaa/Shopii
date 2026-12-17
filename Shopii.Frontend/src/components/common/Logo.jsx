import { Link } from "react-router-dom";

export function Logo({ to = "/", onClick }) {
  return (
    <Link to={to} className="logo" aria-label="Shopii — home" onClick={onClick}>
      <span className="logo__word">Shopii</span>
    </Link>
  );
}
