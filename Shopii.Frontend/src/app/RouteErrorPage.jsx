import { Link, useRouteError } from 'react-router-dom'
import { Logo } from '../components/common/Logo.jsx'
import { Icon } from '../components/common/Icon.jsx'

export function RouteErrorPage() {
  const error = useRouteError()
  const status = error?.status

  return (
    <div className="route-error">
      <div className="container route-error__inner">
        <Logo />
        <div className="route-error__body">
          <p className="eyebrow">A small interruption</p>
          <h1>{status === 404 ? 'This page is out of print.' : 'Something moved unexpectedly.'}</h1>
          <p>
            {status === 404
              ? 'The address you followed does not belong to the current edit.'
              : 'The page could not be rendered. Try again, or head back to the shop.'}
          </p>
          <div className="route-error__actions">
            <Link to="/" className="btn btn--dark">
              Back to the shop
            </Link>
            <Link to="/shop" className="text-link">
              Browse all objects <Icon name="arrow-right" size={15} />
            </Link>
          </div>
        </div>
        <p className="route-error__footer">Shopii · {new Date().getFullYear()}</p>
      </div>
    </div>
  )
}
