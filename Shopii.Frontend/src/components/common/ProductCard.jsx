import { Link } from 'react-router-dom'
import { formatCurrency } from '../../utils/format.js'
import { ProductImage } from './ProductImage.jsx'
import { Stars } from './Stars.jsx'
import { Price } from './Price.jsx'
import { useLanguage } from '../../context/LanguageContext.jsx'

export function ProductCard({ product, priority = false, index }) {
  const { t } = useLanguage()

  const { meta, category } = product
  const price = Number(product.soldPrice ?? meta.price)
  const lowStock = meta.stock > 0 && meta.stock <= 5
  const href = `/shop/${product.productId}`

  return (
    <article className="product-card">
      <Link
        className="product-card__media"
        to={href}
        aria-label={t('common.productCard.aria', { name: product.name, price: formatCurrency(price) })}
      >
        <ProductImage
          src={meta.images[0]}
          alt={t('common.productCard.alt', { name: product.name, brand: meta.brandName })}
          className="product-card__image"
          priority={priority}
        />
        <span className="product-card__flags">
          {lowStock ? <span className="flag flag--stock">{t('common.productCard.lowStock', { count: meta.stock })}</span> : null}
          {meta.discount > 0 ? <span className="flag flag--discount">{t('common.discount', { discount: meta.discount })}</span> : null}
        </span>
        <span className="product-card__view" aria-hidden="true">
          {t('common.view')} <span>↗</span>
        </span>
      </Link>

      <div className="product-card__body">
        <div className="product-card__meta">
          <span className="product-card__category">
            {typeof index === 'number' ? `${String(index + 1).padStart(2, '0')} / ` : null}
            {category.name}
          </span>
          <Stars rating={meta.rating} size={10} />
        </div>
        <h3 className="product-card__title">
          <Link to={href}>{product.name}</Link>
        </h3>
        <div className="product-card__foot">
          <Price amount={price} compareAt={meta.compareAtPrice} />
          <span className="product-card__brand">{meta.brandName}</span>
        </div>
      </div>
    </article>
  )
}
