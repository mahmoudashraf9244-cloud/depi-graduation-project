import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { usePreferences } from '../contexts/PreferencesContext'
import { fetchProducts } from '../services/productApi'
import type { Product } from '../types/product'
import ProductCard from '../components/ProductCard'
import { getProductFallbackImage } from '../utils/productImage'
import './Home.css'

export default function Home() {
  const { language } = usePreferences()
  const ar = language === 'ar'
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  useEffect(() => {
    fetchProducts()
      .then(setProducts)
      .catch(() => {
        setProducts([])
        setError(true)
      })
      .finally(() => setLoading(false))
  }, [])

  const deals = useMemo(
    () =>
      products.filter(
        (product) => product.discountPrice !== null && product.discountPrice < product.price,
      ),
    [products],
  )
  const maxDiscount = useMemo(
    () =>
      products.reduce(
        (max, product) =>
          product.discountPrice && product.price > 0
            ? Math.max(max, Math.round((1 - product.discountPrice / product.price) * 100))
            : max,
        0,
      ),
    [products],
  )
  const picks = (
    deals.length ? deals : products.filter((product) => product.isActive && product.stock > 0)
  ).slice(0, 4)

  // one representative product image per category, so these tiles are built from the real catalog
  const categoryTiles = useMemo(() => {
    const seen = new Map<string, Product>()
    for (const product of products) {
      if (!seen.has(product.category)) seen.set(product.category, product)
    }
    return [...seen.entries()].map(([category, sample]) => ({
      category,
      image: sample.imageUrl,
      count: products.filter((product) => product.category === category).length,
    }))
  }, [products])

  // hero visual is a collage of real catalog photos (one per category, in stock) — no stock-art banner
  const heroImages = useMemo(() => {
    const seen = new Map<string, Product>()
    for (const product of products) {
      if (product.isActive && product.stock > 0 && !seen.has(product.category))
        seen.set(product.category, product)
    }
    return [...seen.values()].slice(0, 3)
  }, [products])

  const moreToExplore = useMemo(() => {
    const dealsIds = new Set(deals.map((product) => product.id))
    return products
      .filter((product) => product.isActive && product.stock > 0 && !dealsIds.has(product.id))
      .slice(0, 8)
  }, [products, deals])

  return (
    <main className="home-page">
      <section className={`home-hero${deals.length ? ' home-hero--offers' : ''}`}>
        <div className="home-hero__content">
          <p className="eyebrow">Nova Space</p>
          {maxDiscount > 0 && (
            <span className="home-hero__offer-pill">
              {ar ? `خصومات حتى ${maxDiscount}%` : `Offers up to ${maxDiscount}%`}
            </span>
          )}
          <h1>{ar ? 'اختياراتك اليومية، في مكان واحد.' : 'Discover more. Shop better.'}</h1>
          <p>
            {maxDiscount > 0
              ? ar
                ? `عروض حقيقية بخصم يصل إلى ${maxDiscount}% على منتجات مختارة.`
                : `Curated products, clear prices, and real offers up to ${maxDiscount}% off.`
              : ar
                ? 'اكتشف منتجات مختارة، أسعار واضحة، وتجربة شراء بسيطة من أول تصفح حتى تأكيد الطلب.'
                : 'Discover curated products, clear prices, and a simple journey from browsing to order confirmation.'}
          </p>
          <div className="home-hero__actions">
            <Link className="button button--primary home-hero__shop-button" to="/products">
              <span>{ar ? 'تسوق الآن' : 'Shop now'}</span>
              <span className="home-hero__shop-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none">
                  <path
                    d="M5 12h14m-6-6 6 6-6 6"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
            </Link>
          </div>
        </div>
        {heroImages.length > 0 && (
          <div className="home-hero__visual" aria-hidden="true">
            {heroImages.map((product, index) => (
              <img
                key={product.id}
                className={`home-hero__visual-image home-hero__visual-image--${index}`}
                src={product.imageUrl}
                alt=""
                onError={(event) => {
                  event.currentTarget.src = getProductFallbackImage(product.category)
                }}
              />
            ))}
          </div>
        )}
      </section>

      {!loading && categoryTiles.length > 0 && (
        <section className="home-section" aria-label={ar ? 'تسوق حسب الفئة' : 'Shop by category'}>
          <div className="section-heading">
            <div>
              <p className="eyebrow">{ar ? 'تسوق حسب الفئة' : 'Shop by category'}</p>
              <h2>{ar ? 'كل الأقسام في مكان واحد' : 'Every department, one place'}</h2>
            </div>
          </div>
          <div className="category-rail">
            {categoryTiles.map((tile) => (
              <Link
                className="category-tile"
                key={tile.category}
                to={`/products?category=${encodeURIComponent(tile.category)}`}
              >
                <img
                  className="category-tile__image"
                  src={tile.image}
                  alt=""
                  onError={(event) => {
                    event.currentTarget.src = getProductFallbackImage(tile.category)
                  }}
                />
                <div className="category-tile__scrim" />
                <div className="category-tile__text">
                  <span className="category-tile__name">{tile.category}</span>
                  <span className="category-tile__count">
                    {tile.count} {ar ? 'منتج' : 'items'}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="promo-grid" aria-label={ar ? 'عروض المتجر' : 'Store promotions'}>
        <article className="promo-card promo-card--hero">
          <span className="promo-card__label">{ar ? 'عروض حقيقية' : 'Real offers'}</span>
          <h2>
            {maxDiscount > 0
              ? ar
                ? `خصم يصل إلى ${maxDiscount}%`
                : `Up to ${maxDiscount}% off`
              : ar
                ? 'عروض محدثة باستمرار'
                : 'Offers updated regularly'}
          </h2>
          <p>
            {ar
              ? 'أسعار الكتالوج الحالية والعروض المتاحة، في مكان واحد.'
              : 'Current catalog prices and available offers, all in one place.'}
          </p>
          <Link className="button button--primary" to="/products?discounted=true">
            {ar ? 'تسوق العروض' : 'Shop the deals'}
          </Link>
        </article>
        <article className="promo-card promo-card--accent">
          <span className="promo-card__label">{ar ? 'اختيارات الأسبوع' : 'Weekly picks'}</span>
          <h2>{ar ? 'منتجات تستحق التجربة' : 'Products worth discovering'}</h2>
          <Link to="/products">{ar ? 'شاهد الكل' : 'View all'}</Link>
        </article>
        <article className="promo-card">
          <span className="promo-card__label">{ar ? 'تسوق بذكاء' : 'Shop smart'}</span>
          <h2>{ar ? 'مخزون واضح، وقرار أسهل' : 'Clear stock. Easier decisions.'}</h2>
          <p>
            {ar ? 'اعرف المتاح قبل ما تضيف للسلة.' : 'See availability before you add to cart.'}
          </p>
        </article>
      </section>

      <section className="home-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">
              {deals.length
                ? ar
                  ? 'عروض اليوم'
                  : 'Today’s offers'
                : ar
                  ? 'مختاراتنا'
                  : 'Featured picks'}
            </p>
            <h2>
              {deals.length
                ? ar
                  ? 'خصومات تستحق المشاهدة'
                  : 'Deals worth a look'
                : ar
                  ? 'ابدأ من هنا'
                  : 'Start here'}
            </h2>
          </div>
          <Link to="/products">{ar ? 'كل المنتجات' : 'All products'}</Link>
        </div>
        {loading && (
          <div
            className="loading-skeleton home-loading"
            aria-label={ar ? 'جاري التحميل' : 'Loading products'}
          >
            <span />
            <span />
            <span />
            <span />
          </div>
        )}
        {!loading && error && (
          <p className="state-message" role="alert">
            {ar ? 'تعذر تحميل المنتجات.' : 'We could not load products right now.'}
          </p>
        )}
        {!loading && !error && picks.length === 0 && (
          <p className="state-message">
            {ar ? 'لا توجد منتجات متاحة حاليًا.' : 'No products are available right now.'}
          </p>
        )}
        {!loading && !error && deals.length > 0 && (
          <div className="deal-rail">
            {deals.map((product) => (
              <div className="deal-rail__item" key={product.id}>
                <ProductCard product={product} />
              </div>
            ))}
          </div>
        )}
        {!loading && !error && deals.length === 0 && picks.length > 0 && (
          <div className="product-grid home-product-grid">
            {picks.map((product) => (
              <ProductCard product={product} key={product.id} />
            ))}
          </div>
        )}
      </section>

      {!loading && !error && moreToExplore.length > 0 && (
        <section className="home-section">
          <div className="section-heading">
            <div>
              <p className="eyebrow">{ar ? 'اكتشف أكتر' : 'Keep exploring'}</p>
              <h2>{ar ? 'منتجات تانية تستاهل نظرة' : 'More to explore'}</h2>
            </div>
            <Link to="/products">{ar ? 'كل المنتجات' : 'All products'}</Link>
          </div>
          <div className="product-grid home-product-grid">
            {moreToExplore.map((product) => (
              <ProductCard product={product} key={product.id} />
            ))}
          </div>
        </section>
      )}
    </main>
  )
}
