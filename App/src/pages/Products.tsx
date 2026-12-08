import { useSearchParams } from 'react-router-dom'
import { useEffect, useMemo, useState } from 'react'
import ProductCard from '../components/ProductCard'
import type { Product } from '../types/product'
import { fetchProducts } from '../services/productApi'
import { usePreferences } from '../contexts/PreferencesContext'

function Products() {
  const { language } = usePreferences()
  const ar = language === 'ar'
  const [searchParams, setSearchParams] = useSearchParams()
  const [products, setProducts] = useState<Product[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const query = searchParams.get('q') ?? ''
  // preselects the category when arriving from a homepage "shop by category" tile link
  const category = searchParams.get('category') ?? 'All'
  const [inStockOnly, setInStockOnly] = useState(false)
  const discountedOnly = searchParams.get('discounted') === 'true'

  useEffect(() => {
    fetchProducts()
      .then(setProducts)
      .catch(() => setError('Products are temporarily unavailable.'))
      .finally(() => setIsLoading(false))
  }, [])

  const categories = useMemo(
    () => ['All', ...new Set(products.map((product) => product.category))],
    [products],
  )
  const visibleProducts = useMemo(
    () =>
      products.filter((product) => {
        const matchesQuery = `${product.name} ${product.description}`
          .toLowerCase()
          .includes(query.toLowerCase())
        const matchesCategory = category === 'All' || product.category === category
        const matchesDiscount =
          !discountedOnly ||
          (product.discountPrice !== null && product.discountPrice < product.price)
        return (
          matchesQuery && matchesCategory && matchesDiscount && (!inStockOnly || product.stock > 0)
        )
      }),
    [products, query, category, inStockOnly, discountedOnly],
  )

  return (
    <main>
      <header>
        <p>{ar ? 'كتالوج Nova Space' : 'Nova Space catalog'}</p>
        <h1>{ar ? 'المنتجات' : 'Products'}</h1>
        <p>{ar ? 'تصفح المنتجات المتاحة والمخزون الحالي.' : 'Explore the collection.'}</p>
      </header>

      {!isLoading && !error && products.length > 0 && (
        <section className="catalog-toolbar" aria-label={ar ? 'فلاتر المنتجات' : 'Product filters'}>
          <div className="catalog-toolbar__heading">
            <div>
              <span className="catalog-toolbar__eyebrow">
                {ar ? 'اكتشف المجموعة' : 'Explore the collection'}
              </span>
              <h2>{ar ? 'ابحث وصفِّي' : 'Find your next favorite'}</h2>
            </div>
            <span className="catalog-toolbar__count" aria-live="polite">
              <strong>{visibleProducts.length}</strong> {ar ? 'منتج' : 'products'}
            </span>
          </div>
          <label className="catalog-toolbar__search-label">
            {ar ? 'البحث عن المنتجات' : 'Search products'}
            <span className="catalog-search-field">
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <circle cx="10.5" cy="10.5" r="6.5" />
                <path d="m16 16 4 4" />
              </svg>
              <input
                type="text"
                aria-label={ar ? 'البحث عن المنتجات' : 'Search products'}
                value={query}
                onChange={(event) => {
                  const next = new URLSearchParams(searchParams)
                  if (event.target.value) next.set('q', event.target.value)
                  else next.delete('q')
                  setSearchParams(next, { replace: true })
                }}
                placeholder={ar ? 'ابحث بالاسم' : 'Search by name'}
              />
              {query && (
                <button
                  className="catalog-search-field__clear"
                  type="button"
                  aria-label={ar ? 'مسح البحث' : 'Clear search'}
                  onClick={() => {
                    const next = new URLSearchParams(searchParams)
                    next.delete('q')
                    setSearchParams(next, { replace: true })
                  }}
                >
                  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path d="m7 7 10 10M17 7 7 17" />
                  </svg>
                </button>
              )}
            </span>
          </label>
          <label>
            {ar ? 'الفئة' : 'Category'}
            <select
              value={category}
              onChange={(event) => {
                const next = new URLSearchParams(searchParams)
                if (event.target.value === 'All') next.delete('category')
                else next.set('category', event.target.value)
                setSearchParams(next)
              }}
            >
              {categories.map((item) => (
                <option key={item} value={item}>
                  {item === 'All' && ar ? 'كل الفئات' : item}
                </option>
              ))}
            </select>
          </label>
          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={inStockOnly}
              onChange={(event) => setInStockOnly(event.target.checked)}
            />{' '}
            {ar ? 'المتاح فقط' : 'In stock only'}
          </label>
        </section>
      )}

      {isLoading && <p role="status">{ar ? 'جاري تحميل المنتجات…' : 'Loading products…'}</p>}
      {error && <p role="alert">{ar ? 'المنتجات غير متاحة مؤقتًا. حاول تحديث الصفحة.' : error}</p>}
      {!isLoading && !error && visibleProducts.length === 0 && (
        <p role="status">
          {ar ? 'لا توجد منتجات تطابق البحث والفلاتر.' : 'No products match these filters.'}
        </p>
      )}
      {!isLoading && !error && visibleProducts.length > 0 && (
        <section className="product-grid" aria-label="Product list">
          {visibleProducts.map((product, index) => (
            <ProductCard key={product.id} product={product} priority={index < 4} />
          ))}
        </section>
      )}
    </main>
  )
}

export default Products
