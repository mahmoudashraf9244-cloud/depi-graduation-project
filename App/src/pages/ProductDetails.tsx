import { Link, useParams } from 'react-router-dom'
import { useEffect, useState } from 'react'
import type { Product } from '../types/product'
import { fetchProduct } from '../services/productApi'
import { useCart } from '../contexts/CartContext'
import ProductImage from '../components/ProductImage'
import { useAuth } from '../contexts/AuthContext'
import Button from '../components/Button'
import { usePreferences } from '../contexts/PreferencesContext'
import { parseProductDescription, productHeading } from '../utils/productDescription'
import { formatPriceNumber } from '../utils/display'
import './ProductDetails.css'

function ProductDetails() {
  const { productId } = useParams()
  return <ProductContent key={productId} productId={productId} />
}

function ProductContent({ productId }: { productId?: string }) {
  const [product, setProduct] = useState<Product | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(false)
  const { addItem, items } = useCart()
  const { user } = useAuth()
  const { language } = usePreferences()
  const ar = language === 'ar'
  const [quantity, setQuantity] = useState(1)
  const [added, setAdded] = useState(false)
  // description lines look like "Label\tValue" (one pair per line); lines without
  // a tab are plain description text, not an attribute
  const { attributes, paragraphs } = parseProductDescription(product?.description ?? '')
  const { title, configuration } = productHeading(product?.name ?? '')
  const overview = paragraphs.flatMap((paragraph) => paragraph.split(/(?<=[.!?])\s+(?=[A-Z])/))

  useEffect(() => {
    if (!productId) return
    let cancelled = false
    fetchProduct(productId)
      .then((data) => {
        if (!cancelled) setProduct(data)
      })
      .catch(() => {
        if (!cancelled) setError(true)
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [productId])

  if (isLoading)
    return (
      <main>
        <p role="status">{ar ? 'جاري تحميل المنتج…' : 'Loading product…'}</p>
      </main>
    )

  if (error || !product) {
    return (
      <main>
        <h1>{ar ? 'المنتج غير موجود' : 'Product not found'}</h1>
        <Link to="/products">{ar ? 'العودة للمنتجات' : 'Back to products'}</Link>
      </main>
    )
  }

  const inCart = items.find((item) => item.product.id === product.id)?.quantity ?? 0
  const remaining = Math.max(0, product.stock - inCart)
  const selectedQuantity = Math.min(quantity, Math.max(1, remaining))
  const price = product.discountPrice ?? product.price
  const hasDiscount = price < product.price
  const currency = ar ? 'ج.م' : 'EGP'
  return (
    <main className="product-page">
      <nav className="product-breadcrumb" aria-label={ar ? 'مسار التنقل' : 'Breadcrumb'}>
        <Link to="/">{ar ? 'الرئيسية' : 'Home'}</Link>
        <span aria-hidden="true">/</span>
        <Link to={`/products?category=${encodeURIComponent(product.category)}`}>
          {product.category}
        </Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{product.name}</span>
      </nav>
      <div className="product-showcase">
        <figure className="product-gallery">
          <ProductImage
            src={product.imageUrl}
            alt={product.name}
            variant="detail"
            priority
            sizes="(max-width:760px) 100vw, 600px"
          />
        </figure>
        <div className="product-purchase">
          <p className="product-purchase__category">{product.category}</p>
          <h1 dir="auto">{title}</h1>
          {configuration && (
            <details className="product-configuration">
              <summary>{ar ? 'الموديل والتجهيزات' : 'Model and configuration'}</summary>
              <p dir="auto">{configuration}</p>
            </details>
          )}
          <p
            className={`product-availability${product.stock <= 0 ? ' product-availability--empty' : ''}`}
          >
            {product.stock > 0
              ? ar
                ? `${formatPriceNumber(product.stock, language)} قطعة متاحة`
                : `${formatPriceNumber(product.stock)} items in stock`
              : ar
                ? 'غير متاح حاليًا'
                : 'Currently out of stock'}
          </p>
          <div className="product-price-panel">
            <div className="product-price-panel__row">
              <p className="product-price">
                <bdi>{formatPriceNumber(price, language)}</bdi>
                <small>{currency}</small>
              </p>
              {hasDiscount && (
                <del className="product-price-was">
                  <bdi>{formatPriceNumber(product.price, language)}</bdi> {currency}
                </del>
              )}
            </div>
            {hasDiscount && (
              <p className="product-saving">
                {ar ? 'وفّر' : 'Save'}{' '}
                <bdi>{formatPriceNumber(product.price - price, language)}</bdi> {currency}{' '}
                <span aria-hidden="true">·</span>{' '}
                <bdi>
                  {formatPriceNumber(Math.round((1 - price / product.price) * 100), language)}%
                </bdi>
              </p>
            )}
          </div>
          {paragraphs.length > 0 && (
            <section className="product-copy" aria-labelledby="product-overview">
              <h2 id="product-overview">{ar ? 'لمحة عن المنتج' : 'Product highlights'}</h2>
              {overview.length === 1 ? (
                <p>{overview[0]}</p>
              ) : (
                <ul>
                  {overview.slice(0, 3).map((line, index) => (
                    <li key={index}>{line}</li>
                  ))}
                </ul>
              )}
              {overview.length > 3 && (
                <details className="product-copy__more">
                  <summary>{ar ? 'عرض باقي التفاصيل' : 'More product details'}</summary>
                  <ul>
                    {overview.slice(3).map((line, index) => (
                      <li key={index}>{line}</li>
                    ))}
                  </ul>
                </details>
              )}
            </section>
          )}
          {attributes.length > 0 && (
            <section className="product-specifications" aria-labelledby="product-specifications">
              <h2 id="product-specifications">
                {ar ? 'مواصفات المنتج' : 'Product specifications'}
              </h2>
              <dl>
                {attributes.map((attribute, index) => (
                  <div key={index}>
                    <dt>{attribute.label}</dt>
                    <dd>{attribute.value}</dd>
                  </div>
                ))}
              </dl>
            </section>
          )}
          {user?.role === 'admin' ? (
            <Link className="button" to="/admin/products">
              Manage products
            </Link>
          ) : (
            <div className="product-buy">
              <div
                className="product-buy__quantity"
                role="group"
                aria-label={ar ? 'الكمية' : 'Quantity'}
              >
                <button
                  type="button"
                  aria-label={ar ? 'إنقاص الكمية' : 'Decrease quantity'}
                  disabled={selectedQuantity <= 1 || remaining === 0}
                  onClick={() => setQuantity(selectedQuantity - 1)}
                >
                  −
                </button>
                <output aria-live="polite">{formatPriceNumber(selectedQuantity, language)}</output>
                <button
                  type="button"
                  aria-label={ar ? 'زيادة الكمية' : 'Increase quantity'}
                  disabled={selectedQuantity >= remaining}
                  onClick={() => setQuantity(selectedQuantity + 1)}
                >
                  +
                </button>
              </div>
              <Button
                className="product-buy__button"
                type="button"
                disabled={remaining === 0 || !product.isActive}
                onClick={() => {
                  addItem(product, selectedQuantity)
                  setAdded(true)
                  setQuantity(1)
                }}
              >
                <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path
                    d="M3 4h2l2.2 10.1a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 1.9-1.4L20 8H6M10 19h.01M17 19h.01"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                {product.stock <= 0
                  ? ar
                    ? 'غير متاح'
                    : 'Out of stock'
                  : remaining === 0
                    ? ar
                      ? 'وصلت لأقصى كمية متاحة'
                      : 'Max available quantity in cart'
                    : ar
                      ? 'أضف إلى السلة'
                      : 'Add to cart'}
              </Button>
            </div>
          )}
          <div className="product-cart-feedback" role="status">
            {added && (
              <>
                {ar ? 'تمت الإضافة إلى السلة.' : 'Added to your cart.'}
                <Link to="/cart">{ar ? 'عرض السلة' : 'View cart'}</Link>
              </>
            )}
          </div>
        </div>
      </div>
    </main>
  )
}

export default ProductDetails
