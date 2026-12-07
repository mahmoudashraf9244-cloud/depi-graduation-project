import { Link, useNavigate } from 'react-router-dom'
import type { Product } from '../types/product'
import './ProductCard.css'
import { getProductFallbackImage } from '../utils/productImage'
import { usePreferences } from '../contexts/PreferencesContext'
import { useCart } from '../contexts/CartContext'
import { parseProductDescription, productHeading } from '../utils/productDescription'
import { formatPriceNumber } from '../utils/display'

type ProductCardProps = {
  product: Product
}

// real descriptions are "label\tvalue" attribute rows (same format ProductDetails parses), not prose —
// so the card blurb is built from the first couple of real attributes instead of inventing a tagline
function descriptionBlurb(description: string) {
  const { paragraphs, attributes } = parseProductDescription(description)
  return (
    paragraphs[0] ??
    attributes
      .slice(0, 2)
      .map((attribute) => attribute.value)
      .join(' · ')
  )
}

function ProductCard({ product }: ProductCardProps) {
  const { language } = usePreferences()
  const { items, addItem } = useCart()
  const navigate = useNavigate()
  const ar = language === 'ar'
  const displayPrice = product.discountPrice ?? product.price
  const isInStock = product.isActive && product.stock > 0
  const hasDiscount = product.discountPrice !== null && product.discountPrice < product.price
  const discountPercent = hasDiscount
    ? Math.round((1 - product.discountPrice! / product.price) * 100)
    : 0
  const blurb = descriptionBlurb(product.description)

  const inCart = items.find((item) => item.product.id === product.id)?.quantity ?? 0
  const atStockLimit = inCart >= product.stock
  const canAddToCart = isInStock && !atStockLimit

  function openProduct() {
    navigate(`/products/${product.id}`)
  }

  function handleCardKeyDown(event: React.KeyboardEvent<HTMLElement>) {
    if (event.target !== event.currentTarget) return
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      openProduct()
    }
  }

  return (
    <article
      className="product-card"
      role="link"
      tabIndex={0}
      onClick={openProduct}
      onKeyDown={handleCardKeyDown}
    >
      <Link className="product-card__media" to={`/products/${product.id}`}>
        <img
          className="product-card__image"
          src={product.imageUrl}
          alt={product.name}
          onError={(event) => {
            event.currentTarget.onerror = () => {
              event.currentTarget.src = '/product-placeholder.svg'
            }
            event.currentTarget.src = getProductFallbackImage(product.category)
          }}
        />
        {hasDiscount && <span className="product-card__badge">-{discountPercent}%</span>}
      </Link>

      <div className="product-card__content">
        <p className="product-card__category">{product.category}</p>
        <Link
          className="product-card__name-link"
          to={`/products/${product.id}`}
          title={product.name}
        >
          <h2 className="product-card__name">{productHeading(product.name).title}</h2>
        </Link>
        {blurb && <p className="product-card__blurb">{blurb}</p>}
        <p className="product-card__price">
          <bdi>{formatPriceNumber(displayPrice, language)}</bdi> {ar ? 'ج.م' : 'EGP'}
          {hasDiscount && (
            <span className="product-card__price-was">
              <bdi>{formatPriceNumber(product.price, language)}</bdi> {ar ? 'ج.م' : 'EGP'}
            </span>
          )}
        </p>
        <p className="product-card__stock">
          {isInStock
            ? `${product.stock} ${ar ? 'متاح' : 'available'}`
            : ar
              ? 'غير متاح'
              : 'Out of stock'}
        </p>
        <button
          type="button"
          className="button button--primary product-card__cart-button"
          disabled={!canAddToCart}
          onClick={(event) => {
            event.stopPropagation()
            addItem(product)
          }}
        >
          {!isInStock
            ? ar
              ? 'غير متاح'
              : 'Out of stock'
            : atStockLimit
              ? ar
                ? 'أقصى كمية'
                : 'Max in cart'
              : ar
                ? 'أضف إلى السلة'
                : 'Add to cart'}
        </button>
      </div>
    </article>
  )
}

export default ProductCard
